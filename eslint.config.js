import js from '@eslint/js'
import ts from 'typescript-eslint'
import globals from 'globals'
export default [
  ...ts.configs.recommended,
  {
    files: ['src/**/*.{tsx,ts}'],
    languageOptions: { globals: globals.browser },
    rules: {
      ...js.configs.recommended.rules,
      'no-undef': 'off',
      'no-unused-vars': 'off',
    },
  },
]
