/**
 * Where instance requests go, and how they are authenticated.
 *
 * The calls in `glide/api.ts` use instance-relative paths (`/api/now/graphql`,
 * …), which reach the instance as-is from a ServiceNow UI page. Anywhere else,
 * supply the base URL and auth via `<NowInstanceProvider>` (React) or by passing
 * `instance` options directly to core functions:
 *
 * ```ts
 * loadGlideForm({
 *   table: 'incident',
 *   sysId,
 *   instance: {
 *     baseUrl: 'https://dev12345.service-now.com',
 *     getAuthHeaders: async () => ({ Authorization: `Bearer ${await accessToken()}` }),
 *   },
 * })
 * ```
 *
 * For a custom HTTP client, pass `instance: { httpClient }` — a custom client
 * receives resolved URLs and resolved headers.
 */

// Type-only import, so the api ⇄ config cycle never exists at runtime.
import type { SnHttpClient } from "./api";

/** @category Glide Config */
export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

/**
 * The request an auth hook is being asked to authenticate.
 *
 * @category Glide Config
 */
export type InstanceRequest = {
	/** Instance-relative path, e.g. `/api/now/graphql`. */
	path: string;
	/** Where the request is actually going — `path` resolved against `baseUrl`. */
	url: string;
	method: HttpMethod;
};

/** @category Glide Config */
export type InstanceConfig = {
	/**
	 * Prepended to every instance-relative path — an origin
	 * (`https://dev12345.service-now.com`) for a remote instance, or a relative
	 * prefix (`/sn-proxy`) for a proxy on the page's own origin. Trailing
	 * slashes are trimmed. Defaults to `""`, i.e. the page's own origin.
	 */
	baseUrl: string;
	/**
	 * Auth headers for one request, e.g. an `Authorization` bearer token.
	 * Called and awaited once per request, so a refreshed token takes effect on
	 * the next call. Wins over {@link getUserToken} on a collision; a header set
	 * at the call site wins over both.
	 */
	getAuthHeaders?: (
		request: InstanceRequest,
	) =>
		| Record<string, string>
		| undefined
		| Promise<Record<string, string> | undefined>;
	/**
	 * The platform CSRF token, sent as `X-UserToken`. Set it where there's a
	 * session with the instance but no `window.g_ck` to read.
	 *
	 * Left unset, no `X-UserToken` header is added: the default transport reads
	 * `window.g_ck` and manages the token itself, including its refresh on a
	 * 401.
	 */
	getUserToken?: () => string | undefined | Promise<string | undefined>;
	/**
	 * Send cookies cross-origin (`credentials: 'include'`), for an instance that
	 * authenticates by session cookie. Left unset, the transport keeps `fetch`'s
	 * `same-origin` default — a cross-origin `baseUrl` does not imply this, and
	 * a credentialed request fails against `Access-Control-Allow-Origin: *`.
	 */
	withCredentials?: boolean;
	/**
	 * Transport for requests made with this configuration. Only needed when two
	 * instances can't share one client — separate cookie jars, say, or separate
	 * interceptor stacks. Its `request` resolves `{ data: <parsed body> }`, not
	 * the body itself — see {@link SnHttpResponse}.
	 */
	httpClient?: SnHttpClient;
};

/**
 * Instance configuration as a caller supplies it — every key optional.
 *
 * @category Glide Config
 */
export type InstanceOptions = Partial<InstanceConfig>;

/**
 * Instance configuration for a request.
 *
 * @category Glide Config
 */
export type RequestOptions = {
	/**
	 * Target a specific ServiceNow instance for this one call — base URL,
	 * auth, and/or HTTP client (see {@link InstanceConfig}). Every function
	 * that accepts `RequestOptions` accepts this. Omit it to use the default
	 * instance (same-origin, `window.g_ck`), or set it once app-wide via
	 * `<NowInstanceProvider>` instead of passing it to every call.
	 */
	instance?: InstanceOptions;
};

const DEFAULTS: InstanceConfig = { baseUrl: "" };

/**
 * Resolve instance configuration, filling unspecified keys with defaults.
 *
 * @internal Normally configured via `<NowInstanceProvider>` or by passing
 * `instance` options directly to core functions — not called by hand.
 */
export function resolveInstanceConfig(
	options?: InstanceOptions,
): Readonly<InstanceConfig> {
	// An explicit `undefined` means "not set", not "override the default".
	// The instance providers pass every key through, so without this a
	// provider given no `baseUrl` would replace the default `""` with
	// `undefined` and every request would throw.
	const set = Object.fromEntries(
		Object.entries(options ?? {}).filter(([, value]) => value !== undefined),
	) as InstanceOptions;
	return { ...DEFAULTS, ...set };
}

/** `<scheme>://` or a protocol-relative `//host` — the transport's own rule. */
const ABSOLUTE_URL = /^([a-z][a-z\d+\-.]*:)?\/\//i;

/**
 * Resolve an instance-relative path against `baseUrl`. An already-absolute path
 * is returned untouched, as is any path when no `baseUrl` is set.
 *
 * @internal Normally configured via `<NowInstanceProvider>` or by passing
 * `instance` options directly to core functions — not called by hand.
 */
export function resolveInstanceUrl(
	path: string,
	from: Readonly<InstanceConfig>,
): string {
	const base = from.baseUrl.replace(/\/+$/, "");
	if (!base || ABSOLUTE_URL.test(path)) return path;
	return `${base}/${path.replace(/^\/+/, "")}`;
}

/**
 * The auth headers for one request: `X-UserToken` from
 * {@link InstanceConfig.getUserToken} when that hook is set, then whatever
 * {@link InstanceConfig.getAuthHeaders} returns, which wins on a collision.
 *
 * @category Glide Config
 */
export async function resolveAuthHeaders(
	request: InstanceRequest,
	from: Readonly<InstanceConfig>,
): Promise<Record<string, string>> {
	const headers: Record<string, string> = {};
	if (from.getUserToken) {
		const token = await from.getUserToken();
		if (token) headers["X-UserToken"] = token;
	}
	return { ...headers, ...(await from.getAuthHeaders?.(request)) };
}

/**
 * The CSRF token to build the default transport with: the configured hook's
 * value, else `window.g_ck`, else `""` (no `window`, e.g. Node).
 *
 * @category Glide Config
 */
export async function resolveInitialUserToken(
	from: Readonly<InstanceConfig>,
): Promise<string> {
	if (from.getUserToken) return (await from.getUserToken()) ?? "";
	return typeof window !== "undefined"
		? ((window as { g_ck?: string }).g_ck ?? "")
		: "";
}
