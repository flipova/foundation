// Written by hand: the showroom shows this file as it is, and renders it.
import { Image } from '../../components/ui';

const photo =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="140"><rect width="240" height="140" fill="#6366f1"/><circle cx="170" cy="50" r="26" fill="#fde68a"/><path d="M0 140 L80 60 L140 120 L190 80 L240 140Z" fill="#312e81"/></svg>',
  );

export default function Example() {
  return <Image source={photo} alt="A mountain landscape" width={240} height={140} radius="md" />;
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = {
  source:
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="140"><rect width="240" height="140" fill="#6366f1"/></svg>',
    ),
  width: 240,
  height: 140,
  radius: 'md',
};
