import { defineConfig } from 'tsup'

/**
 * Build pipeline for `now-schema-ui`.
 *
 * Outputs to `dist/`:
 *   - index.js   — ESM bundle. @jsonforms/* is inlined; only react / react-dom
 *                  are left as externals (the consumer brings their own).
 *   - index.d.ts — type declarations. JSONForms types are inlined too via
 *                  dts.resolve, so consumers don't need @jsonforms installed
 *                  to type-check usage.
 *   - index.css  — emitted automatically by esbuild from `import './Form.css'`
 *                  inside the source. Consumer imports it via
 *                  `import 'now-schema-ui/style.css'`.
 */
export default defineConfig({
    entry: ['src/index.ts'],
    format: ['esm'],
    dts: {
        resolve: [
            '@jsonforms/core',
            '@jsonforms/react',
            '@jsonforms/vanilla-renderers',
        ],
    },
    sourcemap: true,
    clean: true,
    external: ['react', 'react-dom'],
})
