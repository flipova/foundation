// Written by hand: the showroom shows this file as it is, and renders it.
import { useState } from 'react';
import { RadioGroup } from '../../components/ui';

export default function Example() {
  const [value, setValue] = useState('monthly');
  return (
    <RadioGroup
      value={value}
      onValueChange={setValue}
      options={[
        { value: 'monthly', label: 'Monthly' },
        { value: 'yearly', label: 'Yearly' },
        { value: 'lifetime', label: 'Lifetime', disabled: true },
      ]}
    />
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = {
  options: [
    { value: 'a', label: 'Option A' },
    { value: 'b', label: 'Option B' },
  ],
  value: 'a',
};
