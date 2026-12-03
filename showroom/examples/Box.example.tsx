// Written by hand: the showroom shows this file as it is, and renders it.
import { Box, Text } from '../../components/ui';

export default function Example() {
  return (
    <Box>
      <Text>A box groups its children.</Text>
    </Box>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { children: 'A box groups its children.' };
