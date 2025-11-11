import { useThemeColor } from '@/hooks/use-theme-color';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Alert,
    Animated,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

import { useCodeGenerator } from '@/hooks/useCodeGenerator';
import { useFileOperations } from '@/hooks/useFileOperations';
import ConfirmModal from './ConfirmModal';
import FileMenu from './FileMenu';
import ModalComponent from './Modal';

import { BlocklyWorkspaceHandle } from './BlocklyWorkspace';

interface NavbarProps {
  blocklyRef?: React.RefObject<BlocklyWorkspaceHandle>;
  isConnected: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  runCode: (code: string) => Promise<void>;
  stopCode: () => Promise<void>;
  isRunning: boolean;
  error: string | null;
  clearError: () => void;
}

export default function Navbar({
  blocklyRef,
  isConnected,
  connect,
  disconnect,
  runCode,
  stopCode,
  isRunning,
  error,
  clearError,
}: NavbarProps) {
  const [isBlockView, setIsBlockView] = useState(true);
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [workspaceRef, setWorkspaceRef] = useState<any>(null);
  const toggleAnim = React.useRef(new Animated.Value(isBlockView ? 0 : 1)).current;
  const {
    projectName,
    newProject,
    openProject,
    saveProject,
  } = useFileOperations();
  const { generateCode } = useCodeGenerator();
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isFileMenuOpen, setIsFileMenuOpen] = useState(false);
  const [isConnectedBLE, setIsConnectedBLE] = useState(false);
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);

  // Get blocks from real Blockly workspace
  const getBlocksFromWorkspace = () => {
    try {
      // In React Native, we'll need to get blocks from the BlocklyWorkspace ref
      if (blocklyRef?.current) {
        // This will depend on your BlocklyWorkspace implementation
        // For now, return sample blocks
        return getSampleBlocks();
      }
      return getSampleBlocks();
    } catch (error) {
      console.error('Error getting blocks from workspace:', error);
      return getSampleBlocks();
    }
  };

  // Handle workspace changes and update Monaco editor
  const handleWorkspaceChange = (workspace: any) => {
    setWorkspaceRef(workspace);

    // Generate code from workspace
    try {
      // This will depend on your BlocklyGeneratorService implementation
      // For now, just set empty code
      setGeneratedCode('');
    } catch (error) {
      console.error('Error generating code from workspace:', error);
    }
  };

  // Handle code changes in Monaco editor
  const handleCodeChange = (code: string) => {
    console.log('Code changed:', code);
  };

  // Get sample blocks for testing
  const getSampleBlocks = () => {
    return [
      {
        type: 'print',
        id: '1',
        params: { text: 'Hello from XPLORE IDE!' },
      },
      {
        type: 'move_forward',
        id: '2',
        params: { distance: 100 },
      },
      {
        type: 'turn_left',
        id: '3',
        params: { angle: 90 },
      },
      {
        type: 'comment',
        id: '4',
        params: { text: 'This is a test program' },
      },
    ];
  };

  const toggleFileMenu = () => {
    setIsFileMenuOpen((prev) => !prev);
  };

  const closeFileMenu = () => {
    setIsFileMenuOpen(false);
  };

  const handleNewClick = () => {
    setShowConfirmModal(true);
  };

  const handleConfirmNew = () => {
    newProject();
    setShowConfirmModal(false);
    closeFileMenu();
  };

  const handleCancelNew = () => {
    setShowConfirmModal(false);
    closeFileMenu();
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

  const handleOpenProject = () => {
    openProject();
    closeFileMenu();
  };

  const handleSaveProject = () => {
    saveProject();
    closeFileMenu();
  };

  // Add onclick handlers for buttons
  const handleRunClick = async () => {
    try {
      // Check if connected via Serial
      if (isConnected) {
        console.log('Running code via Serial connection...');

        // Get the current Python code
        let pythonCode = '';

        // Try to get code from Monaco editor if available
        if (blocklyRef?.current) {
          // Get the current code from the Monaco editor
          const currentCode = blocklyRef.current.getCurrentCode?.();
          if (currentCode && currentCode.trim() !== '') {
            pythonCode = currentCode;
          }
        }

        // If no code from editor, use generated code
        if (!pythonCode || pythonCode.trim() === '') {
          // Generate code from blocks
          const blocks = getBlocksFromWorkspace();
          if (blocks && blocks.length > 0) {
            pythonCode = generateCode(blocks, {
              indentSize: 4,
              includeComments: true,
              addImports: true,
            });
          } else {
            // Fallback to default code
            pythonCode = `from time import sleep

print("Hello from XPLORE IDE!")
print("No blocks found in workspace")`;
          }
        }

        // Run the code using the serial monitor
        if (pythonCode.trim() !== '') {
          await runCode(pythonCode);
          console.log('Code execution started successfully');
        } else {
          console.warn('No code to run');
        }
      } else if (isConnectedBLE) {
        // Handle Bluetooth connection
        console.log('Running code via Bluetooth connection...');
        // TODO: Implement Bluetooth code sending
        Alert.alert('Info', 'Bluetooth code execution not yet implemented');
      } else {
        // Not connected - show connection dialog
        console.log('Not connected to any device');
        Alert.alert(
          'Connection Required',
          'Please connect to a device first before running code'
        );
      }
    } catch (error) {
      console.error('Error running code:', error);
      Alert.alert(
        'Error',
        `Error running code: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  };

  const handleStopClick = async () => {
    try {
      if (isConnected && isRunning) {
        await stopCode();
        console.log('Code execution stopped successfully');
      } else if (!isConnected) {
        Alert.alert('Error', 'Not connected to any device');
      } else if (!isRunning) {
        Alert.alert('Info', 'No code is currently running');
      }
    } catch (error) {
      console.error('Error stopping code:', error);
      Alert.alert(
        'Error',
        `Error stopping code: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  };

  const handleBluetoothClick = () => {
    if (isConnectedBLE) {
      // Disconnect Bluetooth
      setIsConnectedBLE(false);
      console.log('Bluetooth disconnected');
    } else {
      // Connect Bluetooth
      setIsConnectedBLE(true);
      console.log('Bluetooth connected');
    }
  };

  const handlePyClick = () => {
    if (blocklyRef?.current) {
      blocklyRef.current.toggleMonacoEditor?.();
    }
    // The Monaco editor is now built into BlocklyWorkspace
    // This button can trigger the code generation and show the editor
    try {
      // Get blocks from real Blockly workspace
      const blocks = getBlocksFromWorkspace();

      if (blocks && blocks.length > 0) {
        // Generate Python code using our hook
        const pythonCode = generateCode(blocks, {
          indentSize: 4,
          includeComments: true,
          addImports: true,
        });

        setGeneratedCode(pythonCode);
      } else {
        // No blocks found, show default code
        const defaultCode = `# No blocks found in workspace
# Add some blocks to the workspace to generate Python code

# Example code:
print("Hello from XPLORE IDE!")
robot = Robot()
robot.move_forward(100)
robot.turn_left(90)`;

        setGeneratedCode(defaultCode);
        Alert.alert('Info', 'Py button was clicked - No blocks found, showing default code');
      }
    } catch (error) {
      console.error('Error generating code:', error);
      setGeneratedCode('# Error generating code from blocks\nprint("Error occurred")');
      Alert.alert('Error', 'Py button was clicked - Error generating code');
    }
  };

  const handleToggleView = () => {
    const newValue = !isBlockView;
    setIsBlockView(newValue);
    
    // Animate toggle switch
    Animated.timing(toggleAnim, {
      toValue: newValue ? 0 : 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
    
    Alert.alert(
      'View Toggle',
      `Switching to ${newValue ? 'Block' : 'Code'} view`
    );
  };

  // Show error modal when error exists
  React.useEffect(() => {
    if (error) {
      setShowErrorModal(true);
    }
  }, [error]);

  const backgroundColor = useThemeColor({}, 'background');
  const foregroundColor = useThemeColor({}, 'foreground');

  return (
    <>
      <View style={[styles.navbar, { backgroundColor: '#f97316' }]}>
        <View style={styles.container}>
          {/* Left Section - Branding and Project Info */}
          <View style={styles.leftSection}>
            <View style={styles.branding}>
              {/* Logo - TODO: Replace with Image component when logo asset is available */}
              {/* <Image source={require('@/assets/images/logo-black.png')} style={styles.logo} /> */}
              <View style={styles.logoPlaceholder}>
                <Text style={styles.logoText}>XPLORE</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.fileButtonContainer}>
              <TouchableOpacity
                style={[styles.fileButton, isFileMenuOpen && styles.fileButtonActive]}
                onPress={toggleFileMenu}
              >
                <Ionicons name="document-text" size={14} color="#fff" />
                <Text style={styles.fileButtonText}>File</Text>
                <Ionicons name="chevron-down" size={12} color="#fff" />
              </TouchableOpacity>
              {isFileMenuOpen && (
                <FileMenu
                  isOpen={isFileMenuOpen}
                  onClose={closeFileMenu}
                  onNew={handleNewClick}
                  onOpen={handleOpenProject}
                  onSave={handleSaveProject}
                />
              )}
            </View>
            <View style={styles.divider} />
            <View style={styles.projectNameContainer}>
              <Text style={styles.projectName} numberOfLines={1}>
                {projectName}
              </Text>
            </View>
            <View style={styles.divider} />
          </View>

          {/* Middle Section - Action Buttons and Tools */}
          <View style={styles.middleSection}>
            <TouchableOpacity
              style={[
                styles.actionButton,
                isRunning ? styles.runButtonRunning : styles.runButton,
              ]}
              onPress={handleRunClick}
              disabled={isRunning}
            >
              <Ionicons
                name={isRunning ? 'pause' : 'play'}
                size={14}
                color={isRunning ? '#92400e' : '#16a34a'}
              />
              <Text
                style={[
                  styles.actionButtonText,
                  isRunning && styles.runButtonTextRunning,
                ]}
              >
                {isRunning ? 'Running' : 'Run'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.actionButton,
                isRunning ? styles.stopButton : styles.actionButtonDisabled,
              ]}
              onPress={handleStopClick}
              disabled={!isRunning}
            >
              <Ionicons name="stop" size={14} color={isRunning ? '#fff' : '#9ca3af'} />
              <Text
                style={[
                  styles.actionButtonText,
                  isRunning && styles.stopButtonText,
                  !isRunning && styles.actionButtonTextDisabled,
                ]}
              >
                Stop
              </Text>
            </TouchableOpacity>

            <View style={styles.connectionButtons}>
              <TouchableOpacity
                style={[
                  styles.iconButton,
                  isConnected
                    ? styles.connectedButton
                    : styles.disconnectedButton,
                ]}
                onPress={isConnected ? handleDisconnectClick : connect}
              >
                <Ionicons
                  name="flash"
                  size={18}
                  color={isConnected ? '#fff' : '#dc2626'}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.iconButton,
                  isConnectedBLE
                    ? styles.connectedButton
                    : styles.disconnectedButton,
                ]}
                onPress={handleBluetoothClick}
              >
                <MaterialIcons
                  name="bluetooth"
                  size={18}
                  color="#1f2937"
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.actionButton, styles.pyButton]}
              onPress={handlePyClick}
            >
              <Ionicons name="code" size={16} color="#1f2937" />
              <Text style={[styles.actionButtonText, styles.pyButtonText]}>Py</Text>
            </TouchableOpacity>
          </View>

          {/* Right Section - View Options */}
          <View style={styles.rightSection}>
            <View style={styles.divider} />
            <View style={styles.viewToggleContainer}>
              <Text style={styles.viewToggleLabel}>Block</Text>
              <TouchableOpacity
                style={styles.toggleSwitch}
                onPress={handleToggleView}
                activeOpacity={0.7}
              >
                <Animated.View
                  style={[
                    styles.toggleThumb,
                    {
                      left: toggleAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [2, 22],
                      }),
                      backgroundColor: isBlockView ? '#f97316' : '#000',
                    },
                  ]}
                />
              </TouchableOpacity>
              <Text style={styles.viewToggleLabel}>Code</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Error Modal */}
      <ModalComponent
        isOpen={showErrorModal}
        onClose={() => {
          setShowErrorModal(false);
          clearError();
        }}
        title="Connection Error"
        message={error || ''}
        type="error"
      />

      {/* Confirm Modal */}
      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={handleCancelNew}
        onConfirm={handleConfirmNew}
        title="New Project"
        message="Do you want to close this project?"
        confirmText="Yes"
        cancelText="No"
      />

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
    </>
  );
}

const styles = StyleSheet.create({
  navbar: {
    height: 60,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 1000,
  },
  container: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    maxWidth: '100%',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
    minWidth: 0,
  },
  branding: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoPlaceholder: {
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  divider: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  fileButtonContainer: {
    position: 'relative',
  },
  fileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  fileButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  fileButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  projectNameContainer: {
    maxWidth: 200,
  },
  projectName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  middleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
    justifyContent: 'center',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  runButton: {
    backgroundColor: '#fff',
  },
  runButtonRunning: {
    backgroundColor: '#eab308',
  },
  runButtonTextRunning: {
    color: '#92400e',
  },
  stopButton: {
    backgroundColor: '#ef4444',
  },
  stopButtonText: {
    color: '#fff',
  },
  actionButtonDisabled: {
    backgroundColor: '#d1d5db',
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1f2937',
  },
  actionButtonTextDisabled: {
    color: '#9ca3af',
  },
  connectionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  connectedButton: {
    backgroundColor: '#16a34a',
  },
  disconnectedButton: {
    backgroundColor: '#fff',
  },
  pyButton: {
    backgroundColor: '#fff',
  },
  pyButtonText: {
    color: '#1f2937',
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
    justifyContent: 'flex-end',
  },
  viewToggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  viewToggleLabel: {
    color: '#fff',
    fontSize: 14,
  },
  toggleSwitch: {
    width: 40,
    height: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleSwitchActive: {
    backgroundColor: '#fff',
  },
  toggleThumb: {
    width: 16,
    height: 16,
    borderRadius: 8,
    position: 'absolute',
    top: 2,
  },
});

