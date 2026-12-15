import { afterEach, describe, expect, it } from "vitest";
import {
	fetchListFilterChoiceOptions,
	fetchTableChoiceOptions,
	type SnHttpClient,
	type SnHttpRequestOptions,
	updateRecord,
} from "./api";
import {
	createStableInstance,
	resolveInitialUserToken,
	resolveInstanceConfig,
	resolveInstanceUrl,
} from "./config";

/** Records what the transport was handed for each call. See api.test.ts. */
function fakeClient(body: unknown = { result: [] }): {
	client: SnHttpClient;
	calls: { url: string; method: string; opts: SnHttpRequestOptions }[];
} {
	const calls: { url: string; method: string; opts: SnHttpRequestOptions }[] =
		[];
	const client: SnHttpClient = {
		request: async (url, method, opts) => {
			calls.push({ url, method, opts });
			return { data: body };
		},
	};
	return { client, calls };
}

/* ─── base path ─── */

describe("resolveInstanceUrl", () => {
	it("returns the path unchanged when no baseUrl is configured", () => {
		const config = resolveInstanceConfig();
		expect(resolveInstanceUrl("/api/now/graphql", config)).toBe(
			"/api/now/graphql",
		);
	});

	it("prepends an absolute baseUrl", () => {
		const config = resolveInstanceConfig({
			baseUrl: "https://dev12345.service-now.com",
		});
		expect(resolveInstanceUrl("/api/now/graphql", config)).toBe(
			"https://dev12345.service-now.com/api/now/graphql",
		);
	});

	it("prepends a relative baseUrl (a proxy on the page's own origin)", () => {
		const config = resolveInstanceConfig({ baseUrl: "/sn-proxy" });
		expect(resolveInstanceUrl("/api/now/graphql", config)).toBe(
			"/sn-proxy/api/now/graphql",
		);
	});

	it("joins with a single slash regardless of trailing/leading ones", () => {
		const config = resolveInstanceConfig({
			baseUrl: "https://dev12345.service-now.com///",
		});
		expect(resolveInstanceUrl("/api/now/graphql", config)).toBe(
			"https://dev12345.service-now.com/api/now/graphql",
		);
	});

	it("leaves an already-absolute path alone", () => {
		const config = resolveInstanceConfig({
			baseUrl: "https://dev12345.service-now.com",
		});
		expect(resolveInstanceUrl("https://other.example/api/x", config)).toBe(
			"https://other.example/api/x",
		);
		// Protocol-relative counts as absolute too.
		expect(resolveInstanceUrl("//other.example/api/x", config)).toBe(
			"//other.example/api/x",
		);
	});
});

describe("baseUrl applied to requests", () => {
	it("resolves the URL for a GraphQL/REST call", async () => {
		const { client, calls } = fakeClient();
		await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: {
				baseUrl: "https://dev12345.service-now.com",
				httpClient: client,
			},
		});
		expect(calls[0].url).toBe(
			"https://dev12345.service-now.com/api/now/table/sys_choice",
		);
	});

	it("resolves the URL for a write, encoding preserved", async () => {
		const { client, calls } = fakeClient({ result: {} });
		await updateRecord({
			table: "my table",
			sysId: "abc123",
			payload: { short_description: "x" },
			instance: {
				baseUrl: "https://dev12345.service-now.com/",
				httpClient: client,
			},
		});
		expect(calls[0].url).toBe(
			"https://dev12345.service-now.com/api/now/ui/glideRecord/my%20table/abc123",
		);
	});
});

/* ─── auth hooks ─── */

describe("auth hooks", () => {
	it("sends no headers and no credentials flag when nothing is configured", async () => {
		const { client, calls } = fakeClient();
		await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: { httpClient: client },
		});
		expect(calls[0].opts.headers).toBeUndefined();
		expect("withCredentials" in calls[0].opts).toBe(false);
	});

	it("attaches headers from getAuthHeaders", async () => {
		const { client, calls } = fakeClient();
		await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: {
				getAuthHeaders: () => ({ Authorization: "Bearer token-1" }),
				httpClient: client,
			},
		});
		expect(calls[0].opts.headers).toEqual({ Authorization: "Bearer token-1" });
	});

	it("awaits an async getAuthHeaders", async () => {
		const { client, calls } = fakeClient();
		await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: {
				getAuthHeaders: async () => ({ Authorization: "Bearer async" }),
				httpClient: client,
			},
		});
		expect(calls[0].opts.headers).toEqual({ Authorization: "Bearer async" });
	});

	it("calls the hook per request, so a rotated token is picked up", async () => {
		const { client, calls } = fakeClient();
		let n = 0;
		const instance = {
			getAuthHeaders: () => {
				n += 1;
				return { Authorization: `Bearer token-${n}` };
			},
			httpClient: client,
		};
		await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance,
		});
		await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance,
		});
		expect(calls[0].opts.headers).toEqual({ Authorization: "Bearer token-1" });
		expect(calls[1].opts.headers).toEqual({ Authorization: "Bearer token-2" });
	});

	it("describes the request it is authenticating", async () => {
		const { client } = fakeClient();
		const seen: unknown[] = [];
		await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: {
				baseUrl: "https://dev12345.service-now.com",
				getAuthHeaders: (request) => {
					seen.push(request);
					return {};
				},
				httpClient: client,
			},
		});
		expect(seen).toEqual([
			{
				path: "/api/now/table/sys_choice",
				url: "https://dev12345.service-now.com/api/now/table/sys_choice",
				method: "GET",
			},
		]);
	});

	it("sends X-UserToken from getUserToken", async () => {
		const { client, calls } = fakeClient();
		await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: { getUserToken: () => "csrf-1", httpClient: client },
		});
		expect(calls[0].opts.headers).toEqual({ "X-UserToken": "csrf-1" });
	});

	it("omits X-UserToken when the token hook resolves empty", async () => {
		const { client, calls } = fakeClient();
		await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: { getUserToken: () => undefined, httpClient: client },
		});
		expect(calls[0].opts.headers).toBeUndefined();
	});

	it("lets getAuthHeaders override the token hook on a collision", async () => {
		const { client, calls } = fakeClient();
		await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: {
				getUserToken: () => "from-token-hook",
				getAuthHeaders: () => ({ "X-UserToken": "from-header-hook" }),
				httpClient: client,
			},
		});
		expect(calls[0].opts.headers).toEqual({
			"X-UserToken": "from-header-hook",
		});
	});

	it("passes withCredentials through when configured", async () => {
		const { client, calls } = fakeClient();
		await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: { withCredentials: true, httpClient: client },
		});
		expect(calls[0].opts.withCredentials).toBe(true);
	});

	it("passes an explicit withCredentials: false through as well", async () => {
		const { client, calls } = fakeClient();
		await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: { withCredentials: false, httpClient: client },
		});
		expect(calls[0].opts.withCredentials).toBe(false);
	});
});

/* ─── per-call instance options ─── */

describe("passing instance options to API calls", () => {
	it("sends that call to the named instance", async () => {
		const { client, calls } = fakeClient();
		await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: {
				baseUrl: "https://instance-b.service-now.com",
				httpClient: client,
			},
		});
		expect(calls[0].url).toBe(
			"https://instance-b.service-now.com/api/now/table/sys_choice",
		);
	});

	it("uses a transport carried by the options", async () => {
		const carried = fakeClient();
		await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: { httpClient: carried.client },
		});
		expect(carried.calls).toHaveLength(1);
	});

	it("threads through a loader-style call and its delegates", async () => {
		// Answers both shapes, with no `sys_choice` override for the table, so the
		// GraphQL fallback runs and two calls go out.
		const calls: { url: string; method: string }[] = [];
		const client: SnHttpClient = {
			request: async (url, method) => {
				calls.push({ url, method });
				return {
					data: url.includes("/graphql")
						? {
								data: {
									GlideLayout_Query: { choiceDataRetriever: { choice: [] } },
								},
							}
						: { result: [] },
				};
			},
		};
		// Both functions it delegates to must reach the named instance.
		await fetchListFilterChoiceOptions({
			table: "incident",
			field: "state",
			instance: {
				baseUrl: "https://instance-b.service-now.com",
				httpClient: client,
			},
		});
		expect(calls.map((c) => c.url)).toEqual([
			"https://instance-b.service-now.com/api/now/table/sys_choice",
			"https://instance-b.service-now.com/api/now/graphql",
		]);
	});
});

describe("resolveInstanceConfig", () => {
	it("returns defaults when given no options", () => {
		const resolved = resolveInstanceConfig();
		expect(resolved.baseUrl).toBe("");
		expect(resolved.getAuthHeaders).toBeUndefined();
		expect(resolved.getUserToken).toBeUndefined();
		expect(resolved.httpClient).toBeUndefined();
		expect(resolved.withCredentials).toBeUndefined();
	});

	it("merges options over defaults", () => {
		const auth = () => ({ Authorization: "Bearer for-a" });
		const resolved = resolveInstanceConfig({
			baseUrl: "https://instance-a.service-now.com",
			getAuthHeaders: auth,
		});
		expect(resolved.baseUrl).toBe("https://instance-a.service-now.com");
		expect(resolved.getAuthHeaders).toBe(auth);
	});

	it("defaults baseUrl to empty string when not specified", () => {
		expect(resolveInstanceConfig({ withCredentials: true }).baseUrl).toBe("");
	});
});

/* ─── the token the default transport starts with ─── */

describe("resolveInitialUserToken", () => {
	afterEach(() => {
		delete (globalThis as { window?: unknown }).window;
	});

	it("uses the configured token hook", async () => {
		const config = resolveInstanceConfig({ getUserToken: () => "csrf-1" });
		await expect(resolveInitialUserToken(config)).resolves.toBe("csrf-1");
	});

	it("falls back to window.g_ck when no hook is configured", async () => {
		// Node has no `window`; an instance page does, with the CSRF token on it.
		(globalThis as { window?: unknown }).window = { g_ck: "g_ck-1" };
		const config = resolveInstanceConfig();
		await expect(resolveInitialUserToken(config)).resolves.toBe("g_ck-1");
	});

	it("resolves empty off-platform, where there is neither", async () => {
		const config = resolveInstanceConfig();
		await expect(resolveInitialUserToken(config)).resolves.toBe("");
	});
});

describe("createStableInstance", () => {
	it("keeps the same object while the identity holds", () => {
		const stable = createStableInstance();
		const a = stable.resolve({
			baseUrl: "https://a",
			getAuthHeaders: () => ({}),
		});
		const b = stable.resolve({
			baseUrl: "https://a",
			getAuthHeaders: () => ({}),
		});
		expect(b).toBe(a);
	});

	it("delegates auth hooks to the latest options", async () => {
		const stable = createStableInstance();
		const first = stable.resolve({ baseUrl: "", getUserToken: () => "one" });
		stable.resolve({ baseUrl: "", getUserToken: () => "two" });
		expect(await first.getUserToken?.()).toBe("two");
	});

	it("changes identity when addressing, transport or hook presence changes", () => {
		const stable = createStableInstance();
		const a = stable.resolve({ baseUrl: "https://a" });
		const b = stable.resolve({ baseUrl: "https://b" });
		expect(b).not.toBe(a);
		const c = stable.resolve({ baseUrl: "https://b", withCredentials: true });
		expect(c).not.toBe(b);
		const d = stable.resolve({
			baseUrl: "https://b",
			withCredentials: true,
			getAuthHeaders: () => ({}),
		});
		expect(d).not.toBe(c);
		expect(Object.keys(a)).toEqual(["baseUrl"]);
	});
});
