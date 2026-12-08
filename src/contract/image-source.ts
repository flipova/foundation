import type { ImageSource } from './types';

/** What React Native's <Image source> takes for an `ImageSource`: `{ uri }` for an address, the asset itself otherwise. */
export function toImageSource(source: ImageSource): number | { uri: string; width?: number; height?: number } {
  return typeof source === 'string' ? { uri: source } : source;
}
