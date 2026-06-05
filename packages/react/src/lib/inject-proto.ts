import { protoCss } from '../proto-css'

/*
 * Injects the primitive component styles (the `@layer proto` bundle generated
 * by scripts/gen-proto-css.mjs) into a <style> tag at runtime.
 *
 * These styles are NOT imported as .css — the ServiceNow SDK runs imported
 * stylesheets through dart-sass / its asset pipeline, which can't handle the
 * `@layer`-wrapped CSS a published package ships from outside the consumer's
 * client dir (it bails and tries to emit a relative-path asset, which Rollup
 * rejects). Injecting the raw string sidesteps that pipeline — the browser
 * parses it directly. Same approach as ensureDaisyuiStyles (see inject-daisyui).
 *
 * Called once on package import (side effect in ../index.ts). Idempotent and
 * a no-op when there's no document (SSR / non-browser).
 */

let injected = false

export function ensureProtoStyles(): void {
    if (injected || typeof document === 'undefined') return
    injected = true

    const style = document.createElement('style')
    style.id = 'now-schema-ui-proto'
    style.textContent = protoCss
    document.head.appendChild(style)
}
