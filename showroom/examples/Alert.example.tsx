// Written by hand: the showroom shows this file as it is, and renders it.
import { Alert, VStack } from '../../components/ui';

export default function Example() {
  return (
    <VStack space="2">
      <Alert variant="info" title="New version">
        Reload to get the latest changes.
      </Alert>
      <Alert variant="success" title="Saved">
        Your changes are live.
      </Alert>
      <Alert variant="warning" title="Storage almost full">
        You have used 92% of your space.
      </Alert>
      <Alert variant="error" title="Payment failed">
        Check your card details and try again.
      </Alert>
    </VStack>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { title: 'Heads up', children: 'Something needs your attention.' };
