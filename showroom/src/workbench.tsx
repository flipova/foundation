import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ComponentInfo } from './catalog';

const base = import.meta.env.BASE_URL;
const MIN_W = 240;
const MIN_H = 160;
const MAX_H = 1600;
const DEFAULT_H = 480;

/** `null` is "fill the space there is": the width of the page, or the whole screen once enlarged. */
export interface Size {
  w: number | null;
  h: number | null;
}

const PRESETS: { label: string; size: Size }[] = [
  { label: 'Fit', size: { w: null, h: null } },
  { label: 'Phone', size: { w: 390, h: 844 } },
  { label: 'Tablet', size: { w: 768, h: 1024 } },
  { label: 'Laptop', size: { w: 1280, h: 800 } },
];

const clamp = (n: number, lo: number, hi: number) => Math.round(Math.min(Math.max(n, lo), Math.max(lo, hi)));

function NumberField({ label, value, onCommit }: { label: string; value: number; onCommit: (n: number) => void }) {
  const [draft, setDraft] = useState(String(value));
  const commit = () => {
    const n = Number(draft);
    if (Number.isFinite(n) && n > 0) onCommit(n);
    else setDraft(String(value));
  };
  return (
    <label className="wb-num">
      <span>{label}</span>
      <input
        inputMode="numeric"
        value={draft}
        onChange={(e) => setDraft(e.target.value.replace(/[^\d]/g, ''))}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget.blur(), undefined)}
        aria-label={label === 'W' ? 'Width in pixels' : 'Height in pixels'}
      />
    </label>
  );
}

/**
 * The stage: the component lives in an iframe that is exactly the size of the stage, so everything it draws is held
 * inside it, overlays included (a modal, a drawer or a toast covers the stage, never the showroom). The stage is
 * resized by its handles or by the presets, and can be enlarged to the whole screen.
 */
export function Workbench({
  info,
  view,
  settings,
  tabs,
  values,
  full,
  setFull,
  side,
}: {
  info: ComponentInfo;
  view: 'example' | 'playground';
  settings: { provider: string; mode: string; variant: string };
  tabs: React.ReactNode;
  values: Record<string, unknown>;
  full: boolean;
  setFull: (full: boolean) => void;
  side: React.ReactNode;
}) {
  const [size, setSize] = useState<Size>({ w: null, h: null });
  const [measured, setMeasured] = useState({ w: 0, h: 0 });
  const [reload, setReload] = useState(0);
  const [dragging, setDragging] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const latest = useRef(values);

  const src = `${base}?preview=${info.name}&view=${view}&provider=${settings.provider}&mode=${settings.mode}&variant=${encodeURIComponent(settings.variant)}`;

  // the playground values go to the preview page whenever they change, and when that page says it is ready
  const send = useCallback(
    () =>
      frame.current?.contentWindow?.postMessage(
        { source: 'showroom-stage', type: 'props', values: latest.current },
        '*',
      ),
    [],
  );
  useEffect(() => {
    latest.current = values;
    send();
  }, [values, send]);
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.source === frame.current?.contentWindow && e.data?.source === 'showroom' && e.data.type === 'ready') send();
    };
    addEventListener('message', on);
    return () => removeEventListener('message', on);
  }, [send]);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setMeasured({ w: Math.round(r.width), h: Math.round(r.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // fullscreen: the browser's own when it is allowed, the whole window when it is not; Escape leaves both
  useEffect(() => {
    document.body.classList.toggle('wb-locked', full);
    const onFs = () => !document.fullscreenElement && setFull(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFull(false);
    document.addEventListener('fullscreenchange', onFs);
    addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('wb-locked');
      document.removeEventListener('fullscreenchange', onFs);
      removeEventListener('keydown', onKey);
    };
  }, [full, setFull]);
  const enlarge = (on: boolean) => {
    setFull(on);
    if (on) root.current?.requestFullscreen?.().catch(() => undefined);
    else if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
  };

  const room = () => ({
    w: canvas.current ? canvas.current.clientWidth : 1600,
    h: full && canvas.current ? canvas.current.clientHeight : MAX_H,
  });
  const resize = (axis: 'x' | 'y' | 'xy') => (e: React.PointerEvent<HTMLElement>) => {
    e.preventDefault();
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    const [x0, y0, w0, h0] = [e.clientX, e.clientY, measured.w, measured.h];
    setDragging(true);
    const move = (ev: PointerEvent) =>
      setSize((s) => ({
        // the stage is centred: each side moves by what the pointer moved, so the width changes twice as much
        w: axis !== 'y' ? clamp(w0 + (ev.clientX - x0) * 2, MIN_W, room().w) : s.w,
        h: axis !== 'x' ? clamp(h0 + (ev.clientY - y0), MIN_H, room().h) : s.h,
      }));
    const up = () => {
      setDragging(false);
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  };
  const nudge = (axis: 'x' | 'y') => (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 64 : 16;
    const dir =
      e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    setSize((s) =>
      axis === 'x'
        ? { ...s, w: clamp(measured.w + dir * step * 2, MIN_W, room().w) }
        : { ...s, h: clamp(measured.h + dir * step, MIN_H, room().h) },
    );
  };

  const same = (a: Size) => a.w === size.w && a.h === size.h;
  const style: React.CSSProperties = {
    width: size.w ?? '100%',
    height: size.h ?? (full ? '100%' : DEFAULT_H),
  };

  return (
    <div ref={root} className={`wb${full ? ' full' : ''}${dragging ? ' dragging' : ''}`}>
      <div className="wb-bar">
        <div className="wb-tabs">{tabs}</div>
        <div className="wb-tools">
          <div className="wb-seg" role="group" aria-label="Stage size">
            {PRESETS.map((p) => (
              <button key={p.label} aria-pressed={same(p.size)} onClick={() => setSize(p.size)}>
                {p.label}
              </button>
            ))}
          </div>
          <NumberField
            key={`w${measured.w}`}
            label="W"
            value={measured.w}
            onCommit={(n) => setSize((s) => ({ ...s, w: clamp(n, MIN_W, room().w) }))}
          />
          <NumberField
            key={`h${measured.h}`}
            label="H"
            value={measured.h}
            onCommit={(n) => setSize((s) => ({ ...s, h: clamp(n, MIN_H, room().h) }))}
          />
          <button
            className="wb-icon"
            title="Swap width and height"
            aria-label="Swap width and height"
            onClick={() => setSize({ w: clamp(measured.h, MIN_W, room().w), h: clamp(measured.w, MIN_H, room().h) })}
          >
            ⇄
          </button>
          <button
            className="wb-icon"
            title="Reload the stage"
            aria-label="Reload the stage"
            onClick={() => setReload((n) => n + 1)}
          >
            ↻
          </button>
          <a
            className="wb-icon"
            title="Open on its own"
            aria-label="Open on its own"
            href={src}
            target="_blank"
            rel="noreferrer"
          >
            ↗
          </a>
          <button
            className="wb-full"
            onClick={() => enlarge(!full)}
            aria-pressed={full}
            title={full ? 'Leave full screen (Esc)' : 'Full screen'}
          >
            {full ? 'Exit full screen' : 'Full screen'}
          </button>
        </div>
      </div>
      <div className="wb-body">
        <div ref={canvas} className="wb-canvas">
          <div ref={box} className="wb-viewport" style={style}>
            <iframe
              key={`${reload}-${view}-${settings.provider}`}
              ref={frame}
              className="wb-frame"
              title={`${info.name}, ${settings.provider}`}
              src={src}
              onLoad={send}
            />
            <div
              className="wb-handle x"
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize the width"
              tabIndex={0}
              onPointerDown={resize('x')}
              onKeyDown={nudge('x')}
            />
            <div
              className="wb-handle y"
              role="separator"
              aria-orientation="horizontal"
              aria-label="Resize the height"
              tabIndex={0}
              onPointerDown={resize('y')}
              onKeyDown={nudge('y')}
            />
            <div className="wb-handle xy" aria-hidden="true" onPointerDown={resize('xy')} />
          </div>
          <span className="wb-size" aria-live="off">
            {measured.w} × {measured.h}
          </span>
        </div>
        {full && side ? <aside className="wb-side">{side}</aside> : null}
      </div>
    </div>
  );
}
