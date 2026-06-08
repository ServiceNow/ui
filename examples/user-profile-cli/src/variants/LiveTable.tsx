import { Box, Text } from 'ink'
import { NowSchemaForm } from '@servicenow/now-schema-ui-ink'
import type { Connection } from '../connect'

/**
 * Record editor — one record of a live table, in the form.
 *
 *     <NowSchemaForm table="sys_user" sysId={sysId} />
 *
 * The form fetches schema + record over GraphQL and saves via the Glide
 * record API on submit — all through the fetch client `connect()` installed
 * on core from now-sdk's stored credentials. Esc returns to the list (via
 * `onExit`). If the startup connection failed, we show why instead.
 */
export default function LiveTable({
    table,
    sysId,
    connection,
    connectError,
    onExit,
}: {
    table: string
    sysId: string
    connection?: Connection
    connectError?: string
    /** Called when the user presses Esc in the form (back to the list). */
    onExit?: () => void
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

    return <NowSchemaForm table={table} sysId={sysId} submitLabel="Update" onExit={onExit} />
}
