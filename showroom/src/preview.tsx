import React, { useEffect, useState } from 'react';
import { PROVIDERS, type Mode, type ProviderName, type UiName } from '../../components/contract';
import { FlipovaProvider, useResolvedTheme, type ProviderAdapter } from '../../components/providers';
import { rnBase } from '../../components/providers/rn-base';
import * as ui from '../../components/ui';
import { coverageOf } from '../../components/ui';
import { adapters } from './adapters';
import { canPlay, components, exampleOf, type ComponentInfo } from './catalog';
import { initialValues } from './playground';
import '../tailwind.css';

/**
 * What runs inside the iframes of the showroom. A provider injects its own global styles (tamagui) or needs its own
 * CSS (gluestack, reusables): each preview is a page of its own so that none of it reaches the showroom, nor another
 * provider's preview.
 */
const post = (message: Record<string, unknown>) => window.parent.postMessage({ source: 'showroom', ...message }, '*');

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

/** The component alone, with the props the showroom sends: the controls and the code are in the showroom's page. */
function Playground({ info, base }: { info: ComponentInfo; base: Record<string, unknown> }) {
  const [values, setValues] = useState<Record<string, unknown>>(() => initialValues(info, base));
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.source === window.parent && e.data?.source === 'showroom-stage' && e.data.type === 'props')
        setValues(e.data.values);
    };
    addEventListener('message', on);
    post({ type: 'ready' });
    return () => removeEventListener('message', on);
  }, []);
  const Component = ui[info.name] as React.ComponentType<Record<string, unknown>>;
  return (
    <Stage>
      <Boundary>
        <Component {...base} {...values} />
      </Boundary>
    </Stage>
  );
}
