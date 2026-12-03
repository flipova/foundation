import React from 'react';
import { isSimple, type ComponentInfo, type PropInfo } from './catalog';

/**
 * The playground, split in two: the controls and the code live in the showroom, the component in the preview page.
 * Nothing here imports a provider, so the showroom itself stays free of them.
 */
const primitive = (v: unknown) => ['string', 'number', 'boolean'].includes(typeof v);

/** testID and accessibilityLabel are plumbing, not design: no control for them. */
export const controllableOf = (info: ComponentInfo): PropInfo[] =>
  info.props.filter((p) => isSimple(p) && p.name !== 'testID' && p.name !== 'accessibilityLabel');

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

/** The values the controls start with: what the example gives, and a sample for each required prop. */
export function initialValues(info: ComponentInfo, base: Record<string, unknown>): Record<string, unknown> {
  const v: Record<string, unknown> = {};
  for (const p of controllableOf(info)) {
    if (p.name in base && primitive(base[p.name])) v[p.name] = base[p.name];
    else if (p.required) v[p.name] = sampleOf(p, info.name);
  }
  return v;
}

export function Controls({
  info,
  values,
  onChange,
}: {
  info: ComponentInfo;
  values: Record<string, unknown>;
  onChange: (values: Record<string, unknown>) => void;
}) {
  const set = (name: string, value: unknown) => onChange({ ...values, [name]: value === '' ? undefined : value });
  return (
    <div className="controls">
      {controllableOf(info).map((p) => (
        <label key={p.name}>
          <span>{p.name}</span>
          {p.kind === 'boolean' ? (
            <input type="checkbox" checked={!!values[p.name]} onChange={(e) => set(p.name, e.target.checked)} />
          ) : p.kind === 'enum' ? (
            <select
              value={String(values[p.name] ?? '')}
              onChange={(e) => set(p.name, typeof p.options![0] === 'number' ? Number(e.target.value) : e.target.value)}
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
  );
}

/** The JSX of the current props, ready to paste. */
export function jsx(name: string, props: Record<string, unknown>): string {
  const attrs: string[] = [];
  let children = '';
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === false || !primitive(v)) continue;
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
