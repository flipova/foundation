// Written by hand: the showroom shows this file as it is, and renders it.
import { useState } from 'react';
import { BottomSheet, Button, Text } from '../../components/ui';

export default function Example() {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Button onPress={() => setVisible(true)}>Open the sheet</Button>
      <BottomSheet visible={visible} title="Filters" onClose={() => setVisible(false)}>
        <Text>Pick what to show.</Text>
        <Button variant="secondary" onPress={() => setVisible(false)}>
          Done
        </Button>
      </BottomSheet>
    </>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { title: 'Filters', visible: false, children: 'Pick what to show.' };
