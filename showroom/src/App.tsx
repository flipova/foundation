import React, { useEffect, useMemo, useState } from 'react';
import { defaultRegistry, PROVIDERS, type Mode, type ProviderName } from '../../components/contract';
import {
  canPlay,
  categories,
  components,
  exampleOf,
  readable,
  sourceOf,
  type ComponentInfo,
  type PropInfo,
} from './catalog';
import { Code } from './highlight';
import { Controls, initialValues, jsx } from './playground';
import { Workbench } from './workbench';

const variants = [...new Set(Object.values(defaultRegistry.themes).map((t) => t.variant))];
const hashName = () => decodeURIComponent(location.hash.replace(/^#\/?/, ''));
const base = import.meta.env.BASE_URL;

interface Settings {
  provider: ProviderName;
  mode: Mode;
  variant: string;
}

/** What a hidden probe page says about the providers: the showroom itself never loads a provider. */
function useCoverage(name: string) {
  const [data, setData] = useState<{
    name: string;
    marks: Record<string, string>;
    counts: Record<string, { native: number; fallback: number }>;
  } | null>(null);
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.data?.source === 'showroom' && e.data.type === 'coverage' && e.data.name === name) setData(e.data);
    };
    addEventListener('message', on);
    return () => removeEventListener('message', on);
  }, [name]);
  return data?.name === name ? data : null;
}

function Probe({ name }: { name: string }) {
  return (
    <iframe
      className="probe"
      title="coverage"
      src={`${base}?coverage=${encodeURIComponent(name)}`}
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}

export function App() {
  const [name, setName] = useState(hashName());
  const [query, setQuery] = useState('');
  const [settings, setSettings] = useState<Settings>({
    provider: 'flipova',
    mode: 'light',
    variant: variants.includes('default') ? 'default' : variants[0],
  });

  useEffect(() => {
    const on = () => setName(hashName());
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);

  const current = components.find((c) => c.name === name);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? components.filter((c) => c.name.toLowerCase().includes(q)) : components;
  }, [query]);

  return (
    <div className="shell">
      <aside className="side">
        <a className="brand" href="#/">
          foundation <span>showroom</span>
        </a>
        <input
          className="search"
          placeholder="Search a component"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search a component"
        />
        <nav>
          {categories.map((cat) => {
            const items = shown.filter((c) => c.category === cat);
            return items.length ? (
              <div key={cat} className="group">
                <h3>{cat}</h3>
                {items.map((c) => (
                  <a key={c.name} href={`#/${c.name}`} className={c.name === name ? 'on' : undefined}>
                    {c.name}
                  </a>
                ))}
              </div>
            ) : null;
          })}
          {!shown.length && <p className="empty">No component matches.</p>}
        </nav>
      </aside>
      <main className="main">
        <header className="bar">
          <div className="seg" role="radiogroup" aria-label="Provider">
            {PROVIDERS.map((p) => (
              <button
                key={p}
                role="radio"
                aria-checked={settings.provider === p}
                onClick={() => setSettings({ ...settings, provider: p })}
              >
                {p}
              </button>
            ))}
          </div>
          <label className="field">
            Theme
            <select value={settings.variant} onChange={(e) => setSettings({ ...settings, variant: e.target.value })}>
              {variants.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <button
            className="toggle"
            onClick={() => setSettings({ ...settings, mode: settings.mode === 'light' ? 'dark' : 'light' })}
            aria-pressed={settings.mode === 'dark'}
            title="Switch between the light and the dark mode"
          >
            {settings.mode === 'light' ? 'Light mode' : 'Dark mode'}
          </button>
        </header>
        {current ? <Page key={current.name} info={current} settings={settings} /> : <Home settings={settings} />}
      </main>
    </div>
  );
}

function Home({ settings }: { settings: Settings }) {
  const cov = useCoverage('*');
  const counts = cov?.counts[settings.provider];
  return (
    <section className="page">
      <Probe name="*" />
      <h1>{components.length} components, one contract</h1>
      <p className="lead">
        Every page renders the real component from its source, with the provider and theme chosen above. The list, the
        props and the sources are generated from the contract, so a component added to foundation shows up here on the
        next build.
      </p>
      {counts && (
        <p className="lead">
          With <b>{settings.provider}</b>: {counts.native} components are the library’s own, {counts.fallback} fall back
          to flipova.
        </p>
      )}
      {categories.map((cat) => (
        <div key={cat} className="family">
          <h2>{cat}</h2>
          <div className="cards">
            {components
              .filter((c) => c.category === cat)
              .map((c) => (
                <a key={c.name} className="tile" href={`#/${c.name}`}>
                  <b>{c.name}</b>
                  <span>{c.props.length} props</span>
                </a>
              ))}
          </div>
        </div>
      ))}
    </section>
  );
}

function CopyImport({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="import">
      <code>{text}</code>
      <button
        onClick={() => {
          void navigator.clipboard?.writeText(text).then(() => {
            setDone(true);
            setTimeout(() => setDone(false), 1200);
          });
        }}
      >
        {done ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

function Page({ info, settings }: { info: ComponentInfo; settings: Settings }) {
  const ex = exampleOf(info.name);
  const [tab, setTab] = useState<'example' | 'playground'>('example');
  const [full, setFull] = useState(false);
  const playable = canPlay(info, ex?.playground ?? {});
  const view = tab === 'playground' && playable ? 'playground' : 'example';
  const [values, setValues] = useState(() => initialValues(info, ex?.playground ?? {}));
  const cov = useCoverage(info.name);
  const controls = view === 'playground' ? <Controls info={info} values={values} onChange={setValues} /> : null;
  return (
    <section className="page">
      <Probe name={info.name} />
      <p className="crumb">{info.category}</p>
      <h1>{info.name}</h1>
      <p className="lead">
        {info.doc || `The ${info.name} of the contract (${info.interface}), rendered by the provider chosen above.`}
      </p>

      <Workbench
        info={info}
        view={view}
        settings={settings}
        values={values}
        full={full}
        setFull={setFull}
        side={controls}
        tabs={
          <div className="wb-seg" role="tablist" aria-label="View">
            <button role="tab" aria-selected={tab === 'example'} onClick={() => setTab('example')}>
              Example
            </button>
            {playable && (
              <button role="tab" aria-selected={tab === 'playground'} onClick={() => setTab('playground')}>
                Playground
              </button>
            )}
          </div>
        }
      />
      {!full && controls}
      {view === 'playground' && <Code code={jsx(info.name, values)} />}
      {tab === 'example' && <Source title="Example" file={`showroom/examples/${info.name}.example.tsx`} open />}

      <h2>Use it</h2>
      <p className="hint">React Native</p>
      <CopyImport text={`import { ${info.name} } from '@flipova/foundation/ui';`} />
      <p className="hint">Web, compiled with react-native-web: no alias to configure</p>
      <CopyImport text={`import { ${info.name} } from '@flipova/foundation/web/ui';`} />
      <ul className="coverage" aria-label="Implementation per provider">
        {PROVIDERS.map((p) => (
          <li key={p} className={`m-${cov?.marks[p] ?? 'wait'}`}>
            {p}
            <b>{cov?.marks[p] ?? '…'}</b>
          </li>
        ))}
      </ul>

      <h2>Props</h2>
      <PropsTable props={info.props} />

      <h2>Sources</h2>
      <Source title={`Implementation (flipova): ${info.implementation}`} file={info.implementation} />
      {info.recipe && (
        <Source title={`Recipe, the design rules shared by every provider: ${info.recipe}`} file={info.recipe} />
      )}
    </section>
  );
}

function Source({ title, file, open }: { title: string; file: string; open?: boolean }) {
  const [code, setCode] = useState<string | null>(null);
  useEffect(() => {
    sourceOf(file)?.then(setCode);
  }, [file]);
  return (
    <details className="source" open={open}>
      <summary>{title}</summary>
      {code === null ? <p className="empty">…</p> : <Code code={readable(file, code)} />}
    </details>
  );
}

function PropsTable({ props }: { props: PropInfo[] }) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            <th>Prop</th>
            <th>Type</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          {props.map((p) => (
            <tr key={p.name}>
              <td>
                <code>{p.name}</code>
                {p.required && <em title="required"> *</em>}
              </td>
              <td>
                <code>{p.kind === 'enum' ? p.options!.map((o) => JSON.stringify(o)).join(' | ') : p.type}</code>
              </td>
              <td>{p.doc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
