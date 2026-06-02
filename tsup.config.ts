import { defineConfig } from 'tsup'

/**
 * Build pipeline for `now-schema-ui`.
 *
 * Two entry points → two bundles. The default entry registers the form
 * element + widget catalog and emits the stylesheet; the `glide` entry is
 * loaded only when consumers reach for the Glide loaders.
 *
 *   dist/index.js   — form element + widgets (the side-effecting bundle)
 *   dist/index.d.ts
 *   dist/index.css  — emitted from Form.css imported by src/index.ts
 *   dist/glide.js   — Glide loader module (now-schema-ui/glide)
 *   dist/glide.d.ts
 */
export default defineConfig({
    entry: {
        index: 'src/index.ts',
        glide: 'src/glide/index.ts',
    },
    format: ['esm'],
    dts: true,
    sourcemap: true,
    clean: true,
})
