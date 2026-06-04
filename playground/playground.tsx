/**
 * @servicenow/now-schema-ui playground.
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
 * Table-mode presets: the user's JSX uses `<NowSchemaForm table sysId>`
 * (mirroring the example variants). The playground can't actually fetch
 * from Glide, so a small wrapper intercepts the table prop and substitutes
 * the editor's stubbed values at render time. The Schema/UI/Data editors
 * are disabled in this mode to mirror the real behavior (where they'd be
 * auto-fetched).
 *
 * Run from the workspace root:
 *     pnpm playground
 */

import React, { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import * as Babel from '@babel/standalone'
import { NowSchemaForm, NowSchemaField } from '@servicenow/now-schema-ui-react'
import '@servicenow/now-schema-ui-react/style.css'
import pkg from './package.json'
import { PRESETS, PRESET_GROUPS, type Preset } from './presets'

const VERSION = pkg.version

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

function loadPreset(p: Preset) {
    return {
        schemaText: stringify(p.schema),
        uiText: stringify(p.ui),
        dataText: stringify(p.data),
        jsxText: p.jsx,
    }
}

function App() {
    const initial = loadPreset(PRESETS['default'])
    const [presetId, setPresetId] = useState('default')
    const [schemaText, setSchemaText] = useState(initial.schemaText)
    const [uiText, setUiText] = useState(initial.uiText)
    const [dataText, setDataText] = useState(initial.dataText)
    const [jsxText, setJsxText] = useState(initial.jsxText)

    const schema = useLiveJson<any>(schemaText, PRESETS['default'].schema)
    const ui = useLiveJson<any>(uiText, PRESETS['default'].ui)
    const data = useLiveJson<Record<string, unknown>>(
        dataText,
        PRESETS['default'].data as Record<string, unknown>
    )

    const setData = useCallback(
        (next: Record<string, unknown>) => setDataText(stringify(next)),
        []
    )

    const mode = PRESETS[presetId]?.mode ?? 'schema'
    const tableModeActive = mode === 'table'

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
     * When the user writes `<NowSchemaForm table="..." sysId="...">`, we drop
     * the table/sysId props and substitute schema/ui/data from the playground
     * state — so table-mode JSX renders without an actual Glide round-trip.
     */
    const PlaygroundForm = useMemo(() => {
        const Component = (props: Record<string, unknown>) => {
            if (typeof props.table === 'string' && props.table) {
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
                            (onSubmit as ((d: Record<string, unknown>) => void) | undefined) ??
                            ((d) => console.log('[playground] Save (mocked):', d))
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

    const preview = useLiveJsx(jsxText, {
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
                {tableModeActive && (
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

const host = document.getElementById('app')
if (!host) throw new Error('#app not found')
createRoot(host).render(<App />)
