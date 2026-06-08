import { useState } from 'react'
import {
    NowList,
    Button,
    Badge,
    type BadgeTone,
    type ListRecord,
    type NowListColumn,
} from '@servicenow/now-schema-ui-react'
import IncidentFormDialog from './components/IncidentFormDialog'
import DeleteIncidentButton from './components/DeleteIncidentButton'
import './app.css'

/**
 * Incident Response Manager.
 *
 * The list is driven by <NowList> (table mode — it fetches its own `incident`
 * rows). Clicking a row opens an edit modal; the header button opens a create
 * modal. Both modals render a <NowSchemaForm> restricted to the same handful
 * of fields the original hand-rolled form showed. On save the modal closes and
 * the list re-mounts (via `refreshKey`) to pick up the change.
 *
 * Everything themes off the library's `--ds-*` design tokens, so the chrome
 * matches the list and form whether standalone or inside ServiceNow.
 */

const TABLE = 'incident'

/** Color the state / impact badges the way the original list did. */
const STATE_TONES: Record<string, BadgeTone> = {
    New: 'accent',
    'In Progress': 'positive',
    'On Hold': 'caution',
    Resolved: 'positive',
    Closed: 'neutral',
}
const IMPACT_TONES: Record<string, BadgeTone> = {
    '1 - High': 'negative',
    '2 - Medium': 'caution',
    '3 - Low': 'positive',
}

/** A column whose value renders as a tone-coded <Badge> (like the old list). */
const badgeColumn = (
    field: string,
    label: string,
    tones: Record<string, BadgeTone>,
    width: number
): NowListColumn => ({
    field,
    label,
    width,
    render: (record: ListRecord) => {
        const display = record.fields[field]?.displayValue ?? ''
        return display ? <Badge tone={tones[display] ?? 'neutral'}>{display}</Badge> : null
    },
})

/** Columns matching the original IncidentList (display values, in order). */
const COLUMNS: NowListColumn[] = [
    { field: 'number', label: 'Number', width: 130 },
    { field: 'short_description', label: 'Description' },
    badgeColumn('state', 'State', STATE_TONES, 120),
    badgeColumn('impact', 'Impact', IMPACT_TONES, 120),
    { field: 'opened_at', label: 'Opened', width: 130 },
]

/** Modal target: create a new record, or edit an existing one by sys_id. */
type Editing = { mode: 'create' } | { mode: 'edit'; sysId: string } | null

export default function App() {
    const [editing, setEditing] = useState<Editing>(null)
    // Bump to force <NowList> to re-fetch after a create/edit/delete.
    const [refreshKey, setRefreshKey] = useState(0)

    const refresh = () => setRefreshKey((k) => k + 1)
    const handleSaved = () => {
        setEditing(null)
        refresh()
    }

    // Data columns plus a trailing "Actions" column with per-row edit + delete
    // buttons (edit opens the same modal as clicking the row; delete refreshes
    // the list on success).
    const columns: NowListColumn[] = [
        ...COLUMNS,
        {
            field: 'actions',
            label: 'Actions',
            width: 150,
            sortable: false,
            render: (record: ListRecord) => (
                <div className="im__actions" onClick={(e) => e.stopPropagation()}>
                    <Button
                        variant="secondary"
                        onClick={() => setEditing({ mode: 'edit', sysId: record.sysId })}
                    >
                        Edit
                    </Button>
                    <DeleteIncidentButton sysId={record.sysId} onDeleted={refresh} />
                </div>
            ),
        },
    ]

    return (
        <main className="im">
            <header className="im__header">
                <div>
                    <h1 className="im__title">Incident Response Manager</h1>
                </div>
                <Button onClick={() => setEditing({ mode: 'create' })}>Create New Incident</Button>
            </header>

            <NowList
                key={refreshKey}
                table={TABLE}
                columns={columns}
                defaultSort={{ field: 'opened_at', dir: 'desc' }}
                defaultLimit={10}
                emptyMessage="No incidents found."
                onRowClick={(record: ListRecord) => setEditing({ mode: 'edit', sysId: record.sysId })}
            />

            {editing && (
                <IncidentFormDialog
                    sysId={editing.mode === 'edit' ? editing.sysId : null}
                    onSaved={handleSaved}
                    onClose={() => setEditing(null)}
                />
            )}
        </main>
    )
}
