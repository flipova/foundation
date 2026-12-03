// Written by hand: the showroom shows this file as it is, and renders it.
import { useState } from 'react';
import { Input, VStack } from '../../components/ui';

export default function Example() {
  const [value, setValue] = useState('');
  return (
    <VStack space="2">
      <Input placeholder="Your name" value={value} onChangeText={setValue} />
      <Input placeholder="Password" secureTextEntry />
      <Input placeholder="Invalid" invalid />
      <Input placeholder="Disabled" disabled />
    </VStack>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { placeholder: 'Your name' };
