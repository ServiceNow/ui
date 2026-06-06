/**
 * Entry component for the showcase UI page. The Showcase itself lives in
 * ./Showcase.tsx and renders every primitive exported by
 * `@servicenow/now-schema-ui-react`. This shell adds the DaisyUI toggle:
 * the library ships its primitives styled with `ds-*` classes, and the
 * optional DaisyUI bridge restyles them to `.btn`/`.input`/… at runtime.
 */
import React from 'react'
import { Switch, setDaisyEnabled, ensureDaisyuiStyles } from '@servicenow/now-schema-ui-react'
import { Showcase } from './Showcase'
import { useMeasuredHeightVar } from './use-measured-height-var'

/** localStorage key the DaisyUI toggle persists to. */
const DAISY_PREF_KEY = 'now-schema-ui:showcase-daisy'

type DaisyTheme = 'light' | 'dark'

function readDaisyPref(): boolean {
    try {
        return localStorage.getItem(DAISY_PREF_KEY) === '1'
    } catch {
        return false
    }
}

function writeDaisyPref(on: boolean): void {
    try {
        localStorage.setItem(DAISY_PREF_KEY, on ? '1' : '0')
    } catch {
        /* private mode / storage disabled — non-fatal */
    }
}

/**
 * Pick the DaisyUI theme (light/dark) to match whatever theme is actually
 * active. The `--ds-*` tokens resolve from the ServiceNow host's `--now-*`
 * variables (or a light fallback when standalone), so we sample the *resolved*
 * surface color, gauge its luminance, and hand DaisyUI the matching Karuna
 * theme so its components don't fight the surrounding chrome.
 */
function resolveDaisyTheme(): DaisyTheme {
    if (typeof document === 'undefined' || !document.body) return 'light'
    const probe = document.createElement('span')
    probe.style.cssText = 'display:none;color:var(--ds-bg-surface)'
    document.body.appendChild(probe)
    const resolved = getComputedStyle(probe).color
    probe.remove()
    const m = resolved.match(/(\d+)[,\s]+(\d+)[,\s]+(\d+)/)
    if (!m) return 'light'
    // Rec. 601 luma; a dark surface (< 128) means we want the dark theme.
    const luma = 0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3])
    return luma < 128 ? 'dark' : 'light'
}

export default function App() {
    const toolbarRef = React.useRef<HTMLDivElement>(null)
    // Publish the toolbar height so the showcase's sticky jump-nav can offset
    // below it (see app.css → .showcase__nav top).
    useMeasuredHeightVar(toolbarRef, '--showcase-toolbar-height')

    const [daisy, setDaisy] = React.useState(readDaisyPref)
    const [daisyTheme, setDaisyTheme] = React.useState<DaisyTheme>('light')

    /**
     * Opt into the DaisyUI bridge. Flipping this on lazily injects DaisyUI's
     * stylesheet (plus the Karuna light/dark themes), sets the module-scope flag
     * that every `cx()` reads, and resolves the theme that matches the active
     * host palette. Toggling it off leaves the stylesheet in place but stops
     * appending the classes, reverting to proto.
     */
    function applyDaisy(next: boolean) {
        if (next) {
            ensureDaisyuiStyles()
            setDaisyTheme(resolveDaisyTheme())
        }
        setDaisyEnabled(next)
    }

    function toggleDaisy(next: boolean) {
        applyDaisy(next)
        setDaisy(next)
        writeDaisyPref(next)
    }

    // Restore the persisted preference on mount. Runs once; the toggle handles
    // every later change. (Module-scope `setDaisyEnabled` needs a re-render to
    // reach `cx`, which the `setDaisyTheme` state update above provides.)
    React.useEffect(() => {
        if (daisy) applyDaisy(true)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // Drive the DaisyUI/Karuna theme from <html> rather than a wrapper, so it
    // also reaches Radix portals — Select/Dialog/Popover/Menu/Tooltip render
    // outside this subtree.
    React.useEffect(() => {
        const root = document.documentElement
        if (daisy) root.setAttribute('data-theme', daisyTheme)
        else root.removeAttribute('data-theme')
        return () => root.removeAttribute('data-theme')
    }, [daisy, daisyTheme])

    return (
        <>
            <div className="showcase-toolbar" ref={toolbarRef}>
                <Switch label="DaisyUI" checked={daisy} onCheckedChange={toggleDaisy} />
            </div>
            <Showcase />
        </>
    )
}
