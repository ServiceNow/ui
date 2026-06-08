import { Box, Text } from 'ink'
import { NowList } from '@servicenow/now-schema-ui-ink'
import type { ListRecord } from '@servicenow/now-schema-ui-core'
import type { Connection } from '../connect'

/**
 * Live list mode against a real instance — the Ink mirror of the web
 * `list-form-app`'s list page.
 *
 *     <NowList table="incident" onRowClick={…} />
 *
 * <NowList> fetches the table's records over the GlideListLayout GraphQL
 * backend (through the fetch client `connect()` installed on core) and renders
 * them as a navigable, paged list. Picking a row hands its sys_id up to the
 * shell, which opens the record in a <NowSchemaForm>. If the startup
 * connection failed, we show why instead.
 */
export default function LiveList({
    table,
    connection,
    connectError,
    onOpen,
    onBusyChange,
}: {
    table: string
    connection?: Connection
    connectError?: string
    onOpen: (sysId: string) => void
    /** True while the list is in a modal sub-mode (sort / page size). */
    onBusyChange?: (busy: boolean) => void
}) {
    if (!connection) {
        return (
            <Box flexDirection="column">
                <Text color="red">Not connected to an instance.</Text>
                {connectError ? <Text dimColor>{connectError}</Text> : null}
                <Box marginTop={1}>
                    <Text dimColor>Add an instance with `now-sdk auth --add &lt;instance&gt;`, then relaunch.</Text>
                </Box>
            </Box>
        )
    }

    return (
        <Box flexDirection="column">
            <Text dimColor>{table}</Text>
            <Box marginTop={1}>
                <NowList
                    table={table}
                    defaultLimit={10}
                    emptyMessage={`No records in ${table}.`}
                    onRowClick={(record: ListRecord) => onOpen(record.sysId)}
                    onBusyChange={onBusyChange}
                />
            </Box>
        </Box>
    )
}
