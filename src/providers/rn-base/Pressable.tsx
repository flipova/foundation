import React from 'react';
import { Pressable as RNPressable } from 'react-native';
import type { PressableProps } from '../../contract';
import { a11yNative } from './native';

export function Pressable(p: PressableProps) {
  return (
    <RNPressable
      testID={p.testID}
      accessibilityRole="button"
      {...a11yNative(p)}
      accessibilityLabel={p.accessibilityLabel}
      onLongPress={p.onLongPress}
      delayLongPress={p.delayLongPress}
      hitSlop={p.hitSlop}
      disabled={p.disabled}
      aria-disabled={p.disabled || undefined}
      onPress={p.onPress}
      style={({ pressed }) => [{ opacity: p.disabled ? 0.4 : pressed ? 0.7 : 1 }, p.style]}
    >
      {p.children}
    </RNPressable>
  );
}
