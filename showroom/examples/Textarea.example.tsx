// Written by hand: the showroom shows this file as it is, and renders it.
import { Textarea } from '../../components/ui';

export default function Example() {
  return <Textarea placeholder="Tell us more" rows={4} />;
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { placeholder: 'Tell us more', rows: 4 };
