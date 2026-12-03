#!/usr/bin/env node
/**
 * `npm run showroom:gen` - the catalogue of the showroom, read from the contract itself.
 *
 *   node scripts/gen-showroom.js           write showroom/src/generated/catalog.json and the missing example stubs
 *   node scripts/gen-showroom.js --check   change nothing; exit 1 when the catalogue is out of date or a component has no example
 *
 * What is generated: for every component of the contract (UI_NAMES), its props (name, type, required, options of a
 * union, JSDoc), the file of its flipova implementation and the recipe it is built from. What is NOT copied: the
 * sources shown on a page and the coverage per provider are read at build time from the real files and adapters, so
 * they cannot drift. A component added to the contract with no category here, or with no example, fails the check.
 */
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const ROOT = path.resolve(__dirname, '..');
const TYPES = path.join(ROOT, 'components/contract/types.ts');
const IMPL_DIR = 'components/providers/flipova/components';
const RECIPES_DIR = 'components/contract/recipes';
const OUT = path.join(ROOT, 'showroom/src/generated/catalog.json');
const EXAMPLES = path.join(ROOT, 'showroom/examples');
const check = process.argv.includes('--check');

/** The family of each component: the showroom's sidebar. A new component fails the generator until it is placed here. */
const CATEGORY = {
  Forms: [
    'Input',
    'Textarea',
    'Select',
    'Checkbox',
    'RadioGroup',
    'Switch',
    'Slider',
    'FormControl',
    'DateTimePicker',
    'Calendar',
  ],
  Typography: ['Text', 'Heading', 'Link', 'Icon'],
  Actions: ['Button', 'Fab', 'Pressable', 'Menu', 'ActionSheet'],
  Layout: [
    'Box',
    'Center',
    'HStack',
    'VStack',
    'Grid',
    'View',
    'ScrollView',
    'SafeAreaView',
    'KeyboardAvoidingView',
    'Divider',
    'Card',
  ],
  'Data display': ['Avatar', 'Badge', 'Table', 'FlatList', 'SectionList', 'VirtualizedList', 'Accordion', 'Tabs'],
  Feedback: ['Alert', 'Toast', 'Progress', 'Skeleton', 'Spinner', 'Tooltip'],
  Overlays: ['Modal', 'AlertDialog', 'BottomSheet', 'Drawer', 'Popover', 'Portal', 'ImageViewer'],
  Media: ['Image', 'ImageBackground', 'LiquidGlass'],
  System: ['StatusBar', 'RefreshControl', 'InputAccessoryView'],
};

const program = ts.createProgram([TYPES], {
  target: ts.ScriptTarget.ES2020,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  strict: true,
  skipLibCheck: true,
  noEmit: true,
  types: [],
});
const checker = program.getTypeChecker();
const source = program.getSourceFile(TYPES);
const flags = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;

const exportsOf = checker.getExportsOfModule(checker.getSymbolAtLocation(source));
const uiProps = exportsOf.find((s) => s.name === 'UiProps');
if (!uiProps) throw new Error('components/contract/types.ts: UiProps not found');
// the names come from the UiProps interface (UI_NAMES is checked against it by the compiler: `satisfies UiName[]`)
const names = checker
  .getDeclaredTypeOfSymbol(uiProps)
  .getProperties()
  .map((p) => p.name)
  .sort((a, b) => a.localeCompare(b));

const isNode = (t, text) => /ReactNode|ReactElement|JSX\.Element/.test(text);
function kindOf(type, text) {
  const nonNull = type.isUnion()
    ? type.types.filter((t) => !(t.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null)))
    : [type];
  if (nonNull.length && nonNull.every((t) => t.flags & ts.TypeFlags.BooleanLike)) return { kind: 'boolean' };
  if (nonNull.length && nonNull.every((t) => t.isStringLiteral()))
    return { kind: 'enum', options: nonNull.map((t) => t.value) };
  if (nonNull.length && nonNull.every((t) => t.isNumberLiteral()))
    return { kind: 'enum', options: nonNull.map((t) => t.value) };
  if (nonNull.length && nonNull.every((t) => t.flags & ts.TypeFlags.StringLike)) return { kind: 'string' };
  if (nonNull.length && nonNull.every((t) => t.flags & ts.TypeFlags.NumberLike)) return { kind: 'number' };
  if (isNode(type, text)) return { kind: 'node' };
  if (nonNull.some((t) => t.getCallSignatures().length)) return { kind: 'function' };
  if (nonNull.some((t) => checker.isArrayType(t))) return { kind: 'array' };
  return { kind: 'other' };
}

const docOf = (symbol) => ts.displayPartsToString(symbol.getDocumentationComment(checker)).replace(/\s+/g, ' ').trim();

const recipeFiles = fs
  .readdirSync(path.join(ROOT, RECIPES_DIR))
  .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
function recipeOf(name) {
  const fn = `${name[0].toLowerCase()}${name.slice(1)}Recipe`;
  const hit = recipeFiles.find((f) =>
    new RegExp(`export (const|function) ${fn}\\b`).test(fs.readFileSync(path.join(ROOT, RECIPES_DIR, f), 'utf8')),
  );
  return hit ? `${RECIPES_DIR}/${hit}` : null;
}

const categoryOf = (name) => Object.keys(CATEGORY).find((c) => CATEGORY[c].includes(name));
const problems = [];

const components = names.map((name) => {
  const prop = checker.getDeclaredTypeOfSymbol(uiProps).getProperty(name);
  const propsType = checker.getTypeOfSymbolAtLocation(prop, prop.valueDeclaration);
  const decl = propsType.aliasSymbol?.declarations?.[0] ?? propsType.symbol?.declarations?.[0];
  const interfaceName = (propsType.symbol && propsType.symbol.name) || `${name}Props`;
  const props = propsType
    .getProperties()
    .map((p) => {
      const t = checker.getTypeOfSymbolAtLocation(p, p.valueDeclaration ?? decl);
      const text = checker.typeToString(t, undefined, flags);
      return {
        name: p.name,
        type: text.replace(/\s*\|\s*undefined$/, ''),
        required: !(p.flags & ts.SymbolFlags.Optional),
        doc: docOf(p),
        ...kindOf(t, text),
      };
    })
    .sort((a, b) => Number(b.required) - Number(a.required) || a.name.localeCompare(b.name));
  const impl = `${IMPL_DIR}/${name}.tsx`;
  if (!fs.existsSync(path.join(ROOT, impl))) problems.push(`${name}: no flipova implementation at ${impl}`);
  if (!categoryOf(name)) problems.push(`${name}: add it to a family in scripts/gen-showroom.js (CATEGORY)`);
  return {
    name,
    category: categoryOf(name) ?? 'System',
    interface: interfaceName,
    doc: decl
      ? ts
          .displayPartsToString(checker.getSymbolAtLocation(decl.name ?? decl)?.getDocumentationComment(checker) ?? [])
          .replace(/\s+/g, ' ')
          .trim()
      : '',
    props,
    implementation: impl,
    recipe: recipeOf(name),
  };
});

for (const cat of Object.values(CATEGORY).flat())
  if (!names.includes(cat)) problems.push(`${cat}: in CATEGORY but not in the contract`);

const json = JSON.stringify({ generatedFrom: 'components/contract/types.ts', components }, null, 2) + '\n';

// An example per component: stubs are written for the components whose required props are all simple, never over a file that exists.
const simple = (p) =>
  ['boolean', 'string', 'number', 'enum'].includes(p.kind) || (p.kind === 'node' && p.name === 'children');
const missing = [];
const stubs = [];
for (const c of components) {
  const file = path.join(EXAMPLES, `${c.name}.example.tsx`);
  if (fs.existsSync(file)) continue;
  if (c.props.filter((p) => p.required).every(simple)) stubs.push([file, stubOf(c)]);
  else missing.push(c.name);
}
function stubOf(c) {
  const str = (p) =>
    p.kind === 'enum'
      ? JSON.stringify(p.options[0])
      : p.kind === 'number'
        ? '1'
        : p.kind === 'boolean'
          ? 'true'
          : JSON.stringify(c.name);
  const required = c.props.filter((p) => p.required && p.name !== 'children');
  const attrs = required.map((p) => ` ${p.name}={${str(p)}}`).join('');
  const hasChildren = c.props.some((p) => p.name === 'children');
  const body = hasChildren ? `<${c.name}${attrs}>${c.name}</${c.name}>` : `<${c.name}${attrs} />`;
  return `// Generated once by \`npm run showroom:gen\`: edit it freely, the generator never overwrites it.
import { ${c.name} } from '../../components/ui';

export default function Example() {
  return ${body};
}
`;
}

if (check) {
  const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (current !== json) problems.push('showroom/src/generated/catalog.json is out of date: run `npm run showroom:gen`');
  for (const [file] of stubs) problems.push(`${path.relative(ROOT, file)}: missing (run \`npm run showroom:gen\`)`);
  for (const n of missing)
    problems.push(`${n}: its props need a hand-written example in showroom/examples/${n}.example.tsx`);
  if (problems.length) {
    console.error(problems.map((p) => `✖ ${p}`).join('\n'));
    process.exit(1);
  }
  console.log(`showroom: ${components.length} components, catalogue and examples up to date`);
} else {
  if (problems.length) {
    console.error(problems.map((p) => `✖ ${p}`).join('\n'));
    process.exit(1);
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.mkdirSync(EXAMPLES, { recursive: true });
  fs.writeFileSync(OUT, json);
  for (const [file, text] of stubs) fs.writeFileSync(file, text);
  console.log(`showroom: ${components.length} components, ${stubs.length} example stub(s) written`);
  if (missing.length) console.log(`to write by hand (required props that are not simple): ${missing.join(', ')}`);
}
