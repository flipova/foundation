// Written by hand: the showroom shows this file as it is, and renders it.
import { RefreshControl } from '../../components/ui';

export default function Example() {
  return <RefreshControl refreshing={false} onRefresh={() => undefined} />;
}
