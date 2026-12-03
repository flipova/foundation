// Written by hand: the showroom shows this file as it is, and renders it.
import { Tabs, Text } from '../../components/ui';

export default function Example() {
  return (
    <Tabs
      tabs={[
        { key: 'overview', label: 'Overview', content: <Text>The big picture.</Text> },
        { key: 'activity', label: 'Activity', content: <Text>What happened lately.</Text> },
        { key: 'settings', label: 'Settings', content: <Text>Tune it.</Text>, disabled: true },
      ]}
    />
  );
}
