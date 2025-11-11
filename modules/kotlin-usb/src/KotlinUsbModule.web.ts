import { registerWebModule, NativeModule } from 'expo';

import { KotlinUsbModuleEvents } from './KotlinUsb.types';

class KotlinUsbModule extends NativeModule<KotlinUsbModuleEvents> {
  async connect(): Promise<boolean> {
    console.warn('KotlinUsbModule.connect() is not available on web');
    return false;
  }

  async disconnect(): Promise<boolean> {
    console.warn('KotlinUsbModule.disconnect() is not available on web');
    return false;
  }

  async sendData(data: string): Promise<void> {
    console.warn('KotlinUsbModule.sendData() is not available on web');
  }

  async listDevices(): Promise<Array<{
    vendorId: number;
    productId: number;
    deviceName: string;
    deviceClass: number;
    deviceSubclass: number;
    hasPermission: boolean;
  }>> {
    console.warn('KotlinUsbModule.listDevices() is not available on web');
    return [];
  }

  async requestPermission(vendorId: number, productId: number): Promise<boolean> {
    console.warn('KotlinUsbModule.requestPermission() is not available on web');
    return false;
  }
}

export default registerWebModule(KotlinUsbModule, 'kotlinusb');
