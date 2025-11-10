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
  addListener(eventName: string, listener: (event: any) => void): EventSubscription;
  removeListener(eventName: string, listener: (event: any) => void): void;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<KotlinUsbModule>('kotlinusb');
