import type { A11yNativeProps, TextInputNativeProps } from '../../contract';

const A11Y = [
  'accessibilityRole',
  'accessibilityHint',
  'accessibilityState',
  'accessibilityLiveRegion',
  'accessibilityElementsHidden',
  'importantForAccessibility',
] as const;
const INPUT = [
  'maxLength',
  'autoCapitalize',
  'autoCorrect',
  'autoComplete',
  'autoFocus',
  'keyboardType',
  'inputMode',
  'returnKeyType',
  'textContentType',
  'spellCheck',
  'onSubmitEditing',
] as const;

const pick = (p: Record<string, unknown>, keys: readonly string[]) => {
  const out: Record<string, unknown> = {};
  for (const k of keys) if (p[k] !== undefined) out[k] = p[k];
  return out;
};

/** The accessibility properties given to a component, to pass on to its React Native element as they are. */
export function a11yNative(p: A11yNativeProps): Record<string, unknown> {
  return pick(p as Record<string, unknown>, A11Y);
}

/** The text field properties given to a component (length, keyboard, capitalisation…), to pass on to its TextInput. */
export function inputNative(p: TextInputNativeProps): Record<string, unknown> {
  return pick(p as Record<string, unknown>, INPUT);
}
