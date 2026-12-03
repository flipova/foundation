// Written by hand: the showroom shows this file as it is, and renders it.
import { Card, Heading, Text } from '../../components/ui';

export default function Example() {
  return (
    <Card>
      <Heading level={3}>Plan</Heading>
      <Text>Everything you need to get started.</Text>
    </Card>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { children: 'Everything you need to get started.' };
