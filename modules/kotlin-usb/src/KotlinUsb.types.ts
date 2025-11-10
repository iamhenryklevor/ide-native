import type { StyleProp, ViewStyle } from 'react-native';

export type OnLoadEventPayload = {
  url: string;
};

export type KotlinUsbModuleEvents = {
  onDataReceived: (params: DataReceivedEventPayload) => void;
};

export type DataReceivedEventPayload = {
  data: string;
};

export type KotlinUsbViewProps = {
  url: string;
  onLoad: (event: { nativeEvent: OnLoadEventPayload }) => void;
  style?: StyleProp<ViewStyle>;
};
