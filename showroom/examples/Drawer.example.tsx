// Written by hand: the showroom shows this file as it is, and renders it.
import { useState } from 'react';
import { Drawer, Button, Text } from '../../components/ui';

export default function Example() {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Button onPress={() => setVisible(true)}>Open the drawer</Button>
      <Drawer visible={visible} side="left" onClose={() => setVisible(false)}>
        <Text>Navigation goes here.</Text>
      </Drawer>
    </>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { side: 'left', visible: false, children: 'Navigation goes here.' };
