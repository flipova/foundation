import React from 'react';
import { View } from 'react-native';
import { gridRecipe, type GridProps } from '../../../contract';
import { useResolvedTheme } from '../../provider';
import { useWindowWidth } from '../../responsive';

function Cells({ p, width }: { p: GridProps; width?: number }) {
  const r = gridRecipe(p, useResolvedTheme(), width);
  const cells = React.Children.toArray(p.children);
  const rows: React.ReactNode[][] = [];
  for (let i = 0; i < cells.length; i += r.columns) rows.push(cells.slice(i, i + r.columns));
  return (
    <View testID={p.testID} style={[r.rows as never, p.style]}>
      {rows.map((row, i) => (
        <View key={i} style={r.row as never}>
          {Array.from({ length: r.columns }, (_, j) => (
            <View key={j} style={r.cell as never}>
              {row[j] ?? null}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

/** Only a grid whose columns change with the window listens to it. */
function ResponsiveCells({ p }: { p: GridProps }) {
  return <Cells p={p} width={useWindowWidth()} />;
}

export function Grid(p: GridProps) {
  return typeof p.columns === 'object' ? <ResponsiveCells p={p} /> : <Cells p={p} />;
}
