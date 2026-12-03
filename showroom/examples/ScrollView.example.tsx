// Written by hand: the showroom shows this file as it is, and renders it.
import { ScrollView, Text } from '../../components/ui';

export default function Example() {
  return (
    <ScrollView>
      {Array.from({ length: 12 }, (_, i) => (
        <Text key={i}>Line {i + 1}</Text>
      ))}
    </ScrollView>
  );
}
