import { render } from 'ink'
import App from './app'
import { connect, type Connection } from './connect'

/**
 * Entry point. Connects to the instance via now-sdk's stored credentials,
 * then renders the list → form shell.
 *
 *     user-profile-cli                          # default instance + table (sys_user)
 *     user-profile-cli --table incident         # browse a different table
 *     user-profile-cli --alias dev              # a named now-sdk credential
 *     user-profile-cli --table sys_user --sys-id <id>   # deep-link a record
 *     user-profile-cli --offline                # skip the instance entirely
 */
function flag(argv: string[], name: string): string | undefined {
    const i = argv.indexOf(`--${name}`)
    return i >= 0 ? argv[i + 1] : undefined
}

async function main() {
    const argv = process.argv.slice(2)
    const offline = argv.includes('--offline')
    const alias = flag(argv, 'alias')
    const table = flag(argv, 'table') ?? 'sys_user'
    // No default record: the shell lands on the list. Pass --sys-id to open
    // straight into a single record instead.
    const sysId = flag(argv, 'sys-id')

    let connection: Connection | undefined
    let connectError: string | undefined
    if (!offline) {
        try {
            connection = await connect(alias)
        } catch (e) {
            connectError = e instanceof Error ? e.message : String(e)
        }
    }

    render(<App connection={connection} connectError={connectError} table={table} sysId={sysId} />)
}

void main()
