import { useEffect, useState } from 'react'
import { HashRouter, Routes, Route, Navigate, useNavigate, useParams } from 'react-router-dom'
import {
    NowList,
    NowSchemaForm,
    Button,
    Switch,
    ensureDaisyuiStyles,
    setDaisyEnabled,
    type ListRecord,
} from '@servicenow/now-schema-ui-react'

/**
 * List → form drill-down, with hash routing.
 *
 *   - `#/` — the list page for the default table (`incident`).
 *   - `#/list/:table` — the list page for any table; <NowList table=…>
 *     fetches that table's records and renders them as a Workspace-style
 *     list, auto-deriving its columns from the list layout.
 *   - `#/record/:table/:sysId` — the record page. Clicking a row navigates
 *     here; <NowSchemaForm table=… sysId=…> loads that record's schema +
 *     values and saves back to the instance on submit. Deep-linkable: the
 *     table + sys_id live in the URL, so the page stands on its own.
 *
 * The table is driven entirely by the route — there's no table/columns input.
 *
 * Hash routing (`HashRouter`) keeps the whole route in the URL fragment, so
 * it works when served from a path the server doesn't own (the ServiceNow
 * page) without any server-side rewrite config.
 *
 * The whole shell is built from the library's own primitives (Button, Switch)
 * so it themes off the same `--ds-*` tokens as the list and form. A DaisyUI
 * toggle in the toolbar opts the primitives into the DaisyUI/Karuna styling
 * bridge (see the daisy helpers below).
 */

const DEFAULT_TABLE = 'incident'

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
 * — titles, borders, code chips — is light or dark depending on the host.
 * We sample the *resolved* surface color and gauge its luminance, then hand
 * DaisyUI the matching Karuna theme so its components don't fight the chrome.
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

    // Drive the DaisyUI/Karuna theme from <html> rather than the .lf wrapper, so
    // it also reaches Radix portals (Select panels, menus) that render at <body>
    // and whose daisy-fixes rules are scoped to `[data-theme] …`.
    useEffect(() => {
        const root = document.documentElement
        if (daisy) root.setAttribute('data-theme', daisyTheme)
        else root.removeAttribute('data-theme')
        return () => root.removeAttribute('data-theme')
    }, [daisy, daisyTheme])

    return (
        <HashRouter>
            <div className="lf-toolbar">
                <Switch label="DaisyUI" checked={daisy} onCheckedChange={toggleDaisy} />
            </div>
            <Routes>
                <Route path="/" element={<ListPage />} />
                <Route path="/list/:table" element={<ListPage />} />
                <Route path="/record/:table/:sysId" element={<RecordPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </HashRouter>
    )
}

/** `#/` and `#/list/:table` — browse a table and drill into a row. */
function ListPage() {
    const navigate = useNavigate()
    const { table = DEFAULT_TABLE } = useParams()

    return (
        <main className="lf">
            <header className="lf__header">
                <h1 className="lf__title">List → form</h1>
                <p className="lf__subtitle">
                    Browse <code>{table}</code> with <code>&lt;NowList&gt;</code>, then pick a row to
                    edit it in a <code>&lt;NowSchemaForm&gt;</code>.
                </p>
            </header>

            <NowList
                key={table}
                table={table}
                defaultLimit={10}
                emptyMessage={`No records in ${table}.`}
                onRowClick={(record: ListRecord) =>
                    navigate(`/record/${encodeURIComponent(table)}/${record.sysId}`)
                }
            />
        </main>
    )
}

/** `#/record/:table/:sysId` — edit a single record. Deep-linkable. */
function RecordPage() {
    const navigate = useNavigate()
    const { table = '', sysId = '' } = useParams()

    return (
        <main className="lf">
            <div className="lf__bar">
                <Button
                    variant="secondary"
                    onClick={() => navigate(`/list/${encodeURIComponent(table)}`)}
                >
                    ← Back to list
                </Button>
                <span className="lf__crumb">
                    <code>{table}</code> · <code>{sysId}</code>
                </span>
            </div>
            <div className='form-container'>
                <NowSchemaForm table={table} sysId={sysId} />
            </div>
        </main>
    )
}
