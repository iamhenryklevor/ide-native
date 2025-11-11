import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as ScreenOrientation from 'expo-screen-orientation';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';

// Prevent the splash screen from auto-hiding before fonts are loaded
SplashScreen.preventAutoHideAsync();

// This is the converted layout from Next.js
export default function RootLayout() {
  const colorScheme = useColorScheme();

  // Load Geist fonts
  // Note: To use Geist fonts, download them from https://github.com/vercel/geist-font
  // and add the .otf files to assets/fonts/, then uncomment the lines below
  const [fontsLoaded, fontError] = useFonts({
    // Geist Sans - uncomment after adding font files to assets/fonts/
    // 'Geist-Regular': require('../assets/fonts/Geist-Regular.otf'),
    // 'Geist-Medium': require('../assets/fonts/Geist-Medium.otf'),
    // 'Geist-SemiBold': require('../assets/fonts/Geist-SemiBold.otf'),
    // 'Geist-Bold': require('../assets/fonts/Geist-Bold.otf'),
    
    // Geist Mono - uncomment after adding font files to assets/fonts/
    // 'GeistMono-Regular': require('../assets/fonts/GeistMono-Regular.otf'),
    // 'GeistMono-Medium': require('../assets/fonts/GeistMono-Medium.otf'),
    // 'GeistMono-SemiBold': require('../assets/fonts/GeistMono-SemiBold.otf'),
    // 'GeistMono-Bold': require('../assets/fonts/GeistMono-Bold.otf'),
  });

  useEffect(() => {
    // Lock screen orientation to landscape (allows both left and right landscape)
    const lockOrientation = async () => {
      try {
        // LANDSCAPE allows both landscape-left and landscape-right
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
      } catch (error) {
        console.warn('Failed to lock screen orientation:', error);
      }
    };

    // Lock orientation immediately when app loads
    lockOrientation();

    if (fontsLoaded || fontError) {
      // Hide the splash screen once fonts are loaded or if there's an error
      SplashScreen.hideAsync();
    }

    // Cleanup: unlock orientation when component unmounts (optional)
    return () => {
      ScreenOrientation.unlockAsync().catch(() => {
        // Ignore unlock errors
      });
    };
  }, [fontsLoaded, fontError]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}