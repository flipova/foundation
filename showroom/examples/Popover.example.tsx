// Written by hand: the showroom shows this file as it is, and renders it.
import { Popover, Button, Text } from '../../components/ui';

export default function Example() {
  return (
    <Popover trigger={<Button variant="outline">Details</Button>}>
      <Text>A popover opens from its trigger.</Text>
    </Popover>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { trigger: 'Details', children: 'A popover opens from its trigger.' };
