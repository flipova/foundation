// Written by hand: the showroom shows this file as it is, and renders it.
import { useState } from 'react';
import { Pressable, Text } from '../../components/ui';

export default function Example() {
  const [count, setCount] = useState(0);
  return (
    <Pressable onPress={() => setCount(count + 1)}>
      <Text>Pressed {count} times</Text>
    </Pressable>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { children: 'Press me' };
