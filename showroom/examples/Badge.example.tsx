// Written by hand: the showroom shows this file as it is, and renders it.
import { Badge, HStack } from '../../components/ui';

export default function Example() {
  return (
    <HStack space="2">
      <Badge>New</Badge>
      <Badge variant="secondary">Draft</Badge>
      <Badge variant="destructive">Late</Badge>
      <Badge variant="outline">v3.1</Badge>
    </HStack>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { children: 'New' };
