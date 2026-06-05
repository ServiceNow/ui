import { daisyuiCss } from '../daisyui-css'
import { karunaThemeCss } from '../karuna-theme-css'

/*
 * Injects DaisyUI's stylesheet plus Karuna's theme into <style> tags at runtime.
 *
 * We can't `import` these as .css because the SDK runs every imported .css
 * through dart-sass, which can't parse their compiled CSS (color-mix(), nested
 * @layer, calc(... * n), CSS if()). Injecting the raw strings sidesteps sass —
 * the browser parses them directly.
 *
 *   - DaisyUI provides the component classes (.btn, .badge, …), driven entirely
 *     by theme custom properties.
 *   - Karuna's theme (karuna-theme-css.ts) redefines those custom properties
 *     under [data-theme="light"] so the components render in Karuna's palette.
 *     The proto root carries data-theme="light" (see app.tsx) when DaisyUI is on;
 *     because the theme is unlayered it overrides DaisyUI's default :root theme.
 *
 * Injection is lazy and one-shot: everything is added the first time the toggle
 * is switched on, then left in place (inert when the mapped classes are absent).
 *
 * The cascade-layer order is prepended to the DaisyUI <style> so the precedence
 * base < proto < utilities holds regardless of which stylesheet reaches the DOM
 * first.
 */

const LAYER_ORDER = '@layer base, proto, utilities;\n'

let injected = false

export function ensureDaisyuiStyles(): void {
    if (injected || typeof document === 'undefined') return
    injected = true

    const theme = document.createElement('style')
    theme.id = 'karuna-theme'
    theme.textContent = karunaThemeCss
    document.head.appendChild(theme)

    const daisy = document.createElement('style')
    daisy.id = 'daisyui-css'
    daisy.textContent = LAYER_ORDER + daisyuiCss
    document.head.appendChild(daisy)
}
