import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View, ActivityIndicator } from 'react-native';

// Define the possible connection statuses (must match index.tsx)
type ConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'permission_denied'
  | 'connection_failed'
  | 'no_devices'
  | 'not_serial'
  | 'requesting_permission';

// Define the props for the component
interface ConnectButtonProps {
  status: ConnectionStatus;
  onPress: () => void;
}

const ConnectButton: React.FC<ConnectButtonProps> = ({ status, onPress }) => {
  let buttonText = 'Connect';
  let buttonStyle = styles.disconnected;
  let showLoading = false;

  switch (status) {
    case 'connected':
      buttonText = 'Disconnect';
      buttonStyle = styles.connected;
      break;
    case 'connecting':
    case 'requesting_permission':
      buttonText = 'Connecting...';
      buttonStyle = styles.connecting;
      showLoading = true;
      break;
    case 'disconnected':
      buttonText = 'Connect';
      buttonStyle = styles.disconnected;
      break;
    case 'permission_denied':
    case 'connection_failed':
    case 'no_devices':
    case 'not_serial':
      buttonText = 'Retry';
      buttonStyle = styles.error;
      break;
  }

  return (
    <TouchableOpacity
      style={[styles.button, buttonStyle]}
      onPress={onPress}
      disabled={status === 'connecting' || status === 'requesting_permission'}>
      {showLoading && (
        <ActivityIndicator size="small" color="#fff" style={styles.spinner} />
      )}
      <Text style={styles.text}>{buttonText}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  spinner: {
    marginRight: 10,
  },
  text: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  disconnected: {
    backgroundColor: '#007AFF', // Blue
  },
  connecting: {
    backgroundColor: '#ff9f0a', // Orange
  },
  connected: {
    backgroundColor: '#34C759', // Green
  },
  error: {
    backgroundColor: '#FF3B30', // Red
  },
});

export default ConnectButton;