import { HashRouter, Routes, Route, Navigate, useNavigate, useParams } from 'react-router-dom'
import {
    NowList,
    NowSchemaForm,
    Button,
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
 * The whole shell is built from the library's own primitives (Button) so it
 * themes off the same `--ds-*` tokens as the list and form.
 */

const DEFAULT_TABLE = 'incident'

export default function App() {
    return (
        <HashRouter>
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
