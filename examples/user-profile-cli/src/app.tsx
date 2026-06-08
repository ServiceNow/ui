import { useState } from 'react'
import { Box, Text, useApp, useInput, useStdin } from 'ink'
import LiveList from './variants/LiveList'
import LiveTable from './variants/LiveTable'
import type { Connection } from './connect'

/**
 * Shell for the terminal demo: browse a table's records with <NowList>, then
 * drill into a row to edit it in a <NowSchemaForm>. The Ink mirror of the
 * web `list-form-app`.
 *
 *   - List view  — the table's records. ↑/↓ move, ←/→ page, Enter opens a row.
 *   - Record view — the selected record in the form. Esc returns to the list.
 *
 * Runs live against a connected instance; if the startup connection failed,
 * the list view shows why.
 */
export type AppProps = {
    connection?: Connection
    connectError?: string
    table: string
    /** Optional deep-link: open straight into this record instead of the list. */
    sysId?: string
}

export default function App({ connection, connectError, table, sysId }: AppProps) {
    const { exit } = useApp()
    // `stdin.isTTY` is `undefined` (not `false`) without a TTY; coerce so the
    // input hook stays inactive instead of trying to enable raw mode.
    const isRawModeSupported = Boolean(useStdin().isRawModeSupported)
    // null shows the list; a sys_id shows that record in the form. Seeded from
    // --sys-id when given.
    const [recordSysId, setRecordSysId] = useState<string | null>(sysId ?? null)
    // True while the list owns the keyboard for a modal sub-mode (sort / page
    // size). Esc closes that sub-mode there, so the app must not also quit on it.
    const [listBusy, setListBusy] = useState(false)

    useInput(
        (input, key) => {
            // On the list, Esc / q quit — unless the list is in a sub-mode,
            // where Esc just closes it. (In the record form, Esc is owned by
            // the form — it leaves edit mode, then exits back to the list via
            // onExit; the app must not also act on it.) Ctrl+C always quits.
            if (!recordSysId && !listBusy && (key.escape || input === 'q')) exit()
        },
        { isActive: isRawModeSupported }
    )

    const heading = recordSysId ? `${table} · ${recordSysId}` : table

    return (
        <Box flexDirection="column">
            <Text bold>User profile — now-schema-ui (Ink)</Text>
            <Text dimColor>Powered by &lt;NowList&gt; + &lt;NowSchemaForm&gt; from @servicenow/now-schema-ui-ink</Text>
            {connection ? (
                <Text color="green">
                    ● connected: {connection.alias} ({connection.instanceUrl})
                </Text>
            ) : (
                <Text color="yellow">○ offline {connectError ? `— ${connectError}` : ''}</Text>
            )}
            <Box marginTop={1}>
                <Text bold color="cyan">
                    {heading}
                </Text>
            </Box>

            <Box marginTop={1}>
                {recordSysId ? (
                    <LiveTable
                        table={table}
                        sysId={recordSysId}
                        connection={connection}
                        connectError={connectError}
                        onExit={() => setRecordSysId(null)}
                    />
                ) : (
                    <LiveList
                        table={table}
                        connection={connection}
                        connectError={connectError}
                        onOpen={setRecordSysId}
                        onBusyChange={setListBusy}
                    />
                )}
            </Box>

            {recordSysId ? (
                <Box marginTop={1}>
                    <Text dimColor>{footerHint(true)}</Text>
                </Box>
            ) : null}

            {!isRawModeSupported ? (
                <Box marginTop={1}>
                    <Text color="yellow">No interactive TTY detected — run in a real terminal to navigate.</Text>
                </Box>
            ) : null}
        </Box>
    )
}

/**
 * Footer key hints for the record form. (The list view renders its own
 * mode-aware legend from <NowList>, so the shell doesn't duplicate it.)
 */
function footerHint(recordOpen: boolean): string {
    return recordOpen
        ? '↑/↓ move · Enter edit · Ctrl+S save · Esc back to list · ←/→ or type to change · Tab next · Del clear · Ctrl+C quit'
        : ''
}
