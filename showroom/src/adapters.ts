import type { ProviderName } from '../../components/contract';
import type { ProviderAdapter } from '../../components/providers';

/** The adapters are loaded on demand: each one pulls its whole library. */
export const adapters: Record<ProviderName, () => Promise<ProviderAdapter>> = {
  flipova: () => import('../../components/providers/flipova').then((m) => m.flipova),
  gluestack: () => import('../../components/providers/gluestack').then((m) => m.gluestack),
  reusables: () => import('../../components/providers/reusables').then((m) => m.reusables),
  paper: () => import('../../components/providers/paper').then((m) => m.paper),
  tamagui: () => import('../../components/providers/tamagui').then((m) => m.tamagui),
};
