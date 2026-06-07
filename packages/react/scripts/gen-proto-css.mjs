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

/** Concatenate a list of CSS files into one trimmed string. */
function bundle(files) {
    return files
        .map((file) => readFileSync(file, 'utf8').trim())
        .join('\n\n')
        .trim()
}

/** Escape for a JS template literal: backslashes, backticks, and ${ sequences. */
function escapeForTemplate(css) {
    return css
        .replace(/\\/g, '\\\\')
        .replace(/`/g, '\\`')
        .replace(/\$\{/g, '\\${')
}

/** Write `src/<name>.ts` exporting `<exportName>` as a CSS string literal. */
function writeCssModule(name, exportName, sourceNote, css) {
    const out = `// AUTO-GENERATED — do not edit by hand.
// Source: ${sourceNote}.
// Regenerate with: node scripts/gen-proto-css.mjs
// Injected at runtime via lib/inject-*.ts to bypass the SDK's CSS pipeline.

export const ${exportName} = \`${escapeForTemplate(css)}\`
`
    writeFileSync(join(srcDir, `${name}.ts`), out)
    console.log(`[gen-proto-css] wrote src/${name}.ts (${css.length} bytes of CSS)`)
}

// proto layer — daisy-layers.css declares `@layer base, proto, utilities;` and
// must come first so the proto layer's position is fixed before any
// `@layer proto {…}` block appears. Component stylesheets follow, in stable
// alphabetical order.
const protoFiles = [
    join(srcDir, 'daisy-layers.css'),
    ...readdirSync(componentsDir)
        .filter((f) => f.endsWith('.css'))
        .sort()
        .map((f) => join(componentsDir, f)),
]
writeCssModule(
    'proto-css',
    'protoCss',
    'src/daisy-layers.css + src/components/*.css',
    bundle(protoFiles)
)

// Static (base) layer — the sass-safe, unlayered CSS that used to ship via
// dist/index.css (the `style.css` export). Importing it from a published
// package's out-of-client-dir path makes the SDK emit a relative-path asset
// that Rollup rejects, so now-sdk consumers inject it at runtime instead
// (lib/inject-static.ts). tokens.css must come first (defines the `--ds-*`
// custom properties the others consume).
const staticFiles = [
    join(srcDir, 'tokens.css'),
    join(srcDir, 'daisy-fixes.css'),
    join(srcDir, 'Form.css'),
]
writeCssModule(
    'static-css',
    'staticCss',
    'src/tokens.css + src/daisy-fixes.css + src/Form.css',
    bundle(staticFiles)
)
