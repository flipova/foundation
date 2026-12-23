import React from 'react';
import { Text as RNText } from 'react-native';
import { textRecipe, type TextProps } from '../../../contract';
import { useResolvedTheme } from '../../provider';
import { a11yNative } from '../../rn-base/native';

export function Text(p: TextProps) {
  const t = useResolvedTheme();
  return (
    <RNText
      style={[textRecipe(p, t) as never, p.style]}
      numberOfLines={p.numberOfLines ?? (p.isTruncated ? 1 : undefined)}
      selectable={p.selectable}
      onPress={p.onPress}
      onLongPress={p.onLongPress}
      {...a11yNative(p)}
      testID={p.testID}
    >
      {p.children}
    </RNText>
  );
}
