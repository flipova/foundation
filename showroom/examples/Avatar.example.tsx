// Written by hand: the showroom shows this file as it is, and renders it.
import { Avatar, HStack } from '../../components/ui';

export default function Example() {
  return (
    <HStack space="4">
      <Avatar name="Ada Lovelace" size="sm" />
      <Avatar name="Grace Hopper" size="md" />
      <Avatar name="Alan Turing" size="lg" />
    </HStack>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { name: 'Ada Lovelace', size: 'lg' };
