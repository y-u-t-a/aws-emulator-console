// @ts-check
import js from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    ignores: ['.output', '.nitro', 'node_modules', 'test-results', 'playwright-report', 'data'],
  },
  js.configs.recommended,
  tseslint.configs.recommended,
  stylistic.configs.customize({
    commaDangle: 'always-multiline',
    braceStyle: '1tbs',
    jsx: true,
  }),
  {
    files: ['app/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat['recommended-latest']],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: ['server/**/*.ts', 'tests/**/*.ts', '*.config.{ts,mjs}'],
    languageOptions: {
      globals: globals.node,
    },
  },
)
