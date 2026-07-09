import nextConfig from 'eslint-config-next'

export default [
  ...nextConfig,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      'prefer-const': 'warn',
    },
  },
  {
    ignores: ['.next/**', 'out/**', 'dist/**', 'node_modules/**'],
  },
]
