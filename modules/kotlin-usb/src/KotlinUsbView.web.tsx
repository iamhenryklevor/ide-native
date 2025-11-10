import * as React from 'react';

import { KotlinUsbViewProps } from './KotlinUsb.types';

export default function KotlinUsbView(props: KotlinUsbViewProps) {
  return (
    <div>
      <iframe
        style={{ flex: 1 }}
        src={props.url}
        onLoad={() => props.onLoad({ nativeEvent: { url: props.url } })}
      />
    </div>
  );
}
