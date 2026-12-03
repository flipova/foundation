// Written by hand: the showroom shows this file as it is, and renders it.
import { Toast, VStack } from '../../components/ui';

export default function Example() {
  return (
    <VStack space="2">
      <Toast title="Alex started following you" description="Just now" />
      <Toast title="Saved" description="Your changes are live." variant="success" />
      <Toast title="Offline" description="We will retry when you are back." variant="warning" />
      <Toast title="Upload failed" description="The file is larger than 10 MB." variant="error" />
    </VStack>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { title: 'Saved', description: 'Your changes are live.', variant: 'success' };
