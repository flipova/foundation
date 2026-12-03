/**
 * react-native-web, with two additions for code written for React Native:
 *  - the native-only exports a bundler that checks exports would refuse (the unit tests just get `undefined`);
 *  - `className` on the core components: gluestack and reusables style with Tailwind classes, which NativeWind turns
 *    into styles on a phone. On the web the showroom compiles the same classes with Tailwind and puts them on the DOM
 *    node, so the two libraries look like they do in an app. The rest of the libraries style with their own props.
 */
import React, { forwardRef, useLayoutEffect, useRef } from 'react';
import * as RNW from 'react-native-web';

export * from 'react-native-web';
export const InputAccessoryView = (_props: { nativeID?: string; children?: unknown }) => null;

function withClassName<P extends object>(Base: React.ComponentType<P>, name: string) {
  const Wrapped = forwardRef<unknown, P & { className?: string }>(function Bridged({ className, ...rest }, ref) {
    const node = useRef<{ classList?: DOMTokenList } | null>(null);
    useLayoutEffect(() => {
      const classes = String(className ?? '')
        .split(/\s+/)
        .filter(Boolean);
      if (classes.length) node.current?.classList?.add(...classes);
    });
    return (
      <Base
        {...(rest as unknown as P)}
        ref={(el: { classList?: DOMTokenList } | null) => {
          node.current = el;
          if (typeof ref === 'function') ref(el);
          else if (ref) (ref as React.MutableRefObject<unknown>).current = el;
        }}
      />
    );
  });
  Wrapped.displayName = name;
  return Wrapped;
}

export const View = withClassName(RNW.View as React.ComponentType<object>, 'View');
export const Text = withClassName(RNW.Text as React.ComponentType<object>, 'Text');
export const Pressable = withClassName(RNW.Pressable as React.ComponentType<object>, 'Pressable');
export const ScrollView = withClassName(RNW.ScrollView as React.ComponentType<object>, 'ScrollView');
export const TextInput = withClassName(RNW.TextInput as React.ComponentType<object>, 'TextInput');
export const Image = withClassName(RNW.Image as React.ComponentType<object>, 'Image');
export const ActivityIndicator = withClassName(
  RNW.ActivityIndicator as React.ComponentType<object>,
  'ActivityIndicator',
);
