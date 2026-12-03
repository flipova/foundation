/** Development-only diagnostics: silent in production, where an app must never be slowed or filled with logs by a library. */
declare const __DEV__: boolean | undefined;

let override: boolean | undefined;
/** For tests only: force development (true) or production (false) behaviour, `undefined` to detect it again. */
export const __setDev = (value: boolean | undefined): void => {
  override = value;
};

export const isDev = (): boolean => {
  if (override !== undefined) return override;
  if (typeof __DEV__ !== 'undefined') return !!__DEV__;
  try {
    return typeof process !== 'undefined' && process.env.NODE_ENV !== 'production';
  } catch {
    return false;
  }
};

const seen = new Set<string>();
/** Logs a warning once per key, in development only. */
export function warnOnce(key: string, message: string): void {
  if (!isDev() || seen.has(key)) return;
  seen.add(key);
  console.warn(`[@flipova/foundation] ${message}`);
}
