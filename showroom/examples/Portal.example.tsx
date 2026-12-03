// Written by hand: the showroom shows this file as it is, and renders it.
import { Portal, Text } from '../../components/ui';

export default function Example() {
  return (
    <Portal>
      <Text>Rendered in a portal, above the rest of the tree.</Text>
    </Portal>
  );
}
