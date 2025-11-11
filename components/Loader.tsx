import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Image,
  Animated,
} from 'react-native';
import { useThemeColor } from '@/hooks/use-theme-color';

interface LoaderProps {
  onComplete?: () => void;
}

export default function Loader({ onComplete }: LoaderProps) {
  const [isVisible, setIsVisible] = useState(true);
  const fadeAnim = React.useRef(new Animated.Value(1)).current;
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Simulate resource loading delay
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.95,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setIsVisible(false);
        onComplete?.();
      });
    }, 1500); // Show loader for at least 1.5 seconds

    return () => clearTimeout(timer);
  }, [onComplete, fadeAnim, scaleAnim]);

  if (!isVisible) return null;

  const backgroundColor = useThemeColor({}, 'background');

  return (
    <Animated.View
      style={[
        styles.container,
        { backgroundColor },
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      {/* App Icon */}
      <View style={styles.logoContainer}>
        {/* TODO: Replace with actual logo image when available */}
        {/* <Image
          source={require('@/assets/images/logo-192x192.png')}
          style={styles.logo}
          resizeMode="contain"
        /> */}
        <View style={styles.logoPlaceholder}>
          <View style={styles.logoTextContainer}>
            {/* You can add your logo here */}
          </View>
        </View>
      </View>

      {/* Spinner */}
      <ActivityIndicator size="large" color="#f97316" />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 50,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    marginBottom: 32,
  },
  logo: {
    width: 120,
    height: 120,
  },
  logoPlaceholder: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoTextContainer: {
    // Placeholder for logo
  },
});

