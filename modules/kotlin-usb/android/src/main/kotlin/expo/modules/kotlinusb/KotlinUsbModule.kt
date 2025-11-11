package expo.modules.kotlinusb

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.hardware.usb.UsbDevice
import android.hardware.usb.UsbManager
import android.util.Log
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.*
import java.io.IOException
import java.nio.charset.StandardCharsets

// --- UsbSerial Library Imports ---
import com.felhr.usbserial.UsbSerialDevice
import com.felhr.usbserial.UsbSerialInterface

// A common PID/VID for a Raspberry Pi Zero/Pico in serial mode (CDC ACM)
private const val PI_PICO_VID = 0x2e8a 
private const val PI_PICO_PID = 0x000a

// Constants for USB Permission Intent
private const val ACTION_USB_PERMISSION = "com.henryklevor.piide.USB_PERMISSION"
private const val TAG = "PiUsbModule"
private const val BAUD_RATE = 115200 // Standard speed for serial console

class KotlinUsbModule : Module() {
  
  // Scoped to the module's lifecycle (used only for cleanup now, reading is callback-driven)
  private val moduleScope = CoroutineScope(Dispatchers.IO)
  
  // Android/System Services
  private val context: Context
    get() = appContext.reactContext ?: throw IllegalStateException("React Context is null.")
  
  private val usbManager: UsbManager
    get() = context.getSystemService(Context.USB_SERVICE) as UsbManager

  // State Variables
  private var isConnected = false
  private var piDevice: UsbDevice? = null
  // UsbSerialDevice is the core object from the external library
  private var serialPort: UsbSerialDevice? = null 
  
  // --- Serial Read Callback ---
  // This is the listener that receives data asynchronously from the serial port.
  private val serialReadCallback = UsbSerialInterface.UsbReadCallback { data ->
      try {
          // Convert the raw byte array into a string
          val receivedData = String(data, StandardCharsets.UTF_8)
          
          // Send the received data back to the JavaScript side
          sendEvent("onDataReceived", mapOf("data" to receivedData))
          
          Log.d(TAG, "Data received and sent to JS: $receivedData")
      } catch (e: Exception) {
          Log.e(TAG, "Error processing received data: ${e.message}")
      }
  }

  // --- BroadcastReceiver for USB permission and device changes ---
  private val usbReceiver = object : BroadcastReceiver() {
      override fun onReceive(context: Context, intent: Intent) {
          when (intent.action) {
              ACTION_USB_PERMISSION -> {
                  // Handle permission result (connection is re-attempted after grant)
                  val isGranted = intent.getBooleanExtra(UsbManager.EXTRA_PERMISSION_GRANTED, false)
                  val device: UsbDevice? = intent.getParcelableExtra(UsbManager.EXTRA_DEVICE)
                  if (isGranted && device != null) {
                      Log.d(TAG, "USB Permission granted. Attempting connection...")
                      sendEvent("onDataReceived", mapOf("data" to "[System]: Permission granted! Connecting..."))
                      // A successful permission grant means we should try to connect now
                      val connected = connectPiInternal(device)
                      if (!connected) {
                          sendEvent("onDataReceived", mapOf("data" to "[System]: Connection failed after permission grant."))
                      }
                  } else {
                      Log.e(TAG, "USB Permission denied.")
                      sendEvent("onDataReceived", mapOf("data" to "[System]: Permission denied. Please try again and approve the request."))
                  }
              }
              UsbManager.ACTION_USB_DEVICE_DETACHED -> {
                  // Handle device removal
                  val device: UsbDevice? = intent.getParcelableExtra(UsbManager.EXTRA_DEVICE)
                  if (device?.vendorId == PI_PICO_VID && device.productId == PI_PICO_PID && isConnected) {
                      Log.w(TAG, "Raspberry Pi disconnected.")
                      disconnectPi()
                      sendEvent("onDataReceived", mapOf("data" to "--- Device Disconnected ---"))
                  }
              }
          }
      }
  }

  override fun definition() = ModuleDefinition {
    Name("kotlinusb")

    Events("onDataReceived")

    // --- Module Lifecycle ---
    OnCreate {
        val filter = IntentFilter(ACTION_USB_PERMISSION)
        filter.addAction(UsbManager.ACTION_USB_DEVICE_ATTACHED)
        filter.addAction(UsbManager.ACTION_USB_DEVICE_DETACHED)
        // RECEIVER_EXPORTED is required for Android 13+ (API 33+)
        // We use RECEIVER_EXPORTED because we need to receive system USB broadcasts
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.TIRAMISU) {
            context.registerReceiver(usbReceiver, filter, Context.RECEIVER_EXPORTED)
        } else {
            context.registerReceiver(usbReceiver, filter)
        }
    }

    OnDestroy {
        moduleScope.cancel()
        try {
            context.unregisterReceiver(usbReceiver)
        } catch (e: IllegalArgumentException) {
            Log.e(TAG, "Receiver not registered: ${e.message}")
        }
        disconnectPi()
    }
    
    // --- Methods callable from JS ---

    AsyncFunction("connect") { promise: expo.modules.kotlin.Promise ->
      val result = connectPi()
      promise.resolve(result)
    }

    AsyncFunction("disconnect") { promise: expo.modules.kotlin.Promise ->
      val result = disconnectPi()
      promise.resolve(result)
    }

    AsyncFunction("sendData") { data: String ->
      sendDataInternal(data)
    }

    AsyncFunction("listDevices") { promise: expo.modules.kotlin.Promise ->
      val devices = usbManager.deviceList
      val deviceList = devices.values.map { device ->
        mapOf(
          "vendorId" to device.vendorId,
          "productId" to device.productId,
          "deviceName" to device.deviceName,
          "deviceClass" to device.deviceClass,
          "deviceSubclass" to device.deviceSubclass,
          "hasPermission" to usbManager.hasPermission(device)
        )
      }
      promise.resolve(deviceList)
    }

    AsyncFunction("requestPermission") { vendorId: Int, productId: Int, promise: expo.modules.kotlin.Promise ->
      val deviceList = usbManager.deviceList
      val device = deviceList.values.find { 
        it.vendorId == vendorId && it.productId == productId 
      }
      
      if (device == null) {
        promise.reject("DEVICE_NOT_FOUND", "Device with VID=0x${vendorId.toString(16)}, PID=0x${productId.toString(16)} not found", null)
        return@AsyncFunction
      }
      
      if (usbManager.hasPermission(device)) {
        promise.resolve(true)
        return@AsyncFunction
      }
      
      val requested = requestPermission(device)
      if (requested) {
        // Permission will be granted/denied via BroadcastReceiver
        // We resolve optimistically - the actual result comes via the event
        promise.resolve(true)
      } else {
        promise.reject("PERMISSION_REQUEST_FAILED", "Could not request permission. Make sure the app is in the foreground.", null)
      }
    }
  }
  
  // --- Private Helper Functions for Connection Logic ---

  /** Public facing function called from JS */
  private fun connectPi(): Boolean {
      // First, try to find a device (preferring the specific VID/PID, but fallback to any device)
      piDevice = findPiDevice()
      
      // If no specific device found, try to find any USB serial device
      if (piDevice == null) {
          val deviceList = usbManager.deviceList
          if (deviceList.isEmpty()) {
              Log.w(TAG, "No USB devices found.")
              sendEvent("onDataReceived", mapOf("data" to "[System]: No USB device found. Please connect your device. Use listDevices() to see available devices."))
              return false
          }
          
          // Try the first available device
          val firstDevice = deviceList.values.firstOrNull()
          if (firstDevice != null) {
              piDevice = firstDevice
              Log.i(TAG, "Using first available device: VID=0x${firstDevice.vendorId.toString(16)}, PID=0x${firstDevice.productId.toString(16)}")
          }
      }
      
      if (piDevice == null) {
          Log.w(TAG, "No USB device available.")
          sendEvent("onDataReceived", mapOf("data" to "[System]: No USB device available. Please connect a device."))
          return false
      }
      
      Log.d(TAG, "Found device: VID=0x${piDevice!!.vendorId.toString(16)}, PID=0x${piDevice!!.productId.toString(16)}")
      
      if (!usbManager.hasPermission(piDevice)) {
          Log.i(TAG, "Requesting USB permission...")
          sendEvent("onDataReceived", mapOf("data" to "[System]: Requesting USB permission... A dialog should appear. Please approve it."))
          
          // Request permission - this should show a system dialog
          val permissionRequested = requestPermission(piDevice!!)
          if (!permissionRequested) {
              sendEvent("onDataReceived", mapOf("data" to "[System]: Error: Could not request permission. Make sure the app is in the foreground."))
              return false
          }
          
          // We return true optimistically, but the actual connection happens 
          // later in the BroadcastReceiver after user approval.
          return true 
      }
      
      // Permission already granted, connect immediately
      Log.i(TAG, "Permission already granted. Connecting...")
      return connectPiInternal(piDevice)
  }

  /** Internal function to establish serial port connection once permission is confirmed */
  private fun connectPiInternal(device: UsbDevice?): Boolean {
      if (device == null) return false
      
      if (isConnected) {
          Log.w(TAG, "Already connected.")
          return true
      }
      
      // 1. Open UsbDeviceConnection
      val connection = usbManager.openDevice(device)
      if (connection == null) {
          Log.e(TAG, "Could not open USB device connection.")
          return false
      }

      // 2. Create the UsbSerialDevice instance
      serialPort = UsbSerialDevice.createUsbSerialDevice(device, connection)
      
      if (serialPort == null) {
          Log.e(TAG, "No CDC-ACM driver found for this device.")
          connection.close()
          return false
      }
      
      // 3. Open and Configure Port
      if (serialPort!!.open()) {
          serialPort!!.setBaudRate(BAUD_RATE)
          serialPort!!.setDataBits(8)  // 8 data bits
          serialPort!!.setStopBits(1)  // 1 stop bit
          serialPort!!.setParity(0)    // 0 = NONE, 1 = ODD, 2 = EVEN
          serialPort!!.setFlowControl(0)  // 0 = OFF, 1 = RTS/CTS, 2 = XON/XOFF
          
          // 4. Start the continuous reader callback
          serialPort!!.read(serialReadCallback) 
          
          isConnected = true
          Log.i(TAG, "Successfully connected to Raspberry Pi at $BAUD_RATE baud.")
          sendEvent("onDataReceived", mapOf("data" to "[System]: Connection successful. Ready to transmit code."))
          return true
      } else {
          Log.e(TAG, "Failed to open serial port.")
          return false
      }
  }

  private fun disconnectPi(): Boolean {
      if (serialPort != null) {
          try {
              serialPort!!.close()
          } catch (e: IOException) {
              Log.e(TAG, "Error closing serial port: ${e.message}")
          }
      }
      serialPort = null
      piDevice = null
      isConnected = false
      Log.i(TAG, "Disconnected from Raspberry Pi.")
      return true
  }

  private fun findPiDevice(): UsbDevice? {
      // Log all available USB devices for debugging
      val deviceList = usbManager.deviceList
      if (deviceList.isEmpty()) {
          Log.w(TAG, "No USB devices found at all.")
          return null
      }
      
      Log.d(TAG, "Found ${deviceList.size} USB device(s):")
      deviceList.values.forEach { device ->
          Log.d(TAG, "  - VID: 0x${device.vendorId.toString(16).uppercase()}, PID: 0x${device.productId.toString(16).uppercase()}, Name: ${device.deviceName}")
      }
      
      // Look for the specified VID/PID (for Raspberry Pi Pico/Zero serial emulation)
      val foundDevice = deviceList.values.find { device ->
          device.vendorId == PI_PICO_VID && device.productId == PI_PICO_PID
      }
      
      if (foundDevice == null) {
          Log.w(TAG, "Device with VID: 0x${PI_PICO_VID.toString(16).uppercase()}, PID: 0x${PI_PICO_PID.toString(16).uppercase()} not found.")
          // Send available devices info to help user debug
          val deviceInfo = deviceList.values.joinToString("\n") { 
              "VID: 0x${it.vendorId.toString(16).uppercase()}, PID: 0x${it.productId.toString(16).uppercase()}"
          }
          sendEvent("onDataReceived", mapOf("data" to "[System]: Expected device not found. Available devices:\n$deviceInfo"))
      }
      
      return foundDevice
  }

  private fun requestPermission(device: UsbDevice): Boolean {
      try {
          // Get the current activity - this is required for showing the permission dialog
          val activity = appContext.currentActivity
          if (activity == null) {
              Log.e(TAG, "No current activity available for permission request")
              sendEvent("onDataReceived", mapOf("data" to "[System]: Error: App must be in foreground to request USB permission."))
              return false
          }

          // Create the intent for the permission broadcast
          val intent = Intent(ACTION_USB_PERMISSION)
          intent.setPackage(context.packageName)
          
          // Create PendingIntent with proper flags
          // FLAG_IMMUTABLE is required for Android 12+ (API 31+)
          // FLAG_UPDATE_CURRENT ensures we get the latest intent
          val flags = if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.M) {
              PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
          } else {
              PendingIntent.FLAG_UPDATE_CURRENT
          }
          
          val pendingIntent = PendingIntent.getBroadcast(
              context, 0, intent, flags
          )
          
          Log.d(TAG, "Requesting permission for device: VID=0x${device.vendorId.toString(16)}, PID=0x${device.productId.toString(16)}, Name=${device.deviceName}")
          
          // Request permission on the main/UI thread
          // According to Android docs, this will show a system dialog automatically
          activity.runOnUiThread {
              try {
                  usbManager.requestPermission(device, pendingIntent)
                  Log.d(TAG, "USB permission request sent successfully - dialog should appear")
              } catch (e: Exception) {
                  Log.e(TAG, "Exception while requesting permission: ${e.message}", e)
                  sendEvent("onDataReceived", mapOf("data" to "[System]: Error requesting permission: ${e.message}"))
              }
          }
          
          return true
      } catch (e: Exception) {
          Log.e(TAG, "Error requesting USB permission: ${e.message}", e)
          sendEvent("onDataReceived", mapOf("data" to "[System]: Error requesting permission: ${e.message}"))
          return false
      }
  }
  
  private fun sendDataInternal(data: String) {
      if (isConnected && serialPort != null) {
          // Convert the string to bytes using UTF-8 encoding
          val bytes = data.toByteArray(StandardCharsets.UTF_8)
          serialPort!!.write(bytes)
          Log.d(TAG, "Wrote ${bytes.size} bytes to serial port.")
      } else {
          Log.e(TAG, "Cannot send data: Not connected.")
          sendEvent("onDataReceived", mapOf("data" to "!!! Cannot send data. Device is disconnected."))
      }
  }
}