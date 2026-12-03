// Written by hand: the showroom shows this file as it is, and renders it.
import { Icon, HStack } from '../../components/ui';

export default function Example() {
  return (
    <HStack space="4">
      <Icon name="check" color="success" />
      <Icon name="warning" color="warning" size="xl" />
      <Icon name="info" color="info" />
    </HStack>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { name: 'info', color: 'info', size: 'xl' };
