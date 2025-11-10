import { requireNativeView } from 'expo';
import * as React from 'react';

import { KotlinUsbViewProps } from './KotlinUsb.types';

const NativeView: React.ComponentType<KotlinUsbViewProps> =
  requireNativeView('KotlinUsb');

export default function KotlinUsbView(props: KotlinUsbViewProps) {
  return <NativeView {...props} />;
}
