// Written by hand: the showroom shows this file as it is, and renders it.
import { useState } from 'react';
import { Switch, VStack } from '../../components/ui';

export default function Example() {
  const [on, setOn] = useState(true);
  return (
    <VStack space="2">
      <Switch value={on} onValueChange={setOn} />
      <Switch size="lg" value={!on} onValueChange={(v) => setOn(!v)} />
      <Switch disabled />
    </VStack>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { value: true, size: 'md' };
