import React from 'react';
import type { UiName, UiProps } from '../contract';
import { useAdapter, useOnComponentError } from '../providers/provider';

type Fallback<K extends UiName> = React.ComponentType<UiProps[K]>;

/**
 * Catches what a library's component throws and draws the flipova one in its place, so that one provider's bug never takes
 * the app down. The error goes to `onComponentError` of <FlipovaProvider> (and, in development, to the console).
 */
class Guard<K extends UiName> extends React.Component<
  {
    name: K;
    provider: string;
    fallback: Fallback<K>;
    props: UiProps[K];
    report: (name: string, provider: string, error: unknown) => void;
    children: React.ReactNode;
  },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    this.props.report(this.props.name, this.props.provider, error);
  }
  render() {
    if (!this.state.failed) return this.props.children;
    const Fallback = this.props.fallback as unknown as React.ComponentType<Record<string, unknown>>;
    return <Fallback {...(this.props.props as Record<string, unknown>)} />;
  }
}

/**
 * A component that renders, at each render, the one the mounted provider offers; `fallback` (flipova's own, passed here so
 * that a bundler only keeps the components an app uses) when it has none or when no provider is mounted.
 */
export function createUi<K extends UiName>(name: K, fallback: Fallback<K>) {
  const Resolved = (props: UiProps[K]) => {
    const adapter = useAdapter();
    const report = useOnComponentError();
    const own = adapter && adapter.name !== 'flipova' ? adapter.components[name] : undefined;
    if (!own)
      return React.createElement(fallback as unknown as React.ComponentType<Record<string, unknown>>, props as never);
    const Own = own as unknown as Fallback<K>;
    return (
      <Guard name={name} provider={adapter!.name} fallback={fallback} props={props} report={report}>
        <Own {...props} />
      </Guard>
    );
  };
  Resolved.displayName = `Ui.${name}`;
  return Resolved;
}
