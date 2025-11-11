// Reexport the native module. On web, it will be resolved to KotlinUsbModule.web.ts
// and on native platforms to KotlinUsbModule.ts
import KotlinUsbModule from './src/KotlinUsbModule';
// Note: KotlinUsbView is not exported as this module doesn't require a view component
// export { default as KotlinUsbView } from './src/KotlinUsbView';
export * from './src/KotlinUsb.types';

// Export the module - it already has addListener and removeListener from NativeModule
export default KotlinUsbModule;

// Re-export methods for convenience when using namespace imports
export const connect = () => KotlinUsbModule.connect();
export const disconnect = () => KotlinUsbModule.disconnect();
export const sendData = (data: string) => KotlinUsbModule.sendData(data);
export const listDevices = () => KotlinUsbModule.listDevices();
export const requestPermission = (vendorId: number, productId: number) => 
  KotlinUsbModule.requestPermission(vendorId, productId);
export const addListener = (
  eventName: string,
  listener: (event: any) => void
) => KotlinUsbModule.addListener(eventName, listener);
export const removeListener = (
  eventName: string,
  listener: (event: any) => void
) => KotlinUsbModule.removeListener(eventName, listener);

