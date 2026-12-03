// Written by hand: the showroom shows this file as it is, and renders it.
import { useState } from 'react';
import { Calendar } from '../../components/ui';

export default function Example() {
  const [date, setDate] = useState('2026-12-24');
  return <Calendar month="2026-12" value={date} onChange={setDate} weekStartsOn={1} />;
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { month: '2026-12', value: '2026-12-24' };
