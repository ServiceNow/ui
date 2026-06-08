/**
 * Connect the CLI to a ServiceNow instance using now-sdk's stored
 * credentials.
 *
 * now-sdk keeps credentials in the OS secret store (added via `now-sdk auth`).
 * `@servicenow/sdk-cli` exposes the reader + login flow:
 *
 *   - `getDefaultCredentials()` / `getCredentials(alias)` → the stored creds
 *     (instance URL + basic password or OAuth tokens) for an alias.
 *   - `getUserSession(creds)` → logs in and returns a session carrying a
 *     cookie jar + `userToken` (the `X-UserToken` CSRF value). OAuth creds are
 *     exchanged for the same cookie/token pair.
 *   - `getAuthCookie(session)` → the `Cookie` header string for the instance.
 *
 * In the browser, `sn-http-request` gets these for free (same-origin cookies +
 * `window.g_ck`). Off-platform we reproduce them: build a `fetch` client that
 * targets the instance base URL and attaches `Cookie` + `X-UserToken`, then
 * hand it to core via `setHttpClient`.
 *
 * The auth API lives at a deep, unpublished path — there's no public export
 * for it yet — so the import is intentionally quarantined to this file.
 */

import * as sdkCliAuth from '@servicenow/sdk-cli/dist/auth/index.js'
import { setHttpClient, type SnHttpClient } from '@servicenow/now-schema-ui-core'

export type Connection = {
    instanceUrl: string
    alias: string
    /** 'basic' or 'oauth' — the stored credential type backing the session. */
    authType: string
}

type Creds = { instanceUrl: string; type: string } & Record<string, unknown>
type UserSession = { instanceUrl: string; userToken?: string; cookie?: unknown }

// The deep CLI auth API isn't part of the package's public surface, so pin it
// to the small slice we use rather than coupling to its internal types.
const auth = sdkCliAuth as unknown as {
    getDefaultCredentials(): Promise<{ alias: string; creds: Creds } | undefined>
    getCredentials(alias: string): Promise<Creds | undefined>
    getUserSession(creds: Creds, logger?: unknown): Promise<UserSession | undefined>
    getAuthCookie(session: UserSession): string | undefined
}

/** Captures login errors the sdk logs rather than throws, so we can surface them. */
function captureLogger() {
    const errors: string[] = []
    const noop = () => {}
    return {
        logger: {
            info: noop,
            warn: noop,
            debug: noop,
            trace: noop,
            success: noop,
            log: noop,
            error: (msg: unknown) => errors.push(String((msg as Error)?.message ?? msg)),
        },
        errors,
    }
}

/**
 * Resolve credentials (default or a named alias), log in, and install a
 * fetch-based HTTP client on core. Throws with an actionable message when no
 * credentials are stored or the login fails.
 */
export async function connect(alias?: string): Promise<Connection> {
    let creds: Creds | undefined
    let resolvedAlias: string

    if (alias) {
        creds = await auth.getCredentials(alias)
        resolvedAlias = alias
        if (!creds) {
            throw new Error(`No now-sdk credentials found for alias "${alias}". Add one with \`now-sdk auth --add <instance>\`.`)
        }
    } else {
        const def = await auth.getDefaultCredentials()
        if (!def) {
            throw new Error('No default now-sdk credentials found. Add an instance with `now-sdk auth --add <instance>`.')
        }
        creds = def.creds
        resolvedAlias = def.alias
    }

    const { logger, errors } = captureLogger()
    const session = await auth.getUserSession(creds, logger)
    if (!session) {
        throw new Error(`Could not establish a session for ${creds.instanceUrl}.${errors.length ? ` (${errors.join('; ')})` : ''}`)
    }

    const headers: Record<string, string> = {}
    const cookie = auth.getAuthCookie(session)
    if (cookie) headers['Cookie'] = cookie
    if (session.userToken) headers['X-UserToken'] = session.userToken

    setHttpClient(makeFetchClient(creds.instanceUrl, headers))

    return { instanceUrl: creds.instanceUrl, alias: resolvedAlias, authType: creds.type }
}

/**
 * A core-compatible HTTP client backed by global `fetch`. Resolves core's
 * relative paths against the instance base URL and attaches the auth headers.
 * Returns `{ data }` (axios-shaped) since core reads `response.data`.
 */
function makeFetchClient(instanceUrl: string, authHeaders: Record<string, string>): SnHttpClient {
    const base = instanceUrl.replace(/\/+$/, '')
    return {
        async request(url, method, options = {}) {
            const target = new URL(/^https?:\/\//.test(url) ? url : `${base}${url}`)
            for (const [key, value] of Object.entries(options.params ?? {})) {
                if (value != null) target.searchParams.set(key, String(value))
            }
            const res = await fetch(target, {
                method,
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    ...authHeaders,
                    ...((options.headers as Record<string, string>) ?? {}),
                },
                body: options.data != null ? JSON.stringify(options.data) : undefined,
            })
            const text = await res.text()
            // GraphQL returns 200 with an `errors` array, which core handles;
            // a non-2xx here is a transport/auth failure worth surfacing.
            if (!res.ok) {
                throw new Error(`HTTP ${res.status} ${res.statusText} for ${target.pathname}${text ? ` — ${text.slice(0, 200)}` : ''}`)
            }
            return { data: text ? JSON.parse(text) : undefined }
        },
    }
}
