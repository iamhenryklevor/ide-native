import React, { useState, useCallback, useRef, useEffect } from 'react';
import * as KotlinUsb from '@/modules/kotlin-usb';

interface Message {
  id: string;
  timestamp: Date;
  data: string;
  type: 'sent' | 'received' | 'info' | 'error' | 'success';
}

interface UseSerialMonitorReturn {
  isConnected: boolean;
  isRunning: boolean;
  error: string | null;
  messages: Message[];
  isAutoScroll: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  runCode: (code: string) => Promise<void>;
  stopCode: () => Promise<void>;
  clearError: () => void;
  toggleAutoScroll: () => void;
  clearMessages: () => void;
}

export const useSerialMonitor = (): UseSerialMonitorReturn => {
  const [isConnected, setIsConnected] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAutoScroll, setIsAutoScroll] = useState(true);
  const messageIdCounter = useRef(0);

  const addMessage = useCallback(
    (data: string, type: Message['type']) => {
      const message: Message = {
        id: `msg-${Date.now()}-${messageIdCounter.current++}`,
        timestamp: new Date(),
        data,
        type,
      };
      setMessages((prev) => [...prev, message]);
    },
    []
  );

  const connect = useCallback(async () => {
    try {
      setError(null);
      addMessage('Connecting to device...', 'info');

      // Check for devices first
      const devices = await KotlinUsb.listDevices();
      const deviceWithoutPermission = devices.find(
        (d: any) => !d.hasPermission
      );

      if (deviceWithoutPermission) {
        addMessage(
          `Requesting permission for device: ${deviceWithoutPermission.deviceName || 'Unknown'}`,
          'info'
        );
        try {
          await KotlinUsb.requestPermission(
            deviceWithoutPermission.vendorId,
            deviceWithoutPermission.productId
          );
          addMessage('Permission dialog should appear. Please approve it.', 'info');
          return;
        } catch (e: any) {
          const errorMsg = `Permission request failed: ${e.message}`;
          setError(errorMsg);
          addMessage(errorMsg, 'error');
          return;
        }
      }

      await KotlinUsb.connect();
      setIsConnected(true);
      addMessage('Connected successfully', 'success');
    } catch (e: any) {
      const errorMsg = e.message || 'Connection failed';
      setError(errorMsg);
      addMessage(errorMsg, 'error');
      setIsConnected(false);
    }
  }, [addMessage]);

  const disconnect = useCallback(() => {
    try {
      KotlinUsb.disconnect();
      setIsConnected(false);
      setIsRunning(false);
      addMessage('Disconnected from device', 'info');
    } catch (e: any) {
      const errorMsg = `Disconnect error: ${e.message}`;
      setError(errorMsg);
      addMessage(errorMsg, 'error');
    }
  }, [addMessage]);

  const runCode = useCallback(
    async (code: string) => {
      if (!isConnected) {
        const errorMsg = 'Not connected to device';
        setError(errorMsg);
        addMessage(errorMsg, 'error');
        return;
      }

      try {
        setIsRunning(true);
        addMessage(`Sending code to device...`, 'sent');
        addMessage(code, 'sent');

        await KotlinUsb.sendData(code + '\n');
        addMessage('Code sent successfully', 'success');
      } catch (e: any) {
        const errorMsg = `Error sending code: ${e.message}`;
        setError(errorMsg);
        addMessage(errorMsg, 'error');
        setIsRunning(false);
      }
    },
    [isConnected, addMessage]
  );

  const stopCode = useCallback(async () => {
    if (!isConnected || !isRunning) {
      return;
    }

    try {
      // Send stop command (Ctrl+C equivalent)
      await KotlinUsb.sendData('\x03'); // Ctrl+C
      setIsRunning(false);
      addMessage('Code execution stopped', 'info');
    } catch (e: any) {
      const errorMsg = `Error stopping code: ${e.message}`;
      setError(errorMsg);
      addMessage(errorMsg, 'error');
    }
  }, [isConnected, isRunning, addMessage]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const toggleAutoScroll = useCallback(() => {
    setIsAutoScroll((prev) => !prev);
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  // Listen for data received events
  useEffect(() => {
    const dataListener = KotlinUsb.addListener('onDataReceived', (event: any) => {
      const data = event.data;
      addMessage(data, 'received');

      // Parse system messages
      if (data.includes('[System]: Connection successful')) {
        setIsConnected(true);
        addMessage('Connection successful', 'success');
      } else if (
        data.includes('[System]: Connection failed') ||
        data.includes('Error:') ||
        data.includes('Cannot send data')
      ) {
        setIsConnected(false);
        setIsRunning(false);
        setError(data);
        addMessage(data, 'error');
      } else if (data.includes('--- Device Disconnected ---')) {
        setIsConnected(false);
        setIsRunning(false);
        addMessage('Device disconnected', 'info');
      } else if (data.includes('Permission denied')) {
        setError('Permission denied');
        addMessage('Permission denied', 'error');
      } else if (data.includes('Permission granted')) {
        addMessage('Permission granted', 'success');
        // Auto-connect after permission
        connect().catch((e: any) => {
          addMessage(`Auto-connect failed: ${e.message}`, 'error');
        });
      }
    });

    return () => {
      KotlinUsb.removeListener('onDataReceived', dataListener);
    };
  }, [addMessage, connect]);

  return {
    isConnected,
    isRunning,
    error,
    messages,
    isAutoScroll,
    connect,
    disconnect,
    runCode,
    stopCode,
    clearError,
    toggleAutoScroll,
    clearMessages,
  };
};

