import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores(['.next/**', '.local/**', 'prototype/**', 'src/payload-types.ts', 'src/migrations/**', '**/importMap.js', 'next-env.d.ts']),
])
