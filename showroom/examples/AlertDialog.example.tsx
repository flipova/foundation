// Written by hand: the showroom shows this file as it is, and renders it.
import { useState } from 'react';
import { AlertDialog, Button } from '../../components/ui';

export default function Example() {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Button variant="destructive" onPress={() => setVisible(true)}>
        Delete the project
      </Button>
      <AlertDialog
        visible={visible}
        title="Delete the project?"
        description="This cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={() => setVisible(false)}
        onCancel={() => setVisible(false)}
      />
    </>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { title: 'Delete the project?', description: 'This cannot be undone.', visible: false };
