/**
 * @servicenow/now-schema-ui playground — reusable App component.
 *
 * 3-column × 3-row grid:
 *   - Col 1: preset sidebar (grouped by adapter)
 *   - Col 2: Schema / UI Schema / Data JSON editors (rows 1-3)
 *   - Col 3: JSX editor (row 1) + Result (rows 2-3)
 *
 * The JSX editor is transpiled via @babel/standalone and evaluated in a
 * scope containing React, NowSchemaForm, NowSchemaField, and the parsed
 * schema/ui/data/setData from the JSON editors.
 *
 * Table-mode presets — JSX uses `<NowSchemaForm table sysId>`. Behavior
 * depends on context:
 *
 *   - Inside a ServiceNow page (window.g_ck present): real fetch via the
 *     React adapter's Glide loader. JSON editors hidden; banner suppressed.
 *   - Outside (GitHub Pages / dev): a small wrapper intercepts the table
 *     prop and substitutes schema/ui/data from the JSON editors. Banner
 *     shows the data is stubbed.
 *
 * Used by both the standalone GitHub Pages build (`playground.tsx` as the
 * esbuild entry) and `examples/playground-app/` (now-sdk UI page that
 * mounts this component inside ServiceNow).
 */

import React, { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as Babel from '@babel/standalone'
import { NowSchemaForm, NowSchemaField } from '@servicenow/now-schema-ui-react'
import '@servicenow/now-schema-ui-react/style.css'
import './chrome.css'
import pkg from '../../package.json'
import { PRESETS, PRESET_GROUPS, type Preset } from './presets'

const VERSION = pkg.version

/**
 * True when running inside a ServiceNow page (X-UserToken available). Used
 * to decide whether table-mode JSX should actually hit the instance or
 * mock-substitute from the editor state.
 */
function hasInstanceContext(): boolean {
    return (
        typeof window !== 'undefined' &&
        typeof (window as { g_ck?: unknown }).g_ck === 'string' &&
        ((window as { g_ck?: string }).g_ck ?? '').length > 0
    )
}

type ParseResult<T> = { value: T; error?: string }

/**
 * Parse a JSON text input, falling back to the last successfully-parsed value
 * when the text is currently invalid. Lets the preview stay stable as the
 * user types intermediate, malformed states.
 */
function useLiveJson<T>(text: string, fallback: T): ParseResult<T> {
    const lastGood = useRef<T>(fallback)
    return useMemo(() => {
        try {
            const v = JSON.parse(text) as T
            lastGood.current = v
            return { value: v }
        } catch (e) {
            return {
                value: lastGood.current,
                error: e instanceof Error ? e.message : String(e),
            }
        }
    }, [text])
}

/**
 * Transpile + evaluate user JSX with a scope of injected variables. Same
 * stability dance as useLiveJson: invalid code keeps the previous good
 * element so the preview doesn't strobe to empty mid-edit.
 */
function useLiveJsx(text: string, scope: Record<string, unknown>): ParseResult<ReactNode> {
    const lastGood = useRef<ReactNode>(null)
    return useMemo(() => {
        try {
            const wrapped = `return (${text});`
            const transpiled =
                Babel.transform(wrapped, {
                    presets: ['react'],
                    filename: 'playground.jsx',
                    parserOpts: { allowReturnOutsideFunction: true },
                }).code ?? ''
            const keys = Object.keys(scope)
            const values = Object.values(scope)
            // eslint-disable-next-line @typescript-eslint/no-implied-eval
            const fn = new Function(...keys, transpiled)
            const result = fn(...values) as ReactNode
            lastGood.current = result
            return { value: result }
        } catch (e) {
            return {
                value: lastGood.current,
                error: e instanceof Error ? e.message : String(e),
            }
        }
        // We intentionally re-run on every scope change.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [text, ...Object.values(scope)])
}

function stringify(value: unknown): string {
    return JSON.stringify(value, null, 2)
}

/**
 * Returns `value` after it's been stable for `delay` ms. Used to delay
 * re-parsing the editor text on every keystroke — debounces both expensive
 * recomputation (JSX → React tree) and downstream side-effects (the form's
 * Glide fetch when running with a live instance).
 */
function useDebounced<T>(value: T, delay = 250): T {
    const [debounced, setDebounced] = useState(value)
    useEffect(() => {
        const t = setTimeout(() => setDebounced(value), delay)
        return () => clearTimeout(t)
    }, [value, delay])
    return debounced
}

function loadPreset(p: Preset) {
    return {
        schemaText: stringify(p.schema),
        uiText: stringify(p.ui),
        dataText: stringify(p.data),
        jsxText: p.jsx,
    }
}

export default function App() {
    const initial = loadPreset(PRESETS['default'])
    const [presetId, setPresetId] = useState('default')
    const [schemaText, setSchemaText] = useState(initial.schemaText)
    const [uiText, setUiText] = useState(initial.uiText)
    const [dataText, setDataText] = useState(initial.dataText)
    const [jsxText, setJsxText] = useState(initial.jsxText)

    // Debounce all editor inputs so we don't re-parse JSON / re-evaluate JSX /
    // re-trigger Glide fetches on every keystroke. The textareas update
    // instantly (state above stays current); only the downstream consumers
    // (parsers, JSX evaluator, form fetch) see the delayed value.
    const debouncedSchemaText = useDebounced(schemaText)
    const debouncedUiText = useDebounced(uiText)
    const debouncedDataText = useDebounced(dataText)
    const debouncedJsxText = useDebounced(jsxText)

    const schema = useLiveJson<any>(debouncedSchemaText, PRESETS['default'].schema)
    const ui = useLiveJson<any>(debouncedUiText, PRESETS['default'].ui)
    const data = useLiveJson<Record<string, unknown>>(
        debouncedDataText,
        PRESETS['default'].data as Record<string, unknown>
    )

    const setData = useCallback(
        (next: Record<string, unknown>) => setDataText(stringify(next)),
        []
    )

    const mode = PRESETS[presetId]?.mode ?? 'schema'
    const tableModeActive = mode === 'table'

    // When running inside a ServiceNow page, table-mode JSX fetches real
    // data. When standalone (no g_ck), we substitute editor state.
    const liveInstance = hasInstanceContext()
    const mockTableMode = tableModeActive && !liveInstance

    /**
     * Mutable holder of the latest schema/ui/data/setData. The
     * PlaygroundForm wrapper reads from here so its own identity stays
     * stable across re-renders — otherwise React would unmount/remount the
     * rendered form on every keystroke and inputs would lose focus.
     */
    const stateRef = useRef({ schema: schema.value, ui: ui.value, data: data.value, setData })
    stateRef.current = { schema: schema.value, ui: ui.value, data: data.value, setData }

    /**
     * Stable wrapper that replaces `NowSchemaForm` in the user's JSX scope.
     *
     * - With an instance (`g_ck` available): passthrough — the real form's
     *   table-mode path makes a real GraphQL call.
     * - Without an instance: when `table` prop is set, drop table/sysId and
     *   substitute schema/ui/data from the playground state.
     */
    const PlaygroundForm = useMemo(() => {
        const Component = (props: Record<string, unknown>) => {
            if (typeof props.table === 'string' && props.table && !hasInstanceContext()) {
                const {
                    table: _t,
                    sysId: _s,
                    schema: _userSchema,
                    ui: _userUi,
                    data: _userData,
                    onChange: _userOnChange,
                    onSubmit,
                    ...rest
                } = props
                const { schema, ui, data, setData } = stateRef.current
                return (
                    <NowSchemaForm
                        schema={schema}
                        ui={ui}
                        data={data}
                        onChange={setData}
                        onSubmit={
                            (onSubmit as
                                | ((e: { data: Record<string, unknown>; preventDefault: () => void }) => void | Promise<void>)
                                | undefined) ??
                            (({ data: d }) => console.log('[playground] Save (mocked):', d))
                        }
                        {...(rest as any)}
                    />
                )
            }
            return <NowSchemaForm {...(props as any)} />
        }
        Component.displayName = 'PlaygroundNowSchemaForm'
        return Component
        // Intentionally empty — identity must never change.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const preview = useLiveJsx(debouncedJsxText, {
        React,
        NowSchemaForm: PlaygroundForm,
        NowSchemaField,
        schema: schema.value,
        ui: ui.value,
        data: data.value,
        setData,
    })

    function switchPreset(id: string) {
        const p = PRESETS[id]
        if (!p) return
        const next = loadPreset(p)
        setPresetId(id)
        setSchemaText(next.schemaText)
        setUiText(next.uiText)
        setDataText(next.dataText)
        setJsxText(next.jsxText)
    }

    return (
        <div className="page">
            <header className="header">
                <h1>
                    @servicenow/now-schema-ui playground
                    <span className="header__version">v{VERSION}</span>
                </h1>
                {mockTableMode && (
                    <span className="header__banner">
                        Using stubbed sys_user data (playground can't reach Glide).
                    </span>
                )}
            </header>

            <div className={`grid grid--${mode}`}>
                <aside className="sidebar">
                    {PRESET_GROUPS.map((group) => {
                        const byMode: Array<{
                            mode: 'table' | 'schema'
                            label: string
                            entries: Array<[string, Preset]>
                        }> = [
                            {
                                mode: 'table',
                                label: 'Table form',
                                entries: Object.entries(group.presets).filter(
                                    ([, p]) => p.mode === 'table'
                                ),
                            },
                            {
                                mode: 'schema',
                                label: 'Schema mode',
                                entries: Object.entries(group.presets).filter(
                                    ([, p]) => p.mode === 'schema'
                                ),
                            },
                        ]
                        return (
                            <div key={group.adapter} className="sidebar__group">
                                <h3 className="sidebar__heading">{group.adapter}</h3>
                                {byMode.map(
                                    ({ mode, label, entries }) =>
                                        entries.length > 0 && (
                                            <details
                                                key={mode}
                                                className="sidebar__mode"
                                                open
                                            >
                                                <summary className="sidebar__mode-summary">
                                                    {label}
                                                </summary>
                                                <ul className="sidebar__list">
                                                    {entries.map(([id, p]) => (
                                                        <li key={id}>
                                                            <button
                                                                type="button"
                                                                className={`sidebar__item${
                                                                    id === presetId
                                                                        ? ' sidebar__item--active'
                                                                        : ''
                                                                }`}
                                                                onClick={() => switchPreset(id)}
                                                            >
                                                                {p.label}
                                                            </button>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </details>
                                        )
                                )}
                            </div>
                        )
                    })}
                </aside>

                {!tableModeActive && (
                    <>
                        <div className="cell cell--schema">
                            <Editor
                                title="JSON Schema"
                                text={schemaText}
                                onChange={setSchemaText}
                                error={schema.error}
                            />
                        </div>
                        <div className="cell cell--ui">
                            <Editor
                                title="UI Schema"
                                text={uiText}
                                onChange={setUiText}
                                error={ui.error}
                            />
                        </div>
                        <div className="cell cell--data">
                            <Editor
                                title="Data"
                                text={dataText}
                                onChange={setDataText}
                                error={data.error}
                            />
                        </div>
                    </>
                )}
                <div className="cell cell--jsx">
                    <Editor
                        title="JSX"
                        text={jsxText}
                        onChange={setJsxText}
                        error={preview.error}
                        language="jsx"
                    />
                </div>
                <div className="cell cell--result">
                    <div className="result__header">
                        <h2>Result</h2>
                    </div>
                    <div className="result__box">{preview.value}</div>
                </div>
            </div>
        </div>
    )
}

function Editor({
    title,
    text,
    onChange,
    error,
    language,
}: {
    title: string
    text: string
    onChange: (s: string) => void
    error?: string
    language?: 'json' | 'jsx'
}) {
    return (
        <div className="editor">
            <div className="editor__header">
                <h2>{title}</h2>
                {error && <span className="editor__error">⚠ {error}</span>}
            </div>
            <textarea
                spellCheck={false}
                value={text}
                onChange={(e) => onChange(e.target.value)}
                className={`editor__textarea editor__textarea--${language ?? 'json'}${error ? ' editor__textarea--invalid' : ''}`}
            />
        </div>
    )
}
