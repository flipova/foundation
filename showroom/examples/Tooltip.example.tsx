// Written by hand: the showroom shows this file as it is, and renders it.
import { Tooltip, Button } from '../../components/ui';

export default function Example() {
  return (
    <Tooltip content="Saves to the cloud">
      <Button variant="outline">Save</Button>
    </Tooltip>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { content: 'Saves to the cloud', children: 'Hover or focus me' };
