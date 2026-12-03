// Written by hand: the showroom shows this file as it is, and renders it.
import { ImageBackground, Text } from '../../components/ui';

const bg =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="140"><rect width="320" height="140" fill="#0f766e"/></svg>',
  );

export default function Example() {
  return (
    <ImageBackground source={bg}>
      <Text bold>Text over an image</Text>
    </ImageBackground>
  );
}
