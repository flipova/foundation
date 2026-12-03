// Written by hand: the showroom shows this file as it is, and renders it.
import { VirtualizedList, Text } from '../../components/ui';

const data = Array.from({ length: 200 }, (_, i) => `Row ${i + 1}`);

export default function Example() {
  return (
    <VirtualizedList
      data={data}
      keyExtractor={(item) => String(item)}
      renderItem={(item) => <Text>{String(item)}</Text>}
    />
  );
}
