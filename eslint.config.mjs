import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  {
    ignores: ['dist/**', 'node_modules/**', 'website/**', 'cli/**', 'scripts/**', 'coverage/**', '*.config.js'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // Dettes du code écrit AVANT la mise en place du lint. Elles restent
    // VISIBLES (elles s'affichent en warning à chaque run CI) mais ne bloquent
    // plus la livraison. On les corrige progressivement, puis on repasse
    // chaque règle en `error` — une par une.
    rules: {
      '@typescript-eslint/ban-ts-comment': 'warn',
      '@typescript-eslint/no-unused-expressions': 'warn',
      'no-empty': 'warn',
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { react, 'react-hooks': reactHooks },
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    settings: { react: { version: 'detect' } },
    rules: {
      ...react.configs.recommended.rules,
      // The two classic rules are errors: a hook called conditionally, or a missing dependency, is a real bug, and the code
      // is clean today, so the CI keeps it that way. The React Compiler rules of v7 stay warnings: they flag patterns the
      // compiler cannot optimise (Reanimated's `shared.value = x` is reported as a mutation, which it is not).
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'react-hooks/immutability': 'warn',
      'react-hooks/refs': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off',
      'no-undef': 'off', // TypeScript s'en charge
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      // Dette : composants anonymes (à nommer).
      'react/display-name': 'warn',
    },
  },
  {
    // `any` is an error in the code this package writes (contract, flipova, unified ui, showroom): they are typed today and stay
    // so. The vendored gluestack catalogue keeps it as a warning, capped by `--max-warnings` in `npm run lint` so that it only goes down.
    files: ['src/contract/**', 'src/providers/flipova/**', 'src/ui/**', 'showroom/**'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: { '@typescript-eslint/no-explicit-any': 'error' },
  },
  {
    // Presets et configs CommonJS du dépôt (showroom/tailwind.config.js, tokens.js, the CLI…).
    files: ['**/*.js', '**/*.cjs'],
    rules: { 'no-undef': 'off' },
  },
  {
    // The Tailwind config is read by Tailwind itself, as CommonJS, and cannot be an ES module.
    files: ['showroom/tailwind.config.js'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  prettier,
);
