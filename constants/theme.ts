/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

// Color variables from Next.js globals.css
// These match the CSS custom properties: --background and --foreground
export const Colors = {
  light: {
    // From :root in globals.css
    background: '#ffffff', // --background
    foreground: '#171717', // --foreground
    // Legacy colors (keeping for backward compatibility)
    text: '#171717',
    tint: '#0a7ea4',
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: '#0a7ea4',
  },
  dark: {
    // From @media (prefers-color-scheme: dark) in globals.css
    background: '#0a0a0a', // --background (dark)
    foreground: '#ededed', // --foreground (dark)
    // Legacy colors (keeping for backward compatibility)
    text: '#ededed',
    backgroundLegacy: '#151718',
    tint: '#fff',
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: '#fff',
  },
};

// Font families - matches Next.js Geist font setup
// Use these constants throughout the app for consistent typography
export const FontFamilies = {
  // Geist Sans - primary font family
  // Once fonts are loaded, these will be 'Geist-Regular', 'Geist-Medium', etc.
  // For now, falls back to system fonts
  geistSans: Platform.select({
    ios: 'system-ui',
    android: 'sans-serif',
    default: 'sans-serif',
    web: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  }),
  
  // Geist Mono - monospace font family
  geistMono: Platform.select({
    ios: 'ui-monospace',
    android: 'monospace',
    default: 'monospace',
    web: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  }),
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
