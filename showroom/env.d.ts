/// <reference types="vite/client" />

// The showroom is the only code that talks to react-dom and react-native-web directly (the components go through
// react-native); neither ships types here, so the two calls it makes are declared.
declare module 'react-dom/client' {
  import type { ReactNode } from 'react';
  export function createRoot(element: Element): { render(node: ReactNode): void };
}
declare module 'react-native-web';
