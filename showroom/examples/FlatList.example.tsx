// Written by hand: the showroom shows this file as it is, and renders it.
import { FlatList, Text } from '../../components/ui';

const rows = ['Alpha', 'Beta', 'Gamma', 'Delta'];

export default function Example() {
  return (
    <FlatList
      data={rows}
      keyExtractor={(item) => String(item)}
      renderItem={(item) => <Text>{String(item)}</Text>}
      empty={<Text>Nothing here.</Text>}
    />
  );
}
