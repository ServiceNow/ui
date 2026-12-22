import type { SnHttpClient, SnHttpRequestOptions, SnHttpResponse } from "./api";
import type { HttpMethod } from "./config";

const USER_TOKEN_HEADER = "X-UserToken";
const USER_TOKEN_RESPONSE_HEADER = "X-UserToken-Response";

/** The codes an {@link InstanceHttpError} carries, as axios names them. */
export type InstanceHttpErrorCode =
	| "ERR_BAD_REQUEST"
	| "ERR_BAD_RESPONSE"
	| "ERR_NETWORK"
	| "ERR_CANCELED";

/** The answer a failed request got, with its parsed body on `data`. */
export type InstanceHttpErrorResponse = {
	status: number;
	statusText: string;
	headers: Record<string, string>;
	data: unknown;
};

/** A request that failed with an HTTP error, or that got no response. */
export class InstanceHttpError extends Error {
	readonly code: InstanceHttpErrorCode;
	readonly response?: InstanceHttpErrorResponse;
	readonly status?: number;

	constructor(
		message: string,
		code: InstanceHttpErrorCode,
		options: { response?: InstanceHttpErrorResponse; cause?: unknown } = {},
	) {
		super(message, { cause: options.cause });
		this.name = "InstanceHttpError";
		this.code = code;
		if (options.response) {
			this.response = options.response;
			this.status = options.response.status;
		}
	}
}

type FetchHttpClientOptions = {
	/** The page's own CSRF token, read when the first request needs it. */
	readPageUserToken?: () => string | undefined;
	/** The page's origin, or `undefined` where there is no page. */
	readPageOrigin?: () => string | undefined;
};

function readWindowUserToken(): string | undefined {
	if (typeof window === "undefined") return undefined;
	return (window as { g_ck?: string }).g_ck || undefined;
}

function readWindowOrigin(): string | undefined {
	if (typeof window === "undefined") return undefined;
	return window.location?.origin;
}

const ABSOLUTE_URL = /^([a-z][a-z\d+\-.]*:)?\/\//i;

function isPageOrigin(url: string, pageOrigin: string | undefined): boolean {
	if (!ABSOLUTE_URL.test(url)) return true;
	if (!pageOrigin) return false;
	try {
		return new URL(url, pageOrigin).origin === pageOrigin;
	} catch {
		return false;
	}
}

function serializeParam(value: unknown): string {
	if (value instanceof Date) return value.toISOString();
	if (typeof value === "object") return JSON.stringify(value);
	return String(value);
}

function withParams(url: string, params: SnHttpRequestOptions["params"]) {
	const query = new URLSearchParams();
	for (const [key, value] of Object.entries(params ?? {})) {
		if (value === undefined || value === null) continue;
		if (Array.isArray(value)) {
			for (const item of value) query.append(key, serializeParam(item));
			continue;
		}
		query.append(key, serializeParam(value));
	}
	const search = query.toString();
	if (!search) return url;
	const [base] = url.split("#");
	return `${base}${base.includes("?") ? "&" : "?"}${search}`;
}

function isRawBody(data: unknown): data is BodyInit {
	return (
		typeof data === "string" ||
		(typeof FormData !== "undefined" && data instanceof FormData) ||
		(typeof Blob !== "undefined" && data instanceof Blob) ||
		(typeof URLSearchParams !== "undefined" &&
			data instanceof URLSearchParams) ||
		data instanceof ArrayBuffer
	);
}

function hasHeader(headers: Record<string, string>, name: string): boolean {
	const lower = name.toLowerCase();
	return Object.keys(headers).some((key) => key.toLowerCase() === lower);
}

function toStringHeaders(
	headers: SnHttpRequestOptions["headers"],
): Record<string, string> {
	const result: Record<string, string> = {};
	for (const [key, value] of Object.entries(headers ?? {})) {
		if (value === undefined || value === null) continue;
		result[key] = String(value);
	}
	return result;
}

function buildRequestInit(
	method: HttpMethod,
	options: SnHttpRequestOptions,
	headers: Record<string, string>,
): RequestInit {
	const init: RequestInit = { method, headers };
	if (options.signal) init.signal = options.signal;
	if (options.withCredentials !== undefined)
		init.credentials = options.withCredentials ? "include" : "omit";
	if (options.data === undefined || method === "GET") return init;
	if (isRawBody(options.data)) {
		init.body = options.data;
		return init;
	}
	if (!hasHeader(headers, "Content-Type"))
		headers["Content-Type"] = "application/json";
	init.body = JSON.stringify(options.data);
	return init;
}

async function parseBody(
	response: Response,
	responseType: SnHttpRequestOptions["responseType"],
): Promise<unknown> {
	if (responseType === "blob") return response.blob();
	const text = await response.text();
	if (text === "") return undefined;
	try {
		return JSON.parse(text);
	} catch {
		return text;
	}
}

async function toErrorResponse(
	response: Response,
): Promise<InstanceHttpErrorResponse> {
	const data = await parseBody(response, undefined).catch(() => undefined);
	return {
		status: response.status,
		statusText: response.statusText,
		headers: Object.fromEntries(response.headers.entries()),
		data,
	};
}

function isAbort(error: unknown, signal: AbortSignal | undefined): boolean {
	if (signal?.aborted) return true;
	return error instanceof Error && error.name === "AbortError";
}

async function send(url: string, init: RequestInit): Promise<Response> {
	try {
		return await fetch(url, init);
	} catch (error) {
		if (isAbort(error, init.signal ?? undefined))
			throw new InstanceHttpError("Request aborted", "ERR_CANCELED", {
				cause: error,
			});
		throw new InstanceHttpError("Network Error", "ERR_NETWORK", {
			cause: error,
		});
	}
}

/**
 * The default transport: `fetch`, plus the page's `X-UserToken` on requests to
 * the page's own origin, refreshed once when a `401` hands back a new one.
 */
export function createFetchHttpClient({
	readPageUserToken = readWindowUserToken,
	readPageOrigin = readWindowOrigin,
}: FetchHttpClientOptions = {}): SnHttpClient {
	let pageUserToken: string | undefined;
	let pageUserTokenRead = false;

	function currentPageUserToken(): string | undefined {
		if (!pageUserTokenRead) {
			pageUserToken = readPageUserToken();
			pageUserTokenRead = true;
		}
		return pageUserToken;
	}

	async function request(
		url: string,
		method: HttpMethod,
		options: SnHttpRequestOptions,
	): Promise<SnHttpResponse> {
		const target = withParams(url, options.params);
		const headers = toStringHeaders(options.headers);
		const sendsPageToken =
			!hasHeader(headers, USER_TOKEN_HEADER) &&
			isPageOrigin(target, readPageOrigin());
		const token = sendsPageToken ? currentPageUserToken() : undefined;
		if (token) headers[USER_TOKEN_HEADER] = token;

		const init = buildRequestInit(method, options, headers);
		let response = await send(target, init);

		const refreshedToken = response.headers.get(USER_TOKEN_RESPONSE_HEADER);
		if (
			response.status === 401 &&
			sendsPageToken &&
			refreshedToken &&
			refreshedToken !== token
		) {
			pageUserToken = refreshedToken;
			response = await send(target, {
				...init,
				headers: { ...headers, [USER_TOKEN_HEADER]: refreshedToken },
			});
		}

		if (!response.ok) {
			const errorResponse = await toErrorResponse(response);
			throw new InstanceHttpError(
				`Request failed with status code ${response.status}`,
				response.status >= 500 ? "ERR_BAD_RESPONSE" : "ERR_BAD_REQUEST",
				{ response: errorResponse },
			);
		}

		return {
			data: await parseBody(response, options.responseType),
			status: response.status,
		};
	}

	return { request };
}
