import type { ComponentType } from 'react';
import type { UiName } from '../../components/contract';
import generated from './generated/catalog.json';

export interface PropInfo {
  name: string;
  type: string;
  required: boolean;
  doc: string;
  kind: 'boolean' | 'string' | 'number' | 'enum' | 'node' | 'function' | 'array' | 'other';
  options?: (string | number)[];
}

export interface ComponentInfo {
  name: UiName;
  category: string;
  interface: string;
  doc: string;
  props: PropInfo[];
  implementation: string;
  recipe: string | null;
}

export const components = generated.components as unknown as ComponentInfo[];

const examples = import.meta.glob('../examples/*.example.tsx', { eager: true }) as Record<
  string,
  { default: ComponentType; playground?: Record<string, unknown> }
>;
const sources = import.meta.glob(
  [
    '../examples/*.example.tsx',
    '../../components/providers/flipova/components/*.tsx',
    '../../components/contract/recipes/*.ts',
  ],
  { query: '?raw', import: 'default' },
) as Record<string, () => Promise<string>>;

export const exampleOf = (name: string) => examples[`../examples/${name}.example.tsx`];

/** The text of a source file of the repository, read at build time (so what the page shows is what ships). */
export function sourceOf(file: string): Promise<string> | null {
  const key = file.startsWith('showroom/') ? `../${file.slice('showroom/'.length)}` : `../../${file}`;
  const load = sources[key];
  return load ? load() : null;
}

const ORDER = ['Actions', 'Forms', 'Typography', 'Layout', 'Data display', 'Feedback', 'Overlays', 'Media', 'System'];
/** The families in a fixed reading order; a family the generator adds and this list lacks goes last. */
export const categories = [...new Set(components.map((c) => c.category))].sort(
  (a, b) => ((ORDER.indexOf(a) + 100) % 100) - ((ORDER.indexOf(b) + 100) % 100) || a.localeCompare(b),
);

/** What a reader should copy: the import as the package publishes it, without the showroom's own plumbing. */
export function readable(file: string, text: string): string {
  if (!file.startsWith('showroom/examples/')) return text.trimEnd();
  return text
    .replace(/^\/\/ Written by hand[^\n]*\n/, '')
    .replace(/^\/\/ Generated once[^\n]*\n/, '')
    .replace(/'\.\.\/\.\.\/components\/ui'/g, "'@flipova/foundation/ui'")
    .replace(/\n*\/\*\* The props the playground[\s\S]*$/, '')
    .trimEnd();
}

export const isSimple = (p: PropInfo) =>
  ['boolean', 'string', 'number', 'enum'].includes(p.kind) || (p.kind === 'node' && p.name === 'children');

/** Whether the playground can start: every required prop is one a control can edit, or the example gives it. */
export const canPlay = (info: ComponentInfo, base: Record<string, unknown>) =>
  info.props.every((p) => !p.required || isSimple(p) || p.name in base);
