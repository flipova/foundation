// Written by hand: the showroom shows this file as it is, and renders it.
import { useState } from 'react';
import { DateTimePicker } from '../../components/ui';

export default function Example() {
  const [date, setDate] = useState('2026-12-24');
  return <DateTimePicker value={date} onChange={setDate} placeholder="Pick a date" />;
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { placeholder: 'Pick a date' };
