// Written by hand: the showroom shows this file as it is, and renders it.
import { Link } from '../../components/ui';

export default function Example() {
  return <Link href="https://github.com/flipova/foundation">foundation on GitHub</Link>;
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { href: 'https://github.com/flipova/foundation', children: 'foundation on GitHub' };
