// Written by hand: the showroom shows this file as it is, and renders it.
import { useState } from 'react';
import { Checkbox, VStack } from '../../components/ui';

export default function Example() {
  const [checked, setChecked] = useState(true);
  return (
    <VStack space="2">
      <Checkbox label="Receive the newsletter" checked={checked} onCheckedChange={setChecked} />
      <Checkbox label="Disabled" disabled />
    </VStack>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { label: 'Receive the newsletter', checked: true };
