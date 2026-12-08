import { describe, expect, it } from 'vitest';
import { toImageSource } from './image-source';

describe('toImageSource', () => {
  it('passes a bundled asset through', () => {
    expect(toImageSource(42)).toBe(42);
  });
  it('passes the asset object of Metro on the web through', () => {
    const asset = { uri: '/assets/logo.png', width: 500, height: 500 };
    expect(toImageSource(asset)).toBe(asset);
  });
  it('wraps an address', () => {
    expect(toImageSource('https://flipova.fr/logo.png')).toEqual({ uri: 'https://flipova.fr/logo.png' });
  });
});
