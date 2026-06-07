import { staticCss } from '../static-css'

/*
 * Injects the static "base" styles — design tokens (tokens.css), the unlayered
 * DaisyUI corrections (daisy-fixes.css), and the form chrome (Form.css) — into
 * a <style> tag at runtime.
 *
 * These are also bundled into dist/index.css (the `style.css` export) for
 * bundler-based consumers (Vite/webpack). But now-sdk apps can't `import` that
 * stylesheet: it lives outside the consumer's client dir, so the SDK's asset
 * pipeline bails and tries to emit a relative-path asset, which Rollup rejects
 * (see lib/inject-proto.ts for the same trap). Injecting the raw string here
 * sidesteps that pipeline — the browser parses it directly — so every consumer
 * gets styled on import without touching the .css file.
 *
 * Called once on package import (side effect in ../index.ts). Idempotent and a
 * no-op when there's no document (SSR / non-browser).
 */

let injected = false

export function ensureBaseStyles(): void {
    if (injected || typeof document === 'undefined') return
    injected = true

    const style = document.createElement('style')
    style.id = 'now-schema-ui-base'
    style.textContent = staticCss
    document.head.appendChild(style)
}
