// Written by hand: the showroom shows this file as it is, and renders it.
import { Accordion } from '../../components/ui';

export default function Example() {
  return (
    <Accordion
      defaultValue={['shipping']}
      items={[
        { key: 'shipping', title: 'Shipping', content: 'Orders leave within two working days.' },
        { key: 'returns', title: 'Returns', content: 'Free returns for thirty days.' },
        { key: 'warranty', title: 'Warranty', content: 'Two years, parts and labour.', disabled: true },
      ]}
    />
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = {
  items: [
    { key: 'a', title: 'First', content: 'The first panel.' },
    { key: 'b', title: 'Second', content: 'The second panel.' },
  ],
};
