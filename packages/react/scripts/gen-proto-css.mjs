/**
 * Generate src/proto-css.ts — a string bundle of the primitive component CSS.
 *
 * Why this exists: the primitive styles are wrapped in `@layer proto { … }`
 * (so the opt-in DaisyUI bridge can override them, see lib/daisy.ts). The
 * ServiceNow SDK runs every *imported* .css through dart-sass / its asset
 * pipeline, which can't handle the `@layer`-wrapped, out-of-client-dir CSS a
 * published package ships — it bails out and tries to emit the stylesheet as a
 * relative-path asset, which Rollup rejects. So instead of importing these
 * .css files (which would bundle them into dist/index.css), we concatenate
 * them into a plain string and inject it into a <style> tag at runtime
 * (lib/inject-proto.ts), bypassing the SDK's CSS pipeline entirely — the same
 * trick lib/inject-daisyui.ts uses for the DaisyUI + Karuna theme CSS.
 *
 * Run automatically before the package build (see "prebuild" in package.json),
 * or by hand: `node scripts/gen-proto-css.mjs`.
 */

import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const srcDir = join(here, '..', 'src')
const componentsDir = join(srcDir, 'components')

// daisy-layers.css declares `@layer base, proto, utilities;` and must come
// first so the proto layer's position is fixed before any `@layer proto {…}`
// block appears. The component stylesheets follow, in stable alphabetical order.
const files = [
    join(srcDir, 'daisy-layers.css'),
    ...readdirSync(componentsDir)
        .filter((f) => f.endsWith('.css'))
        .sort()
        .map((f) => join(componentsDir, f)),
]

const css = files
    .map((file) => readFileSync(file, 'utf8').trim())
    .join('\n\n')
    .trim()

// Escape for a JS template literal: backslashes, backticks, and ${ sequences.
const escaped = css
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/\$\{/g, '\\${')

const out = `// AUTO-GENERATED — do not edit by hand.
// Source: src/daisy-layers.css + src/components/*.css.
// Regenerate with: node scripts/gen-proto-css.mjs
// Injected at runtime via lib/inject-proto.ts to bypass the SDK's CSS pipeline.

export const protoCss = \`${escaped}\`
`

writeFileSync(join(srcDir, 'proto-css.ts'), out)
console.log(`[gen-proto-css] wrote src/proto-css.ts from ${files.length} files (${css.length} bytes of CSS)`)
