// Written by hand: the showroom shows this file as it is, and renders it.
import { Progress, VStack } from '../../components/ui';

export default function Example() {
  return (
    <VStack space="2">
      <Progress value={25} size="sm" />
      <Progress value={60} />
      <Progress value={90} size="lg" />
    </VStack>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { value: 60, size: 'md' };
