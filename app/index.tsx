import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BlocklyWorkspace, { BlocklyWorkspaceHandle } from '@/components/BlocklyWorkspace';
import Loader from '@/components/Loader';


//import { useOfflineDetection } from '@/hooks/useOfflineDetection';

// Converted from Next.js page.tsx
export default function Home() {
  const blocklyRef = useRef<BlocklyWorkspaceHandle>(null);
  const [isLoading, setIsLoading] = useState(true);
  //const { isOnline } = useOfflineDetection();

  const handleLoaderComplete = () => {
    setIsLoading(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      {isLoading && <Loader onComplete={handleLoaderComplete} />}

      {!isLoading && (
        <>
          <BlocklyWorkspace ref={blocklyRef} />

          {/* <PWAInstallPrompt /> */}

          {/* Show offline indicator when offline */}
          {/* 
            To fix the 'isOnline' undefined error, uncomment or add the useOfflineDetection hook.
            Example:
            import { useOfflineDetection } from '@/hooks/useOfflineDetection';
            ...
            const { isOnline } = useOfflineDetection();
          */}
          {/* Since isOnline is currently undefined/commented out, this block is commented out to prevent errors. */}
          {/*
          {!isOnline && (
            <View style={styles.offlineIndicator}>
              <Ionicons name="warning" size={16} color="#92400e" />
              <Text style={styles.offlineText}>Working Offline</Text>
            </View>
          )}
          */}
          {/*
          )}
          */}
        </>
      )}
    </SafeAreaView>
  );
}

// Styles converted from Tailwind CSS classes
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
  },
  offlineIndicator: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 50,
    backgroundColor: '#fef3c7', // yellow-100 equivalent
    borderWidth: 1,
    borderColor: '#fbbf24', // yellow-400 equivalent
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  offlineText: {
    color: '#92400e', // yellow-700 equivalent
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
});