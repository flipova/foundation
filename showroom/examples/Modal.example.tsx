// Written by hand: the showroom shows this file as it is, and renders it.
import { useState } from 'react';
import { Modal, Button, Text } from '../../components/ui';

export default function Example() {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Button onPress={() => setVisible(true)}>Open the modal</Button>
      <Modal visible={visible} title="Invite a teammate" onClose={() => setVisible(false)}>
        <Text>They will receive an email.</Text>
        <Button onPress={() => setVisible(false)}>Send the invitation</Button>
      </Modal>
    </>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { title: 'Invite a teammate', visible: false, children: 'They will receive an email.' };
