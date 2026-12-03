// Written by hand: the showroom shows this file as it is, and renders it.
import { Button, HStack } from '../../components/ui';

export default function Example() {
  return (
    <HStack space="2">
      <Button>Save</Button>
      <Button variant="outline">Cancel</Button>
      <Button variant="destructive">Delete</Button>
      <Button variant="ghost" size="sm">
        Skip
      </Button>
      <Button loading>Sending</Button>
    </HStack>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { children: 'Save' };
