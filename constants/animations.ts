/**
 * Animation utilities converted from Next.js globals.css
 * These animations are implemented using react-native-reanimated
 */

import { useAnimatedStyle, withRepeat, withTiming, withSequence, withDelay } from 'react-native-reanimated';
import { useEffect } from 'react';
import { useSharedValue } from 'react-native-reanimated';

/**
 * Animation configurations matching the CSS keyframes
 */

// Spin slow animation (3s linear infinite)
export const useSpinSlow = () => {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 3000 }),
      -1, // infinite
      false
    );
  }, []);

  return useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));
};

// Fade in animation (1s ease-out)
export const useFadeIn = () => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 1000 });
    translateY.value = withTiming(0, { duration: 1000 });
  }, []);

  return useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));
};

// Fade in with delay animation (1.5s ease-out, starts at 50%)
export const useFadeInDelay = () => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  useEffect(() => {
    opacity.value = withSequence(
      withDelay(750, withTiming(0, { duration: 0 })), // Stay at 0 for 50% of duration
      withTiming(1, { duration: 750 })
    );
    translateY.value = withSequence(
      withDelay(750, withTiming(20, { duration: 0 })), // Stay at 20 for 50% of duration
      withTiming(0, { duration: 750 })
    );
  }, []);

  return useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));
};

// Float animation (3s ease-in-out infinite)
export const useFloat = () => {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0.7);

  useEffect(() => {
    translateY.value = withRepeat(
      withSequence(
        withTiming(-20, { duration: 1500 }),
        withTiming(0, { duration: 1500 })
      ),
      -1, // infinite
      false
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500 }),
        withTiming(0.7, { duration: 1500 })
      ),
      -1, // infinite
      false
    );
  }, []);

  return useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));
};

// Float with delay animation (3s ease-in-out infinite, 1s delay)
export const useFloatDelay = () => {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0.5);

  useEffect(() => {
    translateY.value = withDelay(
      1000,
      withRepeat(
        withSequence(
          withTiming(-15, { duration: 1500 }),
          withTiming(0, { duration: 1500 })
        ),
        -1, // infinite
        false
      )
    );
    opacity.value = withDelay(
      1000,
      withRepeat(
        withSequence(
          withTiming(0.8, { duration: 1500 }),
          withTiming(0.5, { duration: 1500 })
        ),
        -1, // infinite
        false
      )
    );
  }, []);

  return useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));
};

// Float with delay 2 animation (3s ease-in-out infinite, 2s delay)
export const useFloatDelay2 = () => {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0.6);

  useEffect(() => {
    translateY.value = withDelay(
      2000,
      withRepeat(
        withSequence(
          withTiming(-25, { duration: 1500 }),
          withTiming(0, { duration: 1500 })
        ),
        -1, // infinite
        false
      )
    );
    opacity.value = withDelay(
      2000,
      withRepeat(
        withSequence(
          withTiming(0.9, { duration: 1500 }),
          withTiming(0.6, { duration: 1500 })
        ),
        -1, // infinite
        false
      )
    );
  }, []);

  return useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));
};

/**
 * Usage Examples:
 * 
 * import Animated from 'react-native-reanimated';
 * import { useSpinSlow, useFadeIn, useFloat } from '@/constants/animations';
 * 
 * // Example 1: Spin slow animation
 * function SpinningIcon() {
 *   const animatedStyle = useSpinSlow();
 *   return <Animated.View style={animatedStyle}>...</Animated.View>;
 * }
 * 
 * // Example 2: Fade in animation
 * function FadeInComponent() {
 *   const animatedStyle = useFadeIn();
 *   return <Animated.View style={animatedStyle}>...</Animated.View>;
 * }
 * 
 * // Example 3: Float animation
 * function FloatingElement() {
 *   const animatedStyle = useFloat();
 *   return <Animated.View style={animatedStyle}>...</Animated.View>;
 * }
 */

