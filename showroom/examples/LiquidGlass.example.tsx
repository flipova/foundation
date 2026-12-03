// Written by hand: the showroom shows this file as it is, and renders it.
import { LiquidGlass, Text } from '../../components/ui';

export default function Example() {
  return (
    <LiquidGlass>
      <Text>A translucent surface</Text>
    </LiquidGlass>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { children: 'A translucent surface' };
