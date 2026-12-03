// Written by hand: the showroom shows this file as it is, and renders it.
import { Table } from '../../components/ui';

export default function Example() {
  return (
    <Table
      caption="Team"
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'role', label: 'Role' },
        { key: 'seats', label: 'Seats', align: 'right' },
      ]}
      rows={[
        { name: 'Ada', role: 'Engineer', seats: 3 },
        { name: 'Grace', role: 'Admiral', seats: 12 },
      ]}
    />
  );
}
