import { afterEach, describe, expect, it } from "vitest";
import {
	fetchListFilterChoiceOptions,
	fetchTableChoiceOptions,
	type SnHttpClient,
	type SnHttpRequestOptions,
	setHttpClient,
	updateRecord,
} from "./api";
import {
	configureInstance,
	getInstanceConfig,
	resolveInitialUserToken,
	resolveInstanceConfig,
	resolveInstanceUrl,
} from "./config";

afterEach(() => {
	setHttpClient(null);
	configureInstance(null);
});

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
		expect(resolveInstanceUrl("/api/now/graphql")).toBe("/api/now/graphql");
	});

	it("prepends an absolute baseUrl", () => {
		configureInstance({ baseUrl: "https://dev12345.service-now.com" });
		expect(resolveInstanceUrl("/api/now/graphql")).toBe(
			"https://dev12345.service-now.com/api/now/graphql",
		);
	});

	it("prepends a relative baseUrl (a proxy on the page's own origin)", () => {
		configureInstance({ baseUrl: "/sn-proxy" });
		expect(resolveInstanceUrl("/api/now/graphql")).toBe(
			"/sn-proxy/api/now/graphql",
		);
	});

	it("joins with a single slash regardless of trailing/leading ones", () => {
		configureInstance({ baseUrl: "https://dev12345.service-now.com///" });
		expect(resolveInstanceUrl("/api/now/graphql")).toBe(
			"https://dev12345.service-now.com/api/now/graphql",
		);
	});

	it("leaves an already-absolute path alone", () => {
		configureInstance({ baseUrl: "https://dev12345.service-now.com" });
		expect(resolveInstanceUrl("https://other.example/api/x")).toBe(
			"https://other.example/api/x",
		);
		// Protocol-relative counts as absolute too.
		expect(resolveInstanceUrl("//other.example/api/x")).toBe(
			"//other.example/api/x",
		);
	});
});

describe("baseUrl applied to requests", () => {
	it("resolves the URL for a GraphQL/REST call", async () => {
		const { client, calls } = fakeClient();
		setHttpClient(client);
		configureInstance({ baseUrl: "https://dev12345.service-now.com" });
		await fetchTableChoiceOptions({ table: "incident", field: "state" });
		expect(calls[0].url).toBe(
			"https://dev12345.service-now.com/api/now/table/sys_choice",
		);
	});

	it("resolves the URL for a write, encoding preserved", async () => {
		const { client, calls } = fakeClient({ result: {} });
		setHttpClient(client);
		configureInstance({ baseUrl: "https://dev12345.service-now.com/" });
		await updateRecord("my table", "abc123", { short_description: "x" });
		expect(calls[0].url).toBe(
			"https://dev12345.service-now.com/api/now/ui/glideRecord/my%20table/abc123",
		);
	});
});

/* ─── auth hooks ─── */

describe("auth hooks", () => {
	it("sends no headers and no credentials flag when nothing is configured", async () => {
		const { client, calls } = fakeClient();
		setHttpClient(client);
		await fetchTableChoiceOptions({ table: "incident", field: "state" });
		expect(calls[0].opts.headers).toBeUndefined();
		expect("withCredentials" in calls[0].opts).toBe(false);
	});

	it("attaches headers from getAuthHeaders", async () => {
		const { client, calls } = fakeClient();
		setHttpClient(client);
		configureInstance({
			getAuthHeaders: () => ({ Authorization: "Bearer token-1" }),
		});
		await fetchTableChoiceOptions({ table: "incident", field: "state" });
		expect(calls[0].opts.headers).toEqual({ Authorization: "Bearer token-1" });
	});

	it("awaits an async getAuthHeaders", async () => {
		const { client, calls } = fakeClient();
		setHttpClient(client);
		configureInstance({
			getAuthHeaders: async () => ({ Authorization: "Bearer async" }),
		});
		await fetchTableChoiceOptions({ table: "incident", field: "state" });
		expect(calls[0].opts.headers).toEqual({ Authorization: "Bearer async" });
	});

	it("calls the hook per request, so a rotated token is picked up", async () => {
		const { client, calls } = fakeClient();
		setHttpClient(client);
		let n = 0;
		configureInstance({
			getAuthHeaders: () => {
				n += 1;
				return { Authorization: `Bearer token-${n}` };
			},
		});
		await fetchTableChoiceOptions({ table: "incident", field: "state" });
		await fetchTableChoiceOptions({ table: "incident", field: "state" });
		expect(calls[0].opts.headers).toEqual({ Authorization: "Bearer token-1" });
		expect(calls[1].opts.headers).toEqual({ Authorization: "Bearer token-2" });
	});

	it("describes the request it is authenticating", async () => {
		const { client } = fakeClient();
		setHttpClient(client);
		const seen: unknown[] = [];
		configureInstance({
			baseUrl: "https://dev12345.service-now.com",
			getAuthHeaders: (request) => {
				seen.push(request);
				return {};
			},
		});
		await fetchTableChoiceOptions({ table: "incident", field: "state" });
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
		setHttpClient(client);
		configureInstance({ getUserToken: () => "csrf-1" });
		await fetchTableChoiceOptions({ table: "incident", field: "state" });
		expect(calls[0].opts.headers).toEqual({ "X-UserToken": "csrf-1" });
	});

	it("omits X-UserToken when the token hook resolves empty", async () => {
		const { client, calls } = fakeClient();
		setHttpClient(client);
		configureInstance({ getUserToken: () => undefined });
		await fetchTableChoiceOptions({ table: "incident", field: "state" });
		expect(calls[0].opts.headers).toBeUndefined();
	});

	it("lets getAuthHeaders override the token hook on a collision", async () => {
		const { client, calls } = fakeClient();
		setHttpClient(client);
		configureInstance({
			getUserToken: () => "from-token-hook",
			getAuthHeaders: () => ({ "X-UserToken": "from-header-hook" }),
		});
		await fetchTableChoiceOptions({ table: "incident", field: "state" });
		expect(calls[0].opts.headers).toEqual({
			"X-UserToken": "from-header-hook",
		});
	});

	it("passes withCredentials through when configured", async () => {
		const { client, calls } = fakeClient();
		setHttpClient(client);
		configureInstance({ withCredentials: true });
		await fetchTableChoiceOptions({ table: "incident", field: "state" });
		expect(calls[0].opts.withCredentials).toBe(true);
	});

	it("passes an explicit withCredentials: false through as well", async () => {
		const { client, calls } = fakeClient();
		setHttpClient(client);
		configureInstance({ withCredentials: false });
		await fetchTableChoiceOptions({ table: "incident", field: "state" });
		expect(calls[0].opts.withCredentials).toBe(false);
	});
});

/* ─── configuration lifecycle ─── */

describe("configureInstance", () => {
	it("merges, so baseUrl and auth can be set from different places", () => {
		configureInstance({ baseUrl: "https://dev12345.service-now.com" });
		configureInstance({ getUserToken: () => "csrf-1" });
		const config = getInstanceConfig();
		expect(config.baseUrl).toBe("https://dev12345.service-now.com");
		expect(config.getUserToken?.()).toBe("csrf-1");
	});

	it("resets to the on-platform defaults when passed null", async () => {
		const { client, calls } = fakeClient();
		setHttpClient(client);
		configureInstance({
			baseUrl: "https://dev12345.service-now.com",
			getAuthHeaders: () => ({ Authorization: "Bearer token-1" }),
			withCredentials: true,
		});
		configureInstance(null);
		await fetchTableChoiceOptions({ table: "incident", field: "state" });
		expect(getInstanceConfig()).toEqual({ baseUrl: "" });
		expect(calls[0].url).toBe("/api/now/table/sys_choice");
		expect(calls[0].opts.headers).toBeUndefined();
		expect("withCredentials" in calls[0].opts).toBe(false);
	});
});

describe("one request, one configuration", () => {
	it("does not pick up a reconfiguration mid-flight", async () => {
		const { client, calls } = fakeClient();
		setHttpClient(client);
		// Reconfigure from inside the auth hook, i.e. mid-request.
		configureInstance({
			baseUrl: "https://instance-a.service-now.com",
			withCredentials: true,
			getAuthHeaders: async () => {
				configureInstance({
					baseUrl: "https://instance-b.service-now.com",
					withCredentials: false,
				});
				return { Authorization: "Bearer for-a" };
			},
		});
		await fetchTableChoiceOptions({ table: "incident", field: "state" });
		expect(calls[0].url).toBe(
			"https://instance-a.service-now.com/api/now/table/sys_choice",
		);
		expect(calls[0].opts.withCredentials).toBe(true);
		// The next request sees the new configuration, as it should.
		await fetchTableChoiceOptions({ table: "incident", field: "state" });
		expect(calls[1].url).toBe(
			"https://instance-b.service-now.com/api/now/table/sys_choice",
		);
		expect(calls[1].opts.withCredentials).toBe(false);
	});
});

/* ─── per-call instance options ─── */

describe("passing instance options to one call", () => {
	it("sends that call to the named instance", async () => {
		const { client, calls } = fakeClient();
		setHttpClient(client);
		configureInstance({ baseUrl: "https://instance-a.service-now.com" });
		await fetchTableChoiceOptions(
			{ table: "incident", field: "state" },
			{ baseUrl: "https://instance-b.service-now.com" },
		);
		expect(calls[0].url).toBe(
			"https://instance-b.service-now.com/api/now/table/sys_choice",
		);
	});

	it("leaves the module-level configuration in place for the next call", async () => {
		const { client, calls } = fakeClient();
		setHttpClient(client);
		configureInstance({ baseUrl: "https://instance-a.service-now.com" });
		await fetchTableChoiceOptions(
			{ table: "incident", field: "state" },
			{ baseUrl: "https://instance-b.service-now.com" },
		);
		await fetchTableChoiceOptions({ table: "incident", field: "state" });
		expect(calls[1].url).toBe(
			"https://instance-a.service-now.com/api/now/table/sys_choice",
		);
	});

	it("replaces the module configuration instead of layering onto it", async () => {
		const { client, calls } = fakeClient();
		setHttpClient(client);
		// The module config's auth belongs to instance A; a call aimed at B must
		// not carry it.
		configureInstance({
			baseUrl: "https://instance-a.service-now.com",
			getAuthHeaders: () => ({ Authorization: "Bearer for-a" }),
			withCredentials: true,
		});
		await fetchTableChoiceOptions(
			{ table: "incident", field: "state" },
			{ baseUrl: "https://instance-b.service-now.com" },
		);
		expect(calls[0].opts.headers).toBeUndefined();
		expect("withCredentials" in calls[0].opts).toBe(false);
	});

	it("uses a transport carried by the options over the installed one", async () => {
		const installed = fakeClient();
		const carried = fakeClient();
		setHttpClient(installed.client);
		await fetchTableChoiceOptions(
			{ table: "incident", field: "state" },
			{ httpClient: carried.client },
		);
		expect(carried.calls).toHaveLength(1);
		expect(installed.calls).toHaveLength(0);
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
		setHttpClient(client);
		// Both functions it delegates to must reach the named instance.
		await fetchListFilterChoiceOptions(
			{ table: "incident", field: "state" },
			{ baseUrl: "https://instance-b.service-now.com" },
		);
		expect(calls.map((c) => c.url)).toEqual([
			"https://instance-b.service-now.com/api/now/table/sys_choice",
			"https://instance-b.service-now.com/api/now/graphql",
		]);
	});
});

describe("resolveInstanceConfig", () => {
	it("returns the module configuration when given nothing", () => {
		configureInstance({ baseUrl: "https://instance-a.service-now.com" });
		expect(resolveInstanceConfig()).toBe(getInstanceConfig());
	});

	it("fills unspecified keys from the built-in defaults, not the module config", () => {
		const moduleAuth = () => ({ Authorization: "Bearer for-a" });
		configureInstance({
			baseUrl: "https://instance-a.service-now.com",
			getAuthHeaders: moduleAuth,
		});
		const resolved = resolveInstanceConfig({
			baseUrl: "https://instance-b.service-now.com",
		});
		expect(resolved.baseUrl).toBe("https://instance-b.service-now.com");
		expect(resolved.getAuthHeaders).toBeUndefined();
	});

	it("defaults baseUrl to same-origin for options that omit it", () => {
		configureInstance({ baseUrl: "https://instance-a.service-now.com" });
		expect(resolveInstanceConfig({ withCredentials: true }).baseUrl).toBe("");
	});
});

/* ─── the token the default transport starts with ─── */

describe("resolveInitialUserToken", () => {
	afterEach(() => {
		delete (globalThis as { window?: unknown }).window;
	});

	it("uses the configured token hook", async () => {
		configureInstance({ getUserToken: () => "csrf-1" });
		await expect(resolveInitialUserToken()).resolves.toBe("csrf-1");
	});

	it("falls back to window.g_ck when no hook is configured", async () => {
		// Node has no `window`; an instance page does, with the CSRF token on it.
		(globalThis as { window?: unknown }).window = { g_ck: "g_ck-1" };
		await expect(resolveInitialUserToken()).resolves.toBe("g_ck-1");
	});

	it("resolves empty off-platform, where there is neither", async () => {
		await expect(resolveInitialUserToken()).resolves.toBe("");
	});
});
