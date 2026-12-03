// Written by hand: the showroom shows this file as it is, and renders it.
import { FormControl, Input } from '../../components/ui';

export default function Example() {
  return (
    <FormControl label="Email" helper="We never share it." required>
      <Input placeholder="you@example.com" />
    </FormControl>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { label: 'Email', helper: 'We never share it.', children: 'Field goes here' };
