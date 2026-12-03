// Written by hand: the showroom shows this file as it is, and renders it.
import { Text, VStack } from '../../components/ui';

export default function Example() {
  return (
    <VStack space="1">
      <Text size="xl">Extra large</Text>
      <Text bold>Bold</Text>
      <Text underline>Underlined</Text>
      <Text strikeThrough>Struck through</Text>
      <Text size="sm">Small</Text>
    </VStack>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { size: 'md', children: 'The quick brown fox' };
