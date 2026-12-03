// Written by hand: the showroom shows this file as it is, and renders it.
import { useState } from 'react';
import { ImageViewer, Button } from '../../components/ui';

const photo =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300"><rect width="480" height="300" fill="#be185d"/><circle cx="240" cy="150" r="70" fill="#fbcfe8"/></svg>',
  );

export default function Example() {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Button onPress={() => setVisible(true)}>View the picture</Button>
      <ImageViewer source={photo} alt="A pink circle" visible={visible} onClose={() => setVisible(false)} />
    </>
  );
}
