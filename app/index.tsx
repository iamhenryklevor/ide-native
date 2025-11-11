import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ConnectButton from '@/components/ConnectButton';
import * as KotlinUsb from '@/modules/kotlin-usb'; // Use your module name

// --- Type Definitions ---

// Define the possible connection statuses
type ConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'permission_denied'
  | 'connection_failed'
  | 'no_devices'
  | 'not_serial'
  | 'requesting_permission';

// Define the structure for a console message
interface ConsoleMessage {
  id: number;
  type: 'log' | 'error' | 'data_in' | 'data_out';
  message: string;
}

// Define the payload from the native connection status event
interface ConnectionStatusEvent {
  status: ConnectionStatus;
  message?: string;
  deviceId?: string;
}

// Define the payload from the native data event
interface DataReceivedEvent {
  data: string;
}

// Define the structure for USB device information
interface DeviceInfo {
  vendorId: number;
  productId: number;
  deviceName: string;
  deviceClass: number;
  deviceSubclass: number;
  hasPermission: boolean;
}

// --- Main Component ---

export default function Index() {
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>('disconnected');
  const [consoleMessages, setConsoleMessages] = useState<ConsoleMessage[]>([]);
  const [assembledBlocks, setAssembledBlocks] = useState<Array<{id: number, name: string}>>([]);
  const messageIdCounter = React.useRef(0);
  const blockIdCounter = React.useRef(0);

  // --- Utility Functions ---

  // Helper function to add a new message to the console
  const logToConsole = (
    message: string,
    type: ConsoleMessage['type'] = 'log',
  ) => {
    setConsoleMessages(prev => [
      ...prev,
      { id: Date.now() * 1000 + messageIdCounter.current++, type, message },
    ]);
  };

  // --- Native Event Listeners ---

  useEffect(() => {
    // Listener for incoming data (includes system messages and connection status)
    const dataListener = KotlinUsb.addListener(
      'onDataReceived',
      (event: DataReceivedEvent) => {
        const data = event.data;
        logToConsole(`Received: ${data}`, 'data_in');

        // Parse system messages to update connection status
        if (data.includes('[System]: Connection successful')) {
          setConnectionStatus('connected');
        } else if (data.includes('[System]: Connection failed') || 
                   data.includes('Error:') ||
                   data.includes('Cannot send data')) {
          setConnectionStatus('connection_failed');
        } else if (data.includes('--- Device Disconnected ---')) {
          setConnectionStatus('disconnected');
        } else if (data.includes('Permission denied')) {
          setConnectionStatus('permission_denied');
        } else if (data.includes('No USB device found')) {
          setConnectionStatus('no_devices');
        } else if (data.includes('Requesting USB permission')) {
          setConnectionStatus('requesting_permission');
        } else if (data.includes('Permission granted')) {
          // After permission is granted, automatically try to connect
          setConnectionStatus('connecting');
          KotlinUsb.connect().catch((e: any) => {
            logToConsole(`Auto-connect after permission failed: ${e.message}`, 'error');
            setConnectionStatus('connection_failed');
          });
        }
      },
    );

    // Cleanup listeners on component unmount
    return () => {
      KotlinUsb.removeListener('onDataReceived', dataListener);
    };
  }, []);

  // --- Core Handlers ---

  // Handle connecting to the USB device
  const handleConnect = useCallback(async () => {
    if (connectionStatus === 'connected') {
      // If already connected, disconnect
      logToConsole('Disconnecting...');
      await KotlinUsb.disconnect();
    } else {
      // Otherwise, attempt to connect
      logToConsole('Connecting...');
      setConnectionStatus('connecting');
      try {
        // First, check if we need to request permission
        const devices = await KotlinUsb.listDevices();
        const deviceWithoutPermission = devices.find((d: DeviceInfo) => !d.hasPermission);
        
        if (deviceWithoutPermission) {
          logToConsole(`Requesting permission for device: ${deviceWithoutPermission.deviceName || 'Unknown'}`, 'log');
          try {
            await KotlinUsb.requestPermission(deviceWithoutPermission.vendorId, deviceWithoutPermission.productId);
            logToConsole('Permission dialog should appear. Please approve it.', 'log');
            // The permission result will come via the event listener
            // After permission is granted, we can connect
            return;
          } catch (e: any) {
            logToConsole(`Permission request failed: ${e.message}`, 'error');
            setConnectionStatus('disconnected');
            return;
          }
        }
        
        // If we have permission or no devices, try to connect
        await KotlinUsb.connect();
        // Status updates are handled by parsing system messages from 'onDataReceived'
        logToConsole('Connection requested.');
      } catch (e: any) {
        logToConsole(e.message, 'error');
        setConnectionStatus('disconnected');
      }
    }
  }, [connectionStatus]);

  // Handle running the assembled blocks
  const handleRunCode = useCallback(async () => {
    if (connectionStatus !== 'connected') {
      logToConsole('Must be connected to run code.', 'error');
      return;
    }
    if (assembledBlocks.length === 0) {
      logToConsole('No blocks to run.', 'error');
      return;
    }

    // A real app would serialize this. Here we just join.
    const codeString = assembledBlocks.map(b => b.name).join(';');
    logToConsole(`Sending: ${codeString}`, 'data_out');
    try {
      await KotlinUsb.sendData(codeString + '\n'); // Add newline
    } catch (e: any) {
      logToConsole(`Failed to send: ${e.message}`, 'error');
    }
  }, [assembledBlocks, connectionStatus]);

  // Handle clearing the assembled blocks
  const handleClear = () => {
    logToConsole('Workspace cleared.');
    setAssembledBlocks([]);
  };

  // Handle listing USB devices
  const handleListDevices = useCallback(async () => {
    try {
      logToConsole('Scanning for USB devices...', 'log');
      const devices = await KotlinUsb.listDevices();
      if (devices.length === 0) {
        logToConsole('No USB devices found.', 'error');
      } else {
        logToConsole(`Found ${devices.length} USB device(s):`, 'log');
        devices.forEach((device: DeviceInfo) => {
          const vidHex = `0x${device.vendorId.toString(16).toUpperCase().padStart(4, '0')}`;
          const pidHex = `0x${device.productId.toString(16).toUpperCase().padStart(4, '0')}`;
          const permissionStatus = device.hasPermission ? '✓ Has Permission' : '✗ No Permission';
          logToConsole(
            `  ${device.deviceName || 'Unknown'}: VID=${vidHex}, PID=${pidHex} (${permissionStatus})`,
            'log'
          );
        });
      }
    } catch (e: any) {
      logToConsole(`Failed to list devices: ${e.message}`, 'error');
    }
  }, []);

  // --- UI Rendering ---

  // Dummy block for the sidebar
  const renderBlock = (name: string, style: object) => (
    <TouchableOpacity onPress={() => setAssembledBlocks(prev => [...prev, { id: blockIdCounter.current++, name }])}>
      <View style={[styles.block, style]}>
        <Text style={styles.blockText}>{name}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Bar */}
      <View style={styles.header}>
        <Text style={styles.title}>Scratch IDE</Text>
        <ConnectButton
          status={connectionStatus}
          onPress={handleConnect}
        />
      </View>

      {/* Main Content (Sidebar + Workspace) */}
      <View style={styles.mainContent}>
        {/* Block Sidebar */}
        <View style={styles.sidebar}>
          <Text style={styles.sidebarTitle}>Blocks</Text>
          {renderBlock('Turn LED On', styles.ledOnBlock)}
          {renderBlock('Wait 1s', styles.waitBlock)}
          {renderBlock('Turn LED Off', styles.ledOffBlock)}
        </View>

        {/* Workspace */}
        <ScrollView style={styles.workspace}>
          <Text style={styles.workspaceTitle}>Workspace</Text>
          {assembledBlocks.length === 0 ? (
            <Text style={styles.emptyText}>Drop blocks here</Text>
          ) : (
            assembledBlocks.map((block) => (
              <View
                key={block.id}
                style={[
                  styles.block,
                  block.name === 'Turn LED On'
                    ? styles.ledOnBlock
                    : block.name === 'Turn LED Off'
                      ? styles.ledOffBlock
                      : styles.waitBlock,
                  styles.assembledBlock,
                ]}>
                <Text style={styles.blockText}>{block.name}</Text>
              </View>
            ))
          )}
        </ScrollView>
      </View>

      {/* Action Buttons (Run, Clear, List Devices) */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.runButton} onPress={handleRunCode}>
          <Text style={styles.runButtonText}>Run Code</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
          <Text style={styles.clearButtonText}>Clear</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.listDevicesButton} onPress={handleListDevices}>
          <Text style={styles.listDevicesButtonText}>List Devices</Text>
        </TouchableOpacity>
      </View>

      {/* Console Output */}
      <View style={styles.console}>
        <Text style={styles.consoleTitle}>Console</Text>
        <ScrollView style={styles.consoleOutput} nestedScrollEnabled={true}>
          {consoleMessages.map(msg => (
            <Text
              key={msg.id}
              style={[
                styles.consoleText,
                msg.type === 'error' && styles.consoleError,
                msg.type === 'data_in' && styles.consoleDataIn,
                msg.type === 'data_out' && styles.consoleDataOut,
              ]}>
              {`[${msg.type.toUpperCase()}] ${msg.message}`}
            </Text>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

// --- Styles ---

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1e1e', // Dark mode background
    paddingTop: Platform.OS === 'android' ? 25 : 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  mainContent: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: width * 0.35,
    backgroundColor: '#252526',
    padding: 10,
    borderRightWidth: 1,
    borderRightColor: '#333',
  },
  sidebarTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  workspace: {
    flex: 1,
    padding: 15,
    backgroundColor: '#1e1e1e',
  },
  workspaceTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  emptyText: {
    color: '#888',
    textAlign: 'center',
    marginTop: 20,
    fontStyle: 'italic',
  },
  block: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginBottom: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  blockText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
  assembledBlock: {
    alignSelf: 'flex-start', // Don't stretch
  },
  ledOnBlock: {
    backgroundColor: '#2a9d8f',
  },
  ledOffBlock: {
    backgroundColor: '#e76f51',
  },
  waitBlock: {
    backgroundColor: '#e9c46a',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  runButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  runButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  clearButton: {
    backgroundColor: '#f44336',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  clearButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  listDevicesButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  listDevicesButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  console: {
    height: 150,
    backgroundColor: '#252526',
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  consoleTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  consoleOutput: {
    flex: 1,
    padding: 10,
  },
  consoleText: {
    color: '#ccc',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
  },
  consoleError: {
    color: '#f44336', // Red
  },
  consoleDataIn: {
    color: '#81c784', // Green
  },
  consoleDataOut: {
    color: '#64b5f6', // Blue
  },
});