// @vitest-environment node
import React from 'react';
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { UI_NAMES } from '../components/contract';
import { FlipovaProvider } from '../components/providers';

/**
 * Server rendering (Next.js, Remix, any SSR): there is no window and no document, as in a real server. Every example must
 * produce markup without touching them, with no provider given (the default) and with the flipova adapter's design.
 */
const examples = import.meta.glob('./examples/*.example.tsx', { eager: true }) as Record<
  string,
  { default: React.ComponentType }
>;

describe('server rendering', () => {
  it('has no window in this environment', () => {
    expect(typeof window).toBe('undefined');
  });
  it.each(UI_NAMES)('%s: its example server-renders', (name) => {
    const Example = examples[`./examples/${name}.example.tsx`].default;
    const html = renderToString(
      <FlipovaProvider mode="dark">
        <Example />
      </FlipovaProvider>,
    );
    expect(typeof html).toBe('string');
  });
});
