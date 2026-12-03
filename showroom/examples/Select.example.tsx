// Written by hand: the showroom shows this file as it is, and renders it.
import { useState } from 'react';
import { Select } from '../../components/ui';

export default function Example() {
  const [value, setValue] = useState<string | undefined>();
  return (
    <Select
      placeholder="Pick a country"
      value={value}
      onValueChange={setValue}
      options={[
        { value: 'fr', label: 'France' },
        { value: 'jp', label: 'Japan' },
        { value: 'br', label: 'Brazil' },
      ]}
    />
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = {
  placeholder: 'Pick a country',
  options: [
    { value: 'fr', label: 'France' },
    { value: 'jp', label: 'Japan' },
  ],
};
