import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { UI_NAMES } from '../components/contract';
import { FlipovaProvider } from '../components/providers';
import { flipova } from '../components/providers/flipova';
import catalog from './src/generated/catalog.json';
import { initialValues, jsx } from './src/playground';
import type { ComponentInfo } from './src/catalog';

/**
 * The showroom is generated from the contract and its examples are real code: this keeps the two honest. A component
 * added to the contract needs an entry in the catalogue (`npm run showroom:gen`) and an example in
 * showroom/examples/, and every example has to render.
 */
const examples = import.meta.glob('./examples/*.example.tsx', { eager: true }) as Record<
  string,
  { default: React.ComponentType }
>;

describe('showroom', () => {
  it('lists every component of the contract, once', () => {
    const names = catalog.components.map((c) => c.name).sort();
    expect(names).toEqual([...UI_NAMES].sort());
  });

  it('has an example file for every component and none for a component that is gone', () => {
    const files = Object.keys(examples).map((f) => f.replace(/^.*\/(.*)\.example\.tsx$/, '$1'));
    expect(files.sort()).toEqual([...UI_NAMES].sort());
  });

  it('describes the props of each component, with the options of its unions', () => {
    const button = catalog.components.find((c) => c.name === 'Button')!;
    const variant = button.props.find((p) => p.name === 'variant')!;
    expect(variant.kind).toBe('enum');
    expect(variant.options).toContain('destructive');
    expect(button.props.find((p) => p.name === 'onPress')!.kind).toBe('function');
  });

  it.each(UI_NAMES)('%s: its example renders with the flipova provider', (name) => {
    const Example = examples[`./examples/${name}.example.tsx`].default;
    const { container } = render(
      <FlipovaProvider adapter={flipova}>
        <Example />
      </FlipovaProvider>,
    );
    expect(container).toBeTruthy();
  });

  it('starts the playground from the example, then from a sample of each required prop', () => {
    const info = catalog.components.find((c) => c.name === 'Button') as unknown as ComponentInfo;
    const v = initialValues(info, { variant: 'outline', onPress: () => undefined });
    expect(v.variant).toBe('outline');
    expect(v).not.toHaveProperty('onPress');
  });

  it('writes the JSX of the current props, leaving out what cannot be pasted', () => {
    expect(jsx('Button', { children: 'Save', variant: 'outline', disabled: true, onPress: () => undefined })).toBe(
      '<Button variant="outline" disabled>Save</Button>',
    );
    expect(jsx('Box', {})).toBe('<Box />');
  });
});
