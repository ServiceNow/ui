import { useEffect, useState } from 'react'
import {
    Card,
    CardHeader,
    CardTitle,
    CardBody,
    Field,
    Input,
    RadioGroup,
    RadioItem,
    Switch,
    ensureDaisyuiStyles,
    setDaisyEnabled,
} from '@servicenow/now-schema-ui-react'
import Default from './variants/Default'
import SchemaFiltered from './variants/SchemaFiltered'
import UiOverrides from './variants/UiOverrides'
import CustomRender from './variants/CustomRender'
import ByoSchema from './variants/ByoSchema'

/**
 * Shell for the demo: one sys_id input, a radio picker for the variant, and
 * a render slot. Each variant is a self-contained file under ./variants/ —
 * open one to see one schema-customization pattern.
 *
 * The shell itself is built from the library's own UI primitives (Card, Field,
 * Input, RadioGroup, Switch) so it demonstrates them alongside the form, and
 * its layout CSS reads from the `--ds-*` design tokens (see app.css) — both
 * the primitives and this chrome re-theme together off the same tokens.
 *
 * Variants are ordered from "use the schema as-is" to "build your own".
 */
type VariantId = 'default' | 'schema-filtered' | 'ui-overrides' | 'custom-render' | 'byo-schema'

/** localStorage key the DaisyUI toggle persists to. */
const DAISY_PREF_KEY = 'now-schema-ui:daisy'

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
 * variables (or a light fallback when standalone), so the surrounding chrome
 * — labels, borders, code chips — is light or dark depending on the host.
 * We sample the *resolved* surface color and gauge its luminance, then hand
 * DaisyUI the matching Karuna theme so its components don't fight the chrome
 * (e.g. a forced-light white card under light-on-dark labels).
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

const VARIANTS: { id: VariantId; label: string; blurb: string }[] = [
    {
        id: 'default',
        label: 'Default',
        blurb: 'Glide schema + record, rendered as-is.',
    },
    {
        id: 'schema-filtered',
        label: 'Selective markup',
        blurb: 'Render only the fields listed in <NowSchemaField> children.',
    },
    {
        id: 'ui-overrides',
        label: 'UI overrides',
        blurb: 'Default mode + per-field <NowSchemaField> tweaks.',
    },
    {
        id: 'custom-render',
        label: 'Custom render',
        blurb: 'Use the `render` prop to fully replace one field.',
    },
    {
        id: 'byo-schema',
        label: 'Bring-your-own schema',
        blurb: 'No Glide call — hand-rolled schema + data.',
    },
]

export default function App() {
    const [sysId, setSysId] = useState('62826bf03710200044e0bfc8bcbe5df1')
    const [variant, setVariant] = useState<VariantId>('default')
    const [daisy, setDaisy] = useState(readDaisyPref)
    const [daisyTheme, setDaisyTheme] = useState<DaisyTheme>('light')

    /**
     * Opt into the DaisyUI bridge. The library ships its primitives styled with
     * `ds-*` classes; flipping this on lazily injects DaisyUI's stylesheet (plus
     * the Karuna light/dark themes), sets the module-scope flag that every `cx()`
     * reads, and resolves the theme that matches the active host palette so the
     * mapped `.btn`/`.input`/… classes render in step with the surrounding
     * chrome. Toggling it off leaves the stylesheet in place but stops appending
     * the classes, reverting to proto.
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
    // reach `cx`, which the `setDaisyTheme` state update below provides.)
    useEffect(() => {
        if (daisy) applyDaisy(true)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // Drive the DaisyUI/Karuna theme from <html> rather than the .example
    // wrapper, so it also reaches Radix portals: the Select panel and menus
    // render at <body>, and the daisy-fixes rules that size + theme them are
    // scoped to `[data-theme] …`. Scoped to the wrapper, those portals escape
    // it (e.g. the Select dropdown renders narrower than its trigger).
    useEffect(() => {
        const root = document.documentElement
        if (daisy) root.setAttribute('data-theme', daisyTheme)
        else root.removeAttribute('data-theme')
        return () => root.removeAttribute('data-theme')
    }, [daisy, daisyTheme])

    return (
        <div className="example">
            <Card raised>
                <CardHeader>
                    <div>
                        <CardTitle>User profile</CardTitle>
                        <p className="example__blurb">
                            Powered by <code>&lt;NowSchemaForm&gt;</code> from{' '}
                            <code>@servicenow/now-schema-ui-react</code>. Enter a user sys_id and
                            pick a variant.
                        </p>
                    </div>
                    <Switch label="DaisyUI" checked={daisy} onCheckedChange={toggleDaisy} />
                </CardHeader>

                <CardBody>
                    <div className="example__section">
                        <Field label="User sys_id" htmlFor="sysId">
                            <Input
                                id="sysId"
                                className="example__mono"
                                value={sysId}
                                onChange={(e) => setSysId(e.target.value)}
                                placeholder="6816f79cc0a8016401c5a33be04be441"
                            />
                        </Field>
                    </div>

                    <div className="example__section">
                        <span className="example__section-label">Variant</span>
                        <RadioGroup
                            value={variant}
                            onValueChange={(v) => setVariant(v as VariantId)}
                        >
                            {VARIANTS.map((v) => (
                                <RadioItem
                                    key={v.id}
                                    value={v.id}
                                    label={
                                        <span className="example__variant-label">
                                            <strong>{v.label}</strong>
                                            <small>{v.blurb}</small>
                                        </span>
                                    }
                                />
                            ))}
                        </RadioGroup>
                    </div>

                    <div className="example__form-host">
                        {variant === 'byo-schema' ? (
                            // BYO schema doesn't need a sys_id.
                            <ByoSchema sysId={sysId} />
                        ) : sysId ? (
                            <>
                                {variant === 'default' && <Default sysId={sysId} />}
                                {variant === 'schema-filtered' && <SchemaFiltered sysId={sysId} />}
                                {variant === 'ui-overrides' && <UiOverrides sysId={sysId} />}
                                {variant === 'custom-render' && <CustomRender sysId={sysId} />}
                            </>
                        ) : (
                            <p className="example__hint">Enter a user sys_id to load the profile.</p>
                        )}
                    </div>
                </CardBody>
            </Card>
        </div>
    )
}
