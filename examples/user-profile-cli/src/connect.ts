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
 * The auth API lives at a deep, unpublished path — there's no public export
 * for it yet — so the import is intentionally quarantined to this file.
 */

import type {
	InstanceOptions,
	SnHttpClient,
} from "@servicenow/core-components";
import * as sdkCliAuth from "@servicenow/sdk-cli/dist/auth/index.js";

export type Connection = {
	/** Instance options ready to pass to <InstanceProvider> or core calls. */
	instance: InstanceOptions;
	/** Metadata for display only. */
	meta: {
		alias: string;
		/** 'basic' or 'oauth' — the stored credential type backing the session. */
		authType: string;
	};
};

type Creds = { instanceUrl: string; type: string } & Record<string, unknown>;
type UserSession = {
	instanceUrl: string;
	userToken?: string;
	cookie?: unknown;
};

// The deep CLI auth API isn't part of the package's public surface, so pin it
// to the small slice we use rather than coupling to its internal types.
const auth = sdkCliAuth as unknown as {
	getDefaultCredentials(): Promise<{ alias: string; creds: Creds } | undefined>;
	getCredentials(alias: string): Promise<Creds | undefined>;
	getUserSession(
		creds: Creds,
		logger?: unknown,
	): Promise<UserSession | undefined>;
	getAuthCookie(session: UserSession): string | undefined;
};

/** Captures login errors the sdk logs rather than throws, so we can surface them. */
function captureLogger() {
	const errors: string[] = [];
	const noop = () => {};
	return {
		logger: {
			info: noop,
			warn: noop,
			debug: noop,
			trace: noop,
			success: noop,
			log: noop,
			error: (msg: unknown) =>
				errors.push(String((msg as Error)?.message ?? msg)),
		},
		errors,
	};
}

/**
 * Resolve credentials (default or a named alias), log in, and return the
 * instance options ready to pass to <InstanceProvider>. Throws with an
 * actionable message when no credentials are stored or the login fails.
 */
export async function connect(alias?: string): Promise<Connection> {
	let creds: Creds | undefined;
	let resolvedAlias: string;

	if (alias) {
		creds = await auth.getCredentials(alias);
		resolvedAlias = alias;
		if (!creds) {
			throw new Error(
				`No now-sdk credentials found for alias "${alias}". Add one with \`now-sdk auth --add <instance>\`.`,
			);
		}
	} else {
		const def = await auth.getDefaultCredentials();
		if (!def) {
			throw new Error(
				"No default now-sdk credentials found. Add an instance with `now-sdk auth --add <instance>`.",
			);
		}
		creds = def.creds;
		resolvedAlias = def.alias;
	}

	const { logger, errors } = captureLogger();
	const session = await auth.getUserSession(creds, logger);
	if (!session) {
		throw new Error(
			`Could not establish a session for ${creds.instanceUrl}.${errors.length ? ` (${errors.join("; ")})` : ""}`,
		);
	}

	const headers: Record<string, string> = {};
	const cookie = auth.getAuthCookie(session);
	if (cookie) headers.Cookie = cookie;
	if (session.userToken) headers["X-UserToken"] = session.userToken;

	return {
		instance: {
			baseUrl: creds.instanceUrl,
			getAuthHeaders: () => headers,
			httpClient: makeFetchClient(),
		},
		meta: { alias: resolvedAlias, authType: creds.type },
	};
}

/**
 * HTTP client for Node.js that maps core's request shape to fetch.
 */
function makeFetchClient(): SnHttpClient {
	return {
		async request(url, method, options = {}) {
			const target = new URL(url);
			for (const [key, value] of Object.entries(options.params ?? {})) {
				if (value != null) target.searchParams.set(key, String(value));
			}
			const res = await fetch(target, {
				method,
				headers: {
					"Content-Type": "application/json",
					...((options.headers as Record<string, string>) ?? {}),
				},
				body: options.data ? JSON.stringify(options.data) : undefined,
			});
			const text = await res.text();
			// GraphQL returns 200 with an `errors` array, which core handles;
			// a non-2xx here is a transport/auth failure worth surfacing.
			if (!res.ok) {
				throw new Error(
					`HTTP ${res.status} ${res.statusText} for ${target.pathname}${text ? ` — ${text.slice(0, 200)}` : ""}`,
				);
			}
			return { data: text ? JSON.parse(text) : undefined };
		},
	};
}
