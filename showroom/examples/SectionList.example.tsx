// Written by hand: the showroom shows this file as it is, and renders it.
import { SectionList, Text, Heading } from '../../components/ui';

export default function Example() {
  return (
    <SectionList
      sections={[
        { title: 'Fruit', data: ['Apple', 'Pear'] },
        { title: 'Vegetables', data: ['Carrot', 'Leek'] },
      ]}
      keyExtractor={(item) => String(item)}
      renderItem={(item) => <Text>{String(item)}</Text>}
    />
  );
}
