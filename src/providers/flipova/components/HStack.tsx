import React from 'react';
import { View } from 'react-native';
import { hstackDirection, stackRecipe, type HStackProps } from '../../../contract';
import { useResolvedTheme } from '../../provider';
import { useWindowWidth } from '../../responsive';

function Row({ p, direction }: { p: HStackProps; direction: 'row' | 'column' }) {
  const t = useResolvedTheme();
  return (
    <View testID={p.testID} style={[stackRecipe(direction, p, t) as never, p.style]}>
      {p.children}
    </View>
  );
}

/** Only a row that collapses listens to the window: the others do not re-render when it resizes. */
function CollapsingRow({ p }: { p: HStackProps }) {
  return <Row p={p} direction={hstackDirection(p, useResolvedTheme(), useWindowWidth())} />;
}

export function HStack(p: HStackProps) {
  return p.collapseBelow ? <CollapsingRow p={p} /> : <Row p={p} direction="row" />;
}
