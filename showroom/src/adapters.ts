import type { ProviderName } from '../../src/contract';
import type { ProviderAdapter } from '../../src/providers';

/** The adapters are loaded on demand: each one pulls its whole library. */
export const adapters: Record<ProviderName, () => Promise<ProviderAdapter>> = {
  flipova: () => import('../../src/providers/flipova').then((m) => m.flipova),
  gluestack: () => import('../../src/providers/gluestack').then((m) => m.gluestack),
  reusables: () => import('../../src/providers/reusables').then((m) => m.reusables),
  paper: () => import('../../src/providers/paper').then((m) => m.paper),
  tamagui: () => import('../../src/providers/tamagui').then((m) => m.tamagui),
};
