'use strict';
/**
 * The working copy of the registries the GUI edits. Edits go to a copy in the OS temp folder: nothing in the project
 * changes until Save, and Save validates first (generation, determinism rules, XSD) and writes only if all of it passes.
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const edit = require('../core/edit');
const { REQUIRED_ROLES } = require('../core/contract');
const { loadManifest, renderDesignTheme } = require('../core/generate');
const { parse } = require('../core/xml');
const { paletteFrom } = require('./colors');

const CLI = path.resolve(__dirname, '..', 'bin.js');

const SCALES = [
  'spacing',
  'radii',
  'fontSizes',
  'fontWeights',
  'lineHeights',
  'letterSpacings',
  'opacity',
  'duration',
  'zIndex',
  'breakpoints',
];
/** The documents the editor shows. Only the three XML registries can be edited; the others are read-only context. */
const DOCUMENTS = [
  {
    name: 'manifest.xml',
    title: 'Manifest',
    editable: true,
    about:
      'Where the registries are, where the generated files go, and the determinism rules every registry must obey.',
  },
  {
    name: 'tokens.xml',
    title: 'Tokens',
    editable: true,
    about: 'The raw values: colours, spacing, radii, type scale, shadows, motion. Themes point at these.',
  },
  {
    name: 'themes.xml',
    title: 'Themes',
    editable: true,
    about: 'The themes (light, dark, variants) and which token each colour role uses. What the components read.',
  },
  {
    name: 'schema.xsd',
    title: 'Schema',
    editable: false,
    about: 'The contract the XML must satisfy. Part of the package: read-only here.',
  },
  {
    name: 'canonical.index.txt',
    title: 'Canonical index',
    editable: false,
    about: 'A sorted index of the registries, rewritten by Save. It lets `verify` detect drift.',
  },
];
const EDITABLE = DOCUMENTS.filter((d) => d.editable).map((d) => d.name);
const MAX_DOCUMENT = 1024 * 1024;
const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

// --- the working copy --------------------------------------------------------------------------------------------------

class Workspace {
  /** @param {{designDir: string, outputRoot: string}} where */
  constructor({ designDir, outputRoot }) {
    this.designDir = designDir;
    this.outputRoot = outputRoot;
    this.tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'flipova-gui-')));
    this.work = path.join(this.tmp, 'design');
    fs.mkdirSync(this.work);
    for (const f of ['manifest.xml', 'schema.xsd', 'canonical.index.txt', 'tokens.xml', 'themes.xml'])
      if (fs.existsSync(path.join(designDir, f))) fs.copyFileSync(path.join(designDir, f), path.join(this.work, f));
    fs.writeFileSync(
      path.join(this.tmp, 'package.json'),
      fs.existsSync(path.join(outputRoot, 'package.json'))
        ? fs.readFileSync(path.join(outputRoot, 'package.json'))
        : '{"name":"app","version":"0.0.0"}',
    );
    this.saved = this.snapshot();
    this.log = [];
  }

  read(f) {
    return fs.readFileSync(path.join(this.work, f), 'utf8');
  }

  write(f, text) {
    fs.writeFileSync(path.join(this.work, f), text, 'utf8');
  }

  /** The editable documents as they are now. */
  snapshot() {
    return Object.fromEntries(EDITABLE.map((f) => [f, this.read(f)]));
  }

  /** The editable documents whose file on disk no longer matches what this editor last read or saved. */
  diskChanged() {
    return EDITABLE.filter((f) => {
      try {
        return fs.readFileSync(path.join(this.designDir, f), 'utf8') !== this.saved[f];
      } catch {
        return true;
      }
    });
  }

  /** Read every document again from the project, dropping the working copy. */
  reload() {
    for (const f of [...DOCUMENTS.map((d) => d.name)]) {
      const from = path.join(this.designDir, f);
      if (fs.existsSync(from)) fs.copyFileSync(from, path.join(this.work, f));
    }
    this.saved = this.snapshot();
  }

  /** The names of the documents that differ from what was last saved. */
  get changed() {
    return EDITABLE.filter((f) => this.read(f) !== this.saved[f]);
  }

  get dirty() {
    return this.changed.length > 0;
  }

  /** The documents and whether each has unsaved changes. */
  documents() {
    const changed = new Set(this.changed);
    return DOCUMENTS.filter((d) => fs.existsSync(path.join(this.work, d.name))).map((d) => ({
      ...d,
      dirty: changed.has(d.name),
    }));
  }

  /** The text of one document; the name must be one of DOCUMENTS (a browser never supplies a path). */
  document(name) {
    if (!DOCUMENTS.some((d) => d.name === name)) throw new Error(`unknown document "${name}"`);
    return this.read(name);
  }

  /** Replace one editable document by raw text, refusing what is not well-formed XML (the error names the line). */
  setDocument(name, text) {
    if (!EDITABLE.includes(name)) throw new Error(`"${name}" cannot be edited here`);
    if (typeof text !== 'string') throw new Error('missing "text"');
    if (Buffer.byteLength(text) > MAX_DOCUMENT) throw new Error('the document is larger than 1 MB');
    const body = text.endsWith('\n') ? text : `${text}\n`;
    try {
      parse(body, name);
    } catch (e) {
      throw new Error(
        `${name} is not well-formed XML${e.line ? ` (line ${e.line}, column ${e.column})` : ''}: ${e.message}`,
      );
    }
    this.write(name, body);
  }

  dispose() {
    fs.rmSync(this.tmp, { recursive: true, force: true });
  }

  /** the registry as the components read it (design-theme.ts evaluated), or the error that prevents it */
  registry() {
    try {
      const man = loadManifest(this.tmp, path.join(this.work, 'manifest.xml'));
      const src = renderDesignTheme(man);
      const body = src.slice(
        src.indexOf('export const designTheme = ') + 'export const designTheme = '.length,
        src.indexOf('} as const;') + 1,
      );
      return { registry: new Function(`return (${body})`)(), error: null };
    } catch (e) {
      return { registry: null, error: String(e.message || e) };
    }
  }

  /** every colour / scale / theme of the working copy, for the page */
  state() {
    // A file changed under the editor (a command, a text editor): follow it while there is nothing to lose.
    if (!this.dirty && this.diskChanged().length) this.reload();
    const { registry, error } = this.registry();
    const tokens = this.read('tokens.xml');
    const themesXml = this.read('themes.xml');
    const values = (token) => {
      try {
        const b = tokenBlock(tokens, token);
        return [...b.matchAll(/<value\s[^>]*\bid="([^"]+)"[^>]*>([^<]*)<\/value>/g)].map((m) => ({
          id: m[1],
          value: m[2].trim(),
        }));
      } catch {
        return [];
      }
    };
    const colors = values('color');
    const themes = [...themesXml.matchAll(/<theme\s([^>]*)>([\s\S]*?)<\/theme>/g)].map((m) => {
      const attr = (n) => new RegExp(`\\b${n}="([^"]*)"`).exec(m[1])?.[1] ?? '';
      const id = attr('id');
      const resolved = registry?.themes?.[id]?.colors ?? {};
      const roles = [...m[2].matchAll(/<role\s[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/role>/g)].map((r) => {
        const ref = /<ref>([^<]*)<\/ref>/.exec(r[2])?.[1]?.trim();
        const value = /<value>([^<]*)<\/value>/.exec(r[2])?.[1]?.trim();
        return {
          id: r[1],
          ref: ref ?? null,
          value: value ?? null,
          color: resolved[camel(r[1])] ?? null,
          required: REQUIRED_ROLES.includes(r[1]),
        };
      });
      const have = new Set(roles.map((r) => r.id));
      return {
        id,
        mode: attr('mode'),
        variant: attr('variant') || 'default',
        roles,
        missing: REQUIRED_ROLES.filter((r) => !have.has(r)),
      };
    });
    return {
      dirty: this.dirty,
      changed: this.changed,
      disk: this.diskChanged(),
      documents: this.documents(),
      designDir: this.designDir,
      error,
      requiredRoles: REQUIRED_ROLES,
      colors,
      scales: Object.fromEntries(SCALES.map((s) => [s, values(s)])),
      themes,
      default: /<themes\b[^>]*\bdefault="([^"]*)"/.exec(themesXml)?.[1] ?? null,
      registry,
      log: this.log.slice(-40),
    };
  }

  /** One edit. Returns nothing; throws an Error with a user-facing message when the edit is refused. */
  apply(op) {
    const need = (k) => {
      if (op[k] === undefined || op[k] === null || op[k] === '') throw new Error(`missing "${k}"`);
      return op[k];
    };
    const tokens = () => this.read('tokens.xml');
    const themes = () => this.read('themes.xml');
    switch (op.type) {
      case 'setColor':
        return this.write('tokens.xml', edit.setValue(tokens(), 'color', need('id'), need('value'), 'color'));
      case 'addColor':
        return this.write('tokens.xml', edit.addValue(tokens(), 'color', need('id'), need('value'), 'color'));
      case 'removeColor': {
        const ref = `$ref.tokens.color.${need('id')}`;
        if (themes().includes(`<ref>${ref}</ref>`))
          throw new Error(`${op.id} is used by a theme; point those roles elsewhere first`);
        return this.write('tokens.xml', edit.removeValue(tokens(), 'color', op.id));
      }
      case 'palette': {
        const name = need('name');
        if (!/^[A-Za-z][A-Za-z0-9-]*$/.test(name)) throw new Error(`"${name}" is not a valid palette name`);
        let xml = tokens();
        const have = new Set([...xml.matchAll(/<value\s[^>]*\bid="([^"]+)"/g)].map((m) => m[1]));
        for (const [shade, hex] of Object.entries(paletteFrom(need('base')))) {
          const id = `${name}.${shade}`;
          xml = have.has(id)
            ? edit.setValue(xml, 'color', id, hex, 'color')
            : edit.addValue(xml, 'color', id, hex, 'color');
        }
        return this.write('tokens.xml', xml);
      }
      case 'setScale':
        if (!SCALES.includes(need('scale'))) throw new Error(`unknown scale "${op.scale}"`);
        return this.write('tokens.xml', edit.setValue(tokens(), op.scale, need('id'), need('value'), 'scale'));
      case 'addScale':
        if (!SCALES.includes(need('scale'))) throw new Error(`unknown scale "${op.scale}"`);
        return this.write('tokens.xml', edit.addValue(tokens(), op.scale, need('id'), need('value'), 'scale'));
      case 'removeScale':
        if (!SCALES.includes(need('scale'))) throw new Error(`unknown scale "${op.scale}"`);
        return this.write('tokens.xml', edit.removeValue(tokens(), op.scale, need('id')));
      case 'setRole':
        return this.write(
          'themes.xml',
          edit.setRole(themes(), need('theme'), need('role'), op.ref ? { ref: op.ref } : { value: op.value }),
        );
      case 'addTheme':
        return this.write(
          'themes.xml',
          edit.addTheme(themes(), { id: need('id'), mode: need('mode'), variant: need('variant'), from: need('from') }),
        );
      case 'removeTheme':
        return this.write('themes.xml', edit.removeTheme(themes(), need('id')));
      case 'setTheme':
        return this.write(
          'themes.xml',
          edit.setThemeAttrs(themes(), need('id'), { newId: op.newId, mode: op.mode, variant: op.variant }),
        );
      case 'setDocument':
        return this.setDocument(need('name'), op.text);
      case 'revertDocument':
        if (!EDITABLE.includes(need('name'))) throw new Error(`"${op.name}" cannot be edited here`);
        return this.write(op.name, this.saved[op.name]);
      case 'reload':
        return this.reload();
      case 'revert':
        for (const f of EDITABLE) this.write(f, this.saved[f]);
        return undefined;
      default:
        throw new Error(`unknown operation "${op.type}"`);
    }
  }

  /** CLI on the working copy: gen is skipped (outputs are the project's), the rules and the schema are checked. */
  validate() {
    const env = { ...process.env, FOUNDATION_DESIGN_DIR: this.work, FOUNDATION_PROJECT_ROOT: this.tmp };
    const steps = [];
    const run = (name, args) => {
      const r = spawnSync(process.execPath, [CLI, ...args], { env, encoding: 'utf8' });
      steps.push({ name, ok: r.status === 0, output: `${r.stdout || ''}${r.stderr || ''}`.trim() });
      return r.status === 0;
    };
    const { error } = this.registry();
    if (error) {
      steps.push({ name: 'registry', ok: false, output: error });
      return { ok: false, steps };
    }
    const state = this.state();
    for (const t of state.themes)
      if (t.missing.length)
        steps.push({
          name: `theme ${t.id}`,
          ok: false,
          output: `lacks the role(s) the components read: ${t.missing.join(', ')}`,
        });
    const roles = steps.length === 0;
    // the canonical index follows the registries; it is part of what Save writes
    const ok = run('canonical', ['canonical']) && run('check', ['check']) && run('lint', ['lint']);
    return { ok: ok && roles, steps };
  }

  /** Validate, then write the registries + canonical index to the project and regenerate the artifacts. */
  save() {
    const v = this.validate();
    if (!v.ok) return { ok: false, steps: v.steps };
    for (const f of [...EDITABLE, 'canonical.index.txt'])
      fs.copyFileSync(path.join(this.work, f), path.join(this.designDir, f));
    const env = { ...process.env };
    const gen = spawnSync(process.execPath, [CLI, 'gen'], { cwd: this.outputRoot, env, encoding: 'utf8' });
    const steps = [
      ...v.steps,
      { name: 'gen', ok: gen.status === 0, output: `${gen.stdout || ''}${gen.stderr || ''}`.trim() },
    ];
    if (gen.status === 0) this.saved = this.snapshot();
    return { ok: gen.status === 0, steps };
  }
}

function tokenBlock(xml, id) {
  const open = new RegExp(`<token\\s[^>]*\\bid="${id}"[^>]*>`).exec(xml);
  if (!open) throw new Error(`token ${id} not found`);
  return xml.slice(open.index, xml.indexOf('</token>', open.index));
}

module.exports = { Workspace, SCALES, DOCUMENTS };
