import { dirname } from 'path'
import { fileURLToPath } from 'url'
import { FlatCompat } from '@eslint/eslintrc'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const compat = new FlatCompat({
  baseDirectory: __dirname,
})

export default [
  ...compat.extends('next/core-web-vitals'),
  ...compat.extends('next/typescript').map(c => ({
    ...c,
    rules: {
      ...c.rules,
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  })),
  {
    rules: {
      'prefer-const': 'warn',
    },
  },
  {
    ignores: ['.next/**', 'out/**', 'dist/**', 'node_modules/**'],
  },
]
