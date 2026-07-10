/**
 * Connect to a ServiceNow instance using now-sdk's stored credentials.
 *
 * Identical approach to `examples/user-profile-cli/src/connect.ts` — see that
 * file for the full rationale. Duplicated here rather than shared because the
 * deep `@servicenow/sdk-cli` auth API isn't part of any package's public
 * surface yet.
 */

import { type SnHttpClient, setHttpClient } from "@servicenow/core-components";
import * as sdkCliAuth from "@servicenow/sdk-cli/dist/auth/index.js";

export type Connection = {
	instanceUrl: string;
	alias: string;
	authType: string;
};

type Creds = { instanceUrl: string; type: string } & Record<string, unknown>;
type UserSession = {
	instanceUrl: string;
	userToken?: string;
	cookie?: unknown;
};

const auth = sdkCliAuth as unknown as {
	getDefaultCredentials(): Promise<{ alias: string; creds: Creds } | undefined>;
	getCredentials(alias: string): Promise<Creds | undefined>;
	getUserSession(
		creds: Creds,
		logger?: unknown,
	): Promise<UserSession | undefined>;
	getAuthCookie(session: UserSession): string | undefined;
};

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

	setHttpClient(makeFetchClient(creds.instanceUrl, headers));

	return {
		instanceUrl: creds.instanceUrl,
		alias: resolvedAlias,
		authType: creds.type,
	};
}

function makeFetchClient(
	instanceUrl: string,
	authHeaders: Record<string, string>,
): SnHttpClient {
	const base = instanceUrl.replace(/\/+$/, "");
	return {
		async request(url, method, options = {}) {
			const target = new URL(/^https?:\/\//.test(url) ? url : `${base}${url}`);
			for (const [key, value] of Object.entries(options.params ?? {})) {
				if (value != null) target.searchParams.set(key, String(value));
			}
			const res = await fetch(target, {
				method,
				headers: {
					Accept: "application/json",
					"Content-Type": "application/json",
					...authHeaders,
					...((options.headers as Record<string, string>) ?? {}),
				},
				body: options.data != null ? JSON.stringify(options.data) : undefined,
			});
			const text = await res.text();
			if (!res.ok) {
				throw new Error(
					`HTTP ${res.status} ${res.statusText} for ${target.pathname}${text ? ` — ${text.slice(0, 200)}` : ""}`,
				);
			}
			return { data: text ? JSON.parse(text) : undefined };
		},
	};
}
