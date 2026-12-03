import React, { useEffect, useState } from 'react';
import { PROVIDERS, type Mode, type ProviderName, type UiName } from '../../components/contract';
import { FlipovaProvider, useResolvedTheme, type ProviderAdapter } from '../../components/providers';
import { rnBase } from '../../components/providers/rn-base';
import * as ui from '../../components/ui';
import { coverageOf } from '../../components/ui';
import { adapters } from './adapters';
import { canPlay, components, exampleOf, isSimple, type ComponentInfo, type PropInfo } from './catalog';
import { Code } from './highlight';
import '../tailwind.css';

/**
 * What runs inside the iframes of the showroom. A provider injects its own global styles (tamagui) or needs its own
 * CSS (gluestack, reusables): each preview is a page of its own so that none of it reaches the showroom, nor another
 * provider's preview.
 */
const post = (message: Record<string, unknown>) => window.parent.postMessage({ source: 'showroom', ...message }, '*');

function useReportHeight() {
  useEffect(() => {
    const send = () =>
      post({ type: 'height', height: Math.ceil(document.documentElement.getBoundingClientRect().height) });
    const ro = new ResizeObserver(send);
    ro.observe(document.documentElement);
    send();
    return () => ro.disconnect();
  }, []);
}

export function Stage({ children }: { children: React.ReactNode }) {
  const t = useResolvedTheme();
  return (
    <div className="stage" style={{ background: t.colors.background, color: t.colors.foreground }}>
      {children}
    </div>
  );
}

class Boundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    return this.state.error ? (
      <p className="err">This provider could not render it: {this.state.error.message}</p>
    ) : (
      this.props.children
    );
  }
}

export interface PreviewQuery {
  name: UiName;
  view: 'example' | 'playground';
  provider: ProviderName;
  mode: Mode;
  variant: string;
}

export function Preview({ q }: { q: PreviewQuery }) {
  const info = components.find((c) => c.name === q.name);
  const [adapter, setAdapter] = useState<ProviderAdapter | null>(null);
  useReportHeight();
  useEffect(() => {
    let live = true;
    adapters[q.provider]().then((a) => live && setAdapter(a));
    return () => {
      live = false;
    };
  }, [q.provider]);
  if (!info) return <p className="err">Unknown component {q.name}</p>;
  if (!adapter) return <p className="empty">Loading {q.provider}…</p>;
  const ex = exampleOf(info.name);
  const Example = ex?.default;
  return (
    <FlipovaProvider adapter={adapter} mode={q.mode} variant={q.variant}>
      {q.view === 'playground' && canPlay(info, ex?.playground ?? {}) ? (
        <Playground info={info} base={ex?.playground ?? {}} />
      ) : (
        <Stage>
          <Boundary>{Example ? <Example /> : <p>No example.</p>}</Boundary>
        </Stage>
      )}
    </FlipovaProvider>
  );
}

/** Loads every adapter (never mounts one) and tells the showroom how each provider covers a component, or all of them (`*`). */
export function CoverageProbe({ name }: { name: string }) {
  useEffect(() => {
    (async () => {
      const marks: Record<string, string> = {};
      const counts: Record<string, { native: number; fallback: number }> = {};
      for (const p of PROVIDERS) {
        const a = await adapters[p]();
        const cov = coverageOf(a);
        counts[p] = { native: cov.native.length, fallback: cov.fallback.length };
        if (name !== '*')
          marks[p] = !cov.native.includes(name as UiName)
            ? 'flipova'
            : a.components[name as UiName] === rnBase[name as keyof typeof rnBase]
              ? 'RN'
              : 'native';
      }
      post({ type: 'coverage', name, marks, counts });
    })();
  }, [name]);
  return null;
}

const simple = isSimple;

const sampleOf = (p: PropInfo, name: string): unknown =>
  p.kind === 'enum'
    ? p.options![0]
    : p.kind === 'boolean'
      ? false
      : p.kind === 'number'
        ? 1
        : p.name === 'children'
          ? name
          : '';

function Playground({ info, base }: { info: ComponentInfo; base: Record<string, unknown> }) {
  // testID and accessibilityLabel are plumbing, not design: no control for them
  const controllable = info.props.filter((p) => simple(p) && p.name !== 'testID' && p.name !== 'accessibilityLabel');
  const [values, setValues] = useState<Record<string, unknown>>(() => {
    const v: Record<string, unknown> = { ...base };
    for (const p of controllable) if (p.required && !(p.name in v)) v[p.name] = sampleOf(p, info.name);
    return v;
  });
  const Component = ui[info.name] as React.ComponentType<Record<string, unknown>>;
  const set = (name: string, value: unknown) => setValues((v) => ({ ...v, [name]: value === '' ? undefined : value }));
  return (
    <>
      <Stage>
        <Boundary>
          <Component {...values} />
        </Boundary>
      </Stage>
      <div className="controls">
        {controllable.map((p) => (
          <label key={p.name}>
            <span>{p.name}</span>
            {p.kind === 'boolean' ? (
              <input type="checkbox" checked={!!values[p.name]} onChange={(e) => set(p.name, e.target.checked)} />
            ) : p.kind === 'enum' ? (
              <select
                value={String(values[p.name] ?? '')}
                onChange={(e) =>
                  set(p.name, typeof p.options![0] === 'number' ? Number(e.target.value) : e.target.value)
                }
              >
                {!p.required && <option value="">(default)</option>}
                {p.options!.map((o) => (
                  <option key={String(o)} value={String(o)}>
                    {String(o)}
                  </option>
                ))}
              </select>
            ) : p.kind === 'number' ? (
              <input
                type="number"
                value={String(values[p.name] ?? '')}
                onChange={(e) => set(p.name, e.target.value === '' ? undefined : Number(e.target.value))}
              />
            ) : (
              <input type="text" value={String(values[p.name] ?? '')} onChange={(e) => set(p.name, e.target.value)} />
            )}
          </label>
        ))}
      </div>
      <Code code={jsx(info.name, values)} />
    </>
  );
}

/** The JSX of the current props, ready to paste. */
function jsx(name: string, props: Record<string, unknown>): string {
  const attrs: string[] = [];
  let children = '';
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === false) continue;
    if (k === 'children' && typeof v === 'string') children = v;
    else if (v === true) attrs.push(k);
    else if (typeof v === 'string') attrs.push(`${k}=${JSON.stringify(v)}`);
    else attrs.push(`${k}={${JSON.stringify(v)}}`);
  }
  const multi = attrs.length > 2;
  const open = [name, ...attrs].join(multi ? '\n  ' : ' ');
  if (children) return `<${open}${multi ? '\n' : ''}>${children}</${name}>`;
  return `<${open}${multi ? '\n' : ' '}/>`;
}
