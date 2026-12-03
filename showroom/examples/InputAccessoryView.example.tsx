// Written by hand: the showroom shows this file as it is, and renders it.
import { InputAccessoryView, Text } from '../../components/ui';

export default function Example() {
  return (
    <InputAccessoryView nativeID="showroom-accessory">
      <Text>A bar above the keyboard (iOS only: nothing shows on the web).</Text>
    </InputAccessoryView>
  );
}
