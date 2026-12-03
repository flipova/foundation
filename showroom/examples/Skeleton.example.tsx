// Written by hand: the showroom shows this file as it is, and renders it.
import { Skeleton, VStack } from '../../components/ui';

export default function Example() {
  return (
    <VStack space="2">
      <Skeleton circle height={48} width={48} />
      <Skeleton height={14} width="80%" />
      <Skeleton height={14} width="60%" />
    </VStack>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { height: 14, width: '80%' };
