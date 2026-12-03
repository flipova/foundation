// Written by hand: the showroom shows this file as it is, and renders it.
import { Alert } from '../../components/ui';

export default function Example() {
  return (
    <Alert variant="success" title="Saved">
      Your changes are live.
    </Alert>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { title: 'Heads up', children: 'Something needs your attention.' };
