import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier/flat';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const sinAzarNiReloj = 'El cálculo es predecible: mismas respuestas, mismo resultado.';
const sinPantalla = 'El motor no conoce la pantalla ni la red.';

export default defineConfig(
  globalIgnores(['**/dist/**', '**/node_modules/**', '**/coverage/**']),
  js.configs.recommended,
  tseslint.configs.strict,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['herramientas/**', 'pruebas/**', '*.config.{js,ts}'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['pruebas/**/*.ts'],
    rules: { '@typescript-eslint/no-non-null-assertion': 'off' },
  },
  {
    files: ['src/motor/**/*.ts', 'src/contenido/**/*.ts'],
    rules: {
      'no-restricted-globals': [
        'error',
        ...['Date', 'crypto', 'performance'].map((name) => ({ name, message: sinAzarNiReloj })),
        ...['window', 'document', 'fetch', 'localStorage', 'process'].map((name) => ({
          name,
          message: sinPantalla,
        })),
      ],
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: sinAzarNiReloj },
        ...['Date', 'crypto', 'performance'].map((property) => ({
          object: 'globalThis',
          property,
          message: sinAzarNiReloj,
        })),
      ],
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['node:*', 'fs', 'path', 'crypto'], message: sinPantalla }] },
      ],
    },
  },
  {
    files: ['src/interfaz/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
  },
  prettier,
);
