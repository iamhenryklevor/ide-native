import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ConfirmModal from './ConfirmModal';

interface SerialMonitorProps {
  isConnected: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  isRunning: boolean;
  error: string | null;
  clearError: () => void;
  messages: Array<{
    id: string;
    timestamp: Date;
    data: string;
    type: 'sent' | 'received' | 'info' | 'error' | 'success';
  }>;
  isAutoScroll: boolean;
}

export default function SerialMonitor({
  isConnected,
  connect,
  disconnect,
  isRunning,
  error,
  clearError,
  messages,
  isAutoScroll,
}: SerialMonitorProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);
  const messagesEndRef = useRef<View>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const slideAnim = useRef(new Animated.Value(0)).current;

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    if (isAutoScroll && messages.length > 0 && isExpanded) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages, isAutoScroll, isExpanded]);

  // Animate panel expansion/collapse
  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: isExpanded ? 1 : 0,
      duration: 300,
      useNativeDriver: false, // Height animation requires native driver to be false
    }).start();
  }, [isExpanded, slideAnim]);

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  const formatTimestamp = (date: Date) => {
    return date.toLocaleTimeString();
  };

  const getMessageStyle = (
    type: 'sent' | 'received' | 'info' | 'error' | 'success'
  ) => {
    switch (type) {
      case 'sent':
        return styles.messageSent;
      case 'received':
        return styles.messageReceived;
      case 'info':
        return styles.messageInfo;
      case 'error':
        return styles.messageError;
      case 'success':
        return styles.messageSuccess;
      default:
        return styles.messageDefault;
    }
  };

  const getMessageIcon = (
    type: 'sent' | 'received' | 'info' | 'error' | 'success'
  ) => {
    switch (type) {
      case 'sent':
        return 'arrow-forward';
      case 'received':
        return 'arrow-back';
      case 'info':
        return 'information-circle';
      case 'error':
        return 'close-circle';
      case 'success':
        return 'checkmark-circle';
      default:
        return 'ellipse';
    }
  };

  const handleDisconnectClick = () => {
    setShowDisconnectModal(true);
  };

  const handleConfirmDisconnect = () => {
    disconnect();
    setShowDisconnectModal(false);
  };

  const handleCancelDisconnect = () => {
    setShowDisconnectModal(false);
  };

  // Interpolate height for expansion animation
  const panelHeight = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 400], // 0 when collapsed, 400 when expanded
  });

  const opacity = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <View style={styles.container}>
      {/* Sticky Tab - Always visible at bottom */}
      <TouchableOpacity
        style={styles.tab}
        onPress={toggleExpanded}
        activeOpacity={0.8}
      >
        <Ionicons name="terminal" size={16} color="#fff" />
        <Text style={styles.tabText}>Serial Monitor</Text>
        <View
          style={[
            styles.statusDot,
            isConnected ? styles.statusDotConnected : styles.statusDotDisconnected,
          ]}
        />
        {isRunning && <View style={[styles.statusDot, styles.statusDotRunning]} />}
        <Ionicons
          name={isExpanded ? 'chevron-down' : 'chevron-up'}
          size={16}
          color="#fff"
        />
      </TouchableOpacity>

      {/* Expandable Panel */}
      <Animated.View
        style={[
          styles.panel,
          {
            height: panelHeight,
            opacity: opacity,
            overflow: 'hidden',
          },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Ionicons name="terminal" size={20} color="#f97316" />
            <Text style={styles.headerTitle}>Serial Monitor</Text>
            <View
              style={[
                styles.statusDot,
                isConnected ? styles.statusDotConnected : styles.statusDotDisconnected,
              ]}
            />
            {isRunning && (
              <View style={[styles.statusDot, styles.statusDotRunning]} />
            )}
          </View>
          <TouchableOpacity
            style={[
              styles.connectButton,
              isConnected ? styles.disconnectButton : styles.connectButtonActive,
            ]}
            onPress={isConnected ? handleDisconnectClick : connect}
            activeOpacity={0.8}
          >
            <Text style={styles.connectButtonText}>
              {isConnected ? 'Disconnect' : 'Connect'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Connection Status and Controls */}
        <View style={styles.statusSection}>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Connection Status:</Text>
            <View
              style={[
                styles.statusBadge,
                isConnected ? styles.statusBadgeConnected : styles.statusBadgeDisconnected,
              ]}
            >
              <Text
                style={[
                  styles.statusBadgeText,
                  isConnected
                    ? styles.statusBadgeTextConnected
                    : styles.statusBadgeTextDisconnected,
                ]}
              >
                {isConnected ? 'Connected' : 'Disconnected'}
              </Text>
            </View>
          </View>

          {isConnected && (
            <>
              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Execution Status:</Text>
                <View
                  style={[
                    styles.statusBadge,
                    isRunning ? styles.statusBadgeRunning : styles.statusBadgeReady,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusBadgeText,
                      isRunning
                        ? styles.statusBadgeTextRunning
                        : styles.statusBadgeTextReady,
                    ]}
                  >
                    {isRunning ? 'Code Running' : 'Ready'}
                  </Text>
                </View>
              </View>
              <View style={styles.statusRow}>
                <Text style={styles.statusInfo}>
                  Messages: {messages.length}
                  {isRunning && ' • Monitoring execution...'}
                </Text>
              </View>
            </>
          )}

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity onPress={clearError} style={styles.errorCloseButton}>
                <Ionicons name="close" size={16} color="#dc2626" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
        >
          {messages.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="terminal" size={48} color="#9ca3af" />
              <Text style={styles.emptyStateText}>No messages yet</Text>
              <Text style={styles.emptyStateSubtext}>
                Connect to see serial data
              </Text>
            </View>
          ) : (
            messages.map((message) => (
              <View
                key={message.id}
                style={[styles.message, getMessageStyle(message.type)]}
              >
                <View style={styles.messageHeader}>
                  <Ionicons
                    name={getMessageIcon(message.type) as any}
                    size={14}
                    color="#6b7280"
                  />
                  <Text style={styles.messageTimestamp}>
                    {formatTimestamp(message.timestamp)}
                  </Text>
                </View>
                <Text style={styles.messageData}>{message.data}</Text>
              </View>
            ))
          )}
          <View ref={messagesEndRef} />
        </ScrollView>
      </Animated.View>

      {/* Disconnect Confirmation Modal */}
      <ConfirmModal
        isOpen={showDisconnectModal}
        onClose={handleCancelDisconnect}
        onConfirm={handleConfirmDisconnect}
        title="Disconnect"
        message="Are you sure you want to disconnect from the device?"
        confirmText="Yes"
        cancelText="No"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    alignItems: 'center',
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#f97316',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    minWidth: 200,
    width: '100%',
    maxWidth: 400,
  },
  tabText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusDotConnected: {
    backgroundColor: '#22c55e',
  },
  statusDotDisconnected: {
    backgroundColor: '#ef4444',
  },
  statusDotRunning: {
    backgroundColor: '#eab308',
  },
  panel: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#d1d5db',
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#f9fafb',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
  },
  connectButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  connectButtonActive: {
    backgroundColor: '#22c55e',
  },
  disconnectButton: {
    backgroundColor: '#ef4444',
  },
  connectButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  statusSection: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#4b5563',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeConnected: {
    backgroundColor: '#dcfce7',
  },
  statusBadgeDisconnected: {
    backgroundColor: '#fee2e2',
  },
  statusBadgeRunning: {
    backgroundColor: '#fef3c7',
  },
  statusBadgeReady: {
    backgroundColor: '#dbeafe',
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  statusBadgeTextConnected: {
    color: '#16a34a',
  },
  statusBadgeTextDisconnected: {
    color: '#dc2626',
  },
  statusBadgeTextRunning: {
    color: '#ca8a04',
  },
  statusBadgeTextReady: {
    color: '#2563eb',
  },
  statusInfo: {
    fontSize: 12,
    color: '#6b7280',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fee2e2',
    padding: 8,
    borderRadius: 6,
    marginTop: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    color: '#dc2626',
  },
  errorCloseButton: {
    padding: 4,
  },
  messagesContainer: {
    flex: 1,
    padding: 12,
  },
  messagesContent: {
    gap: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
  },
  emptyStateSubtext: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
  message: {
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
  },
  messageSent: {
    backgroundColor: '#dbeafe',
    borderColor: '#bfdbfe',
  },
  messageReceived: {
    backgroundColor: '#dcfce7',
    borderColor: '#bbf7d0',
  },
  messageInfo: {
    backgroundColor: '#fef3c7',
    borderColor: '#fde68a',
  },
  messageError: {
    backgroundColor: '#fee2e2',
    borderColor: '#fecaca',
  },
  messageSuccess: {
    backgroundColor: '#d1fae5',
    borderColor: '#a7f3d0',
  },
  messageDefault: {
    backgroundColor: '#f3f4f6',
    borderColor: '#e5e7eb',
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  messageTimestamp: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'monospace',
  },
  messageData: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: '#1f2937',
  },
});

