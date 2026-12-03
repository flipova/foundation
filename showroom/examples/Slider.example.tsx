// Written by hand: the showroom shows this file as it is, and renders it.
import { useState } from 'react';
import { Slider } from '../../components/ui';

export default function Example() {
  const [value, setValue] = useState(40);
  return <Slider value={value} onValueChange={setValue} min={0} max={100} step={5} />;
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { value: 40, min: 0, max: 100, step: 5 };
