// Written by hand: the showroom shows this file as it is, and renders it.
import { Menu } from '../../components/ui';

export default function Example() {
  return (
    <Menu
      label="Actions"
      items={[
        { key: 'edit', label: 'Edit' },
        { key: 'duplicate', label: 'Duplicate' },
        { key: 'archive', label: 'Archive', disabled: true },
        { key: 'delete', label: 'Delete', destructive: true },
      ]}
    />
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = {
  label: 'Actions',
  items: [
    { key: 'edit', label: 'Edit' },
    { key: 'delete', label: 'Delete', destructive: true },
  ],
};
