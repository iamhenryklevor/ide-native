import { NativeModule, requireNativeModule, EventSubscription } from 'expo';

import { KotlinUsbModuleEvents } from './KotlinUsb.types';

declare class KotlinUsbModule extends NativeModule<KotlinUsbModuleEvents> {
  connect(): Promise<boolean>;
  disconnect(): Promise<boolean>;
  sendData(data: string): Promise<void>;
  listDevices(): Promise<Array<{
    vendorId: number;
    productId: number;
    deviceName: string;
    deviceClass: number;
    deviceSubclass: number;
    hasPermission: boolean;
  }>>;
  requestPermission(vendorId: number, productId: number): Promise<boolean>;
  addListener(eventName: string, listener: (event: any) => void): EventSubscription;
  removeListener(eventName: string, listener: (event: any) => void): void;
}

// Track if we've already warned about the missing native module
let hasWarnedAboutMissingModule = false;

// Fallback module for when native module is not available
const createFallbackModule = (): KotlinUsbModule => {
  const fallback: KotlinUsbModule = {
    async connect(): Promise<boolean> {
      if (!hasWarnedAboutMissingModule) {
        console.warn(
          '⚠️ KotlinUsbModule: Native module not available.\n' +
          '   USB functionality requires rebuilding the app with native code.\n' +
          '   Run: npx expo prebuild && npx expo run:android'
        );
        hasWarnedAboutMissingModule = true;
      }
      return false;
    },

    async disconnect(): Promise<boolean> {
      return false;
    },

    async sendData(data: string): Promise<void> {
      // Silently fail in fallback mode
    },

    async listDevices(): Promise<Array<{
      vendorId: number;
      productId: number;
      deviceName: string;
      deviceClass: number;
      deviceSubclass: number;
      hasPermission: boolean;
    }>> {
      return [];
    },

    async requestPermission(vendorId: number, productId: number): Promise<boolean> {
      return false;
    },

    addListener(eventName: string, listener: (event: any) => void): EventSubscription {
      // Return a no-op subscription
      return { remove: () => {} } as EventSubscription;
    },

    removeListener(eventName: string, listener: (event: any) => void): void {
      // No-op in fallback mode
    },
  } as KotlinUsbModule;

  return fallback;
};

// Try to load the native module, fallback to stub if not available
let moduleInstance: KotlinUsbModule;
try {
  moduleInstance = requireNativeModule<KotlinUsbModule>('kotlinusb');
} catch (error) {
  // Only log the initial error, subsequent calls will be silent
  if (!hasWarnedAboutMissingModule) {
    console.warn('KotlinUsbModule: Native module not found. Using fallback implementation.');
    hasWarnedAboutMissingModule = true;
  }
  moduleInstance = createFallbackModule();
}

export default moduleInstance;
