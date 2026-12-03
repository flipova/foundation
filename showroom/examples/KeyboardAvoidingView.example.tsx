// Written by hand: the showroom shows this file as it is, and renders it.
import { KeyboardAvoidingView, Input } from '../../src/ui';

export default function Example() {
  return (
    <KeyboardAvoidingView>
      <Input placeholder="The view moves above the keyboard on a phone" />
    </KeyboardAvoidingView>
  );
}
