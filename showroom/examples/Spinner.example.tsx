// Written by hand: the showroom shows this file as it is, and renders it.
import { Spinner, HStack } from '../../components/ui';

export default function Example() {
  return (
    <HStack space="4">
      <Spinner size="sm" />
      <Spinner />
      <Spinner size="lg" />
    </HStack>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { size: 'md' };
