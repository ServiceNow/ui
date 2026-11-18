/**
 * Connect the CLI to a ServiceNow instance using now-sdk's stored
 * credentials.
 *
 * now-sdk keeps credentials in the OS secret store (added via `now-sdk auth`).
 * `@servicenow/sdk-cli` turns them into a `LazyCredential`
 * (`@servicenow/sdk-api/credentials`):
 *
 *   - `credentialProvider(alias)` → a credential for the alias, or the default
 *     one when `alias` is undefined. Throws if neither is stored.
 *   - `credential.getHeaders()` → the auth headers for the instance: a
 *     `Cookie` + `X-UserToken` (CSRF) pair for basic auth, an
 *     `Authorization: Bearer` header for OAuth. It logs in on first use, then
 *     caches and refreshes the session as it expires.
 *
 * `credentialProvider` lives at a deep, unpublished path — there's no public
 * export for it yet — so the import is intentionally quarantined to this file.
 */

import type { InstanceOptions, SnHttpClient } from "@servicenow/nui-core";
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

// The deep CLI auth API isn't part of the package's public surface, so pin it
// to the small slice we use rather than coupling to its internal types (or
// adding a dependency on `@servicenow/sdk-api` just for `LazyCredential`).
type LazyCredential = {
	getUrl(): URL;
	resolveAuth(): Promise<{ type: string }>;
	getHeaders(): Promise<Record<string, string>>;
};

const auth = sdkCliAuth as unknown as {
	credentialProvider(alias: string | undefined): Promise<LazyCredential>;
	getDefaultCredentials(): Promise<{ alias: string } | undefined>;
};

/**
 * Resolve credentials (default or a named alias), log in, and return the
 * instance options ready to pass to <InstanceProvider>. Throws with an
 * actionable message when no credentials are stored or the login fails.
 */
export async function connect(alias?: string): Promise<Connection> {
	const credential = await auth.credentialProvider(alias);
	const baseUrl = credential.getUrl().origin;

	// Log in now so a bad password or expired token fails at startup with a
	// clear message, rather than on the first query.
	let authType: string;
	try {
		authType = (await credential.resolveAuth()).type;
	} catch (e) {
		const reason = e instanceof Error ? e.message : String(e);
		throw new Error(
			`Could not establish a session for ${baseUrl}. (${reason})`,
		);
	}

	return {
		instance: {
			baseUrl,
			// Re-read per request: the credential caches the session and
			// refreshes it once it expires.
			getAuthHeaders: () => credential.getHeaders(),
			httpClient: makeFetchClient(),
		},
		meta: {
			alias: alias ?? (await auth.getDefaultCredentials())?.alias ?? "default",
			authType,
		},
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
