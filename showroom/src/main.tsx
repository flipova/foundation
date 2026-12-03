import React from 'react';
import { createRoot } from 'react-dom/client';
import type { Mode, ProviderName, UiName } from '../../components/contract';
import './styles.css';

/**
 * One page, three faces: the showroom, and the two kinds of page it embeds (an isolated preview of a component with one
 * provider, a probe that reads the providers' coverage). The embedded faces are loaded on demand: the showroom itself
 * never imports a provider.
 */
const q = new URLSearchParams(location.search);
const root = createRoot(document.getElementById('root')!);

async function start() {
  if (q.get('preview')) {
    const { Preview } = await import('./preview');
    document.body.classList.add('embedded');
    root.render(
      <Preview
        q={{
          name: q.get('preview') as UiName,
          view: q.get('view') === 'playground' ? 'playground' : 'example',
          provider: (q.get('provider') as ProviderName) || 'flipova',
          mode: (q.get('mode') as Mode) || 'light',
          variant: q.get('variant') || 'default',
        }}
      />,
    );
  } else if (q.get('coverage')) {
    const { CoverageProbe } = await import('./preview');
    root.render(<CoverageProbe name={q.get('coverage')!} />);
  } else {
    const { App } = await import('./App');
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>,
    );
  }
}
void start();
