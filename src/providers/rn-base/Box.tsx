import React from 'react';
import { View } from 'react-native';
import type { BoxProps } from '../../contract';

export function Box({ children, testID, style }: BoxProps) {
  return (
    <View testID={testID} style={style}>
      {children}
    </View>
  );
}
