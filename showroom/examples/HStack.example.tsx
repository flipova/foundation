// Written by hand: the showroom shows this file as it is, and renders it.
import { HStack, Badge } from '../../components/ui';

export default function Example() {
  return (
    <HStack space="2">
      <Badge>One</Badge>
      <Badge variant="secondary">Two</Badge>
      <Badge variant="outline">Three</Badge>
    </HStack>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { space: '4', children: 'Items in a row' };
