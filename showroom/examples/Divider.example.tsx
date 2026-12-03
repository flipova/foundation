// Written by hand: the showroom shows this file as it is, and renders it.
import { Divider, Text, VStack } from '../../components/ui';

export default function Example() {
  return (
    <VStack space="2">
      <Text>Above</Text>
      <Divider />
      <Text>Below</Text>
    </VStack>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { orientation: 'horizontal' };
