// Written by hand: the showroom shows this file as it is, and renders it.
import { useState } from 'react';
import { ActionSheet, Button } from '../../components/ui';

export default function Example() {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Button onPress={() => setVisible(true)}>Open the sheet</Button>
      <ActionSheet
        visible={visible}
        onClose={() => setVisible(false)}
        title="Photo"
        actions={[
          { key: 'camera', label: 'Take a photo', onPress: () => setVisible(false) },
          { key: 'library', label: 'Choose from the library', onPress: () => setVisible(false) },
          { key: 'delete', label: 'Delete', destructive: true, onPress: () => setVisible(false) },
        ]}
      />
    </>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = {
  title: 'Photo',
  visible: false,
  actions: [
    { key: 'camera', label: 'Take a photo' },
    { key: 'delete', label: 'Delete', destructive: true },
  ],
};
