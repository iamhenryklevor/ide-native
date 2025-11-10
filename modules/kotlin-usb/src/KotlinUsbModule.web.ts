import { registerWebModule, NativeModule } from 'expo';

import { ChangeEventPayload } from './KotlinUsb.types';

type KotlinUsbModuleEvents = {
  onChange: (params: ChangeEventPayload) => void;
}

class KotlinUsbModule extends NativeModule<KotlinUsbModuleEvents> {
  PI = Math.PI;
  async setValueAsync(value: string): Promise<void> {
    this.emit('onChange', { value });
  }
  hello() {
    return 'Hello world! 👋';
  }
};

export default registerWebModule(KotlinUsbModule, 'KotlinUsbModule');
