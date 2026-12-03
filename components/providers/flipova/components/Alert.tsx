import React from 'react';
import { Text, View } from 'react-native';
import { alertRecipe, feedbackMark, type AlertProps } from '../../../contract';
import { useResolvedTheme } from '../../provider';

export function Alert(p: AlertProps) {
  const t = useResolvedTheme();
  const r = alertRecipe(p, t);
  return (
    <View accessibilityRole="alert" style={r.container as never} testID={p.testID}>
      <View style={r.icon as never}>
        <Text style={r.glyph as never}>{feedbackMark(p.variant ?? 'info')}</Text>
      </View>
      <View style={r.content as never}>
        {p.title ? <Text style={r.title as never}>{p.title}</Text> : null}
        {typeof p.children === 'string' ? <Text style={r.body as never}>{p.children}</Text> : p.children}
      </View>
    </View>
  );
}
