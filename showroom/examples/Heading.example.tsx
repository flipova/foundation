// Written by hand: the showroom shows this file as it is, and renders it.
import { Heading, VStack } from '../../components/ui';

export default function Example() {
  return (
    <VStack space="2">
      <Heading level={1}>Heading 1</Heading>
      <Heading level={3}>Heading 3</Heading>
      <Heading level={5}>Heading 5</Heading>
    </VStack>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { level: 2, children: 'A heading' };
