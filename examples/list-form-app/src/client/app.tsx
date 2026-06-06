import { useState } from 'react'
import {
    NowList,
    NowSchemaForm,
    Badge,
    Button,
    Field,
    Input,
    type BadgeTone,
    type NowListColumn,
    type ListRecord,
} from '@servicenow/now-schema-ui-react'

/**
 * List → form drill-down.
 *
 *   - The user names a table (and, optionally, the columns to show).
 *   - <NowList table=…> fetches that table's records (via the core Table-API
 *     loader) and renders them as a Workspace-style list.
 *   - Clicking a row selects its sys_id and swaps the list for a
 *     <NowSchemaForm table=… sysId=…>, which loads that record's schema +
 *     values and saves back to the instance on submit.
 *   - "Back to list" clears the selection and returns to the list.
 *
 * The whole shell is built from the library's own primitives (Field, Input,
 * Button) so it themes off the same `--ds-*` tokens as the list and form.
 */

/** "short_description" → "Short description". */
function humanize(field: string): string {
    const spaced = field.replace(/_/g, ' ').trim()
    return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}

/** Map a ServiceNow priority display value ("1 - Critical", …) to a Badge tone. */
function priorityTone(display: string): BadgeTone {
    switch (display.trim()[0]) {
        case '1':
            return 'negative'
        case '2':
            return 'caution'
        case '3':
            return 'accent'
        case '5':
            return 'positive'
        default:
            return 'neutral'
    }
}

/**
 * Build a NowList column for a field name. Most fields render as-is; a few
 * well-known ones get Workspace-style treatment via the `render` escape hatch
 * — here, `priority` becomes a coloured Badge. Wider default width for
 * description-like fields so they wrap rather than stretch the table.
 */
function makeColumn(field: string): NowListColumn {
    const column: NowListColumn = { field, label: humanize(field) }
    if (/description/.test(field)) column.width = 280
    if (field === 'priority') {
        column.width = 130
        column.render = (record) => {
            const display = record.fields[field]?.displayValue || record.fields[field]?.value || ''
            return display ? <Badge tone={priorityTone(display)}>{display}</Badge> : ''
        }
    }
    return column
}

/** Parse the comma-separated columns input into NowList columns. */
function parseColumns(spec: string): NowListColumn[] {
    return spec
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map(makeColumn)
}

const DEFAULT_TABLE = 'incident'
const DEFAULT_COLUMNS = 'number,short_description,priority,state,sys_updated_on'

export default function App() {
    // Draft inputs (edited freely) vs. committed values (drive the fetch).
    const [tableDraft, setTableDraft] = useState(DEFAULT_TABLE)
    const [columnsDraft, setColumnsDraft] = useState(DEFAULT_COLUMNS)
    const [committed, setCommitted] = useState({ table: DEFAULT_TABLE, columns: DEFAULT_COLUMNS })
    const [selectedSysId, setSelectedSysId] = useState<string | null>(null)

    function load() {
        setSelectedSysId(null)
        setCommitted({ table: tableDraft.trim(), columns: columnsDraft })
    }

    // ── Form view: a selected row drills into its record. ──
    if (selectedSysId) {
        return (
            <main className="lf">
                <div className="lf__bar">
                    <Button variant="secondary" onClick={() => setSelectedSysId(null)}>
                        ← Back to list
                    </Button>
                    <span className="lf__crumb">
                        <code>{committed.table}</code> · <code>{selectedSysId}</code>
                    </span>
                </div>
                <NowSchemaForm table={committed.table} sysId={selectedSysId} />
            </main>
        )
    }

    // ── List view: browse the table. ──
    const columns = parseColumns(committed.columns)

    return (
        <main className="lf">
            <header className="lf__header">
                <h1 className="lf__title">List → form</h1>
                <p className="lf__subtitle">
                    Browse a table with <code>&lt;NowList&gt;</code>, then pick a row to edit it in a{' '}
                    <code>&lt;NowSchemaForm&gt;</code>.
                </p>
            </header>

            <form
                className="lf__controls"
                onSubmit={(e) => {
                    e.preventDefault()
                    load()
                }}
            >
                <Field label="Table" htmlFor="lf-table">
                    <Input
                        id="lf-table"
                        value={tableDraft}
                        onChange={(e) => setTableDraft(e.currentTarget.value)}
                        placeholder="incident"
                    />
                </Field>
                <Field label="Columns" htmlFor="lf-cols">
                    <Input
                        id="lf-cols"
                        value={columnsDraft}
                        onChange={(e) => setColumnsDraft(e.currentTarget.value)}
                        placeholder="comma-separated field names"
                    />
                </Field>
                <Button type="submit">Load</Button>
            </form>

            {committed.table ? (
                <NowList
                    key={`${committed.table}|${committed.columns}`}
                    table={committed.table}
                    columns={columns}
                    defaultLimit={10}
                    defaultSort={{ field: 'sys_updated_on', dir: 'desc' }}
                    emptyMessage={`No records in ${committed.table}.`}
                    onRowClick={(record: ListRecord) => setSelectedSysId(record.sysId)}
                />
            ) : (
                <p className="lf__hint">Enter a table name and choose Load to list its records.</p>
            )}
        </main>
    )
}
