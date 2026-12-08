import React from 'react';
import { View } from 'react-native';
import { centerRecipe, type CenterProps } from '../../../contract';

export function Center({ children, testID, style }: CenterProps) {
  return (
    <View testID={testID} style={[centerRecipe() as never, style]}>
      {children}
    </View>
  );
}
