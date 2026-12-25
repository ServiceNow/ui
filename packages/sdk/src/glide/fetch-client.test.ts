import { afterEach, describe, expect, it, vi } from "vitest";
import { toGlideWriteError } from "./errors";
import { createFetchHttpClient, InstanceHttpError } from "./fetch-client";

type FetchCall = [string, RequestInit];

function stubFetch(...responses: (Response | Error)[]) {
	const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
		if (init.signal?.aborted)
			throw new DOMException("The operation was aborted.", "AbortError");
		const next = responses.shift();
		if (!next) throw new Error("unexpected fetch");
		if (next instanceof Error) throw next;
		return next;
	});
	vi.stubGlobal("fetch", fetchMock);
	return fetchMock;
}

function json(body: unknown, init: ResponseInit = {}): Response {
	return new Response(JSON.stringify(body), {
		status: 200,
		...init,
		headers: { "Content-Type": "application/json", ...init.headers },
	});
}

function headersOf(call: unknown): Record<string, string> {
	return (call as FetchCall)[1].headers as Record<string, string>;
}

const pageClient = (token = "g_ck-1") =>
	createFetchHttpClient({
		readPageUserToken: () => token,
		readPageOrigin: () => "https://dev1.service-now.com",
	});

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("createFetchHttpClient", () => {
	it("resolves the parsed body under data", async () => {
		stubFetch(json({ result: [1] }));
		const response = await pageClient().request("/api/now/table/x", "GET", {});
		expect(response).toEqual({ data: { result: [1] }, status: 200 });
	});

	it("appends params, skipping undefined values", async () => {
		const fetchMock = stubFetch(json({}));
		await pageClient().request("/api/now/table/x?a=1", "GET", {
			params: { sysparm_query: "active=true^name=x y", skip: undefined },
		});
		expect(fetchMock.mock.calls[0][0]).toBe(
			"https://dev1.service-now.com/api/now/table/x?a=1&sysparm_query=active%3Dtrue%5Ename%3Dx+y",
		);
	});

	it("sends a JSON body with a JSON content type", async () => {
		const fetchMock = stubFetch(json({}));
		await pageClient().request("/api/now/graphql", "POST", {
			data: { query: "q" },
		});
		const [, init] = fetchMock.mock.calls[0] as unknown as FetchCall;
		expect(init.body).toBe('{"query":"q"}');
		expect(headersOf(fetchMock.mock.calls[0])["Content-Type"]).toBe(
			"application/json",
		);
	});

	it("resolves a Blob for responseType blob", async () => {
		stubFetch(new Response("bytes", { status: 200 }));
		const { data } = await pageClient().request("/file", "GET", {
			responseType: "blob",
		});
		expect(data).toBeInstanceOf(Blob);
	});

	it("maps withCredentials onto fetch credentials", async () => {
		const fetchMock = stubFetch(json({}), json({}), json({}));
		const client = pageClient();
		await client.request("/a", "GET", { withCredentials: true });
		await client.request("/a", "GET", {});
		await client.request("/a", "GET", { withCredentials: false });
		expect(
			fetchMock.mock.calls.map(
				(call) => (call as unknown as FetchCall)[1].credentials,
			),
		).toEqual(["include", undefined, undefined]);
	});
});

describe("createFetchHttpClient — user token", () => {
	it("sends the page token to a relative URL", async () => {
		const fetchMock = stubFetch(json({}));
		await pageClient().request("/api/now/graphql", "POST", {});
		expect(headersOf(fetchMock.mock.calls[0])["X-UserToken"]).toBe("g_ck-1");
	});

	it("sends the page token to an absolute URL on the page origin", async () => {
		const fetchMock = stubFetch(json({}));
		await pageClient().request(
			"https://dev1.service-now.com/api/now/graphql",
			"POST",
			{},
		);
		expect(headersOf(fetchMock.mock.calls[0])["X-UserToken"]).toBe("g_ck-1");
	});

	it("does not send the page token to another origin", async () => {
		const fetchMock = stubFetch(json({}));
		await pageClient().request(
			"https://other.service-now.com/api/now/graphql",
			"POST",
			{},
		);
		expect(headersOf(fetchMock.mock.calls[0])["X-UserToken"]).toBeUndefined();
	});

	it.each([
		" https://other.service-now.com/api/now/graphql",
		"\\\\other.service-now.com/api/now/graphql",
		"//other.service-now.com/api/now/graphql",
	])("does not send the page token to another origin written as %j", async (url) => {
		const fetchMock = stubFetch(json({}));
		await pageClient().request(url, "POST", {});
		expect(headersOf(fetchMock.mock.calls[0])["X-UserToken"]).toBeUndefined();
	});

	it("rejects redirects for requests that carry the page token", async () => {
		const fetchMock = stubFetch(
			json({}),
			json({}, { status: 401, headers: { "X-UserToken-Response": "fresh" } }),
			json({}),
		);
		const client = pageClient();
		await client.request("/api/now/graphql", "POST", {});
		await client.request("/api/now/graphql", "POST", {});
		expect(
			fetchMock.mock.calls.map(
				(call) => (call as unknown as FetchCall)[1].redirect,
			),
		).toEqual(["error", "error", "error"]);
	});

	it("rejects redirects for requests that carry a caller's token", async () => {
		const fetchMock = stubFetch(json({}));
		await pageClient().request("https://other.service-now.com/x", "GET", {
			headers: { "X-UserToken": "configured" },
		});
		expect((fetchMock.mock.calls[0] as unknown as FetchCall)[1].redirect).toBe(
			"error",
		);
	});

	it("sends a page-origin request to the page origin, not to the document base URL", async () => {
		const fetchMock = stubFetch(json({}));
		await pageClient().request("/api/now/graphql", "POST", {});
		expect(fetchMock.mock.calls[0][0]).toBe(
			"https://dev1.service-now.com/api/now/graphql",
		);
	});

	it("sends a page-origin request with a caller's token to the page origin", async () => {
		const fetchMock = stubFetch(json({}));
		await pageClient().request("/api/now/graphql", "POST", {
			headers: { "X-UserToken": "configured" },
		});
		expect(fetchMock.mock.calls[0][0]).toBe(
			"https://dev1.service-now.com/api/now/graphql",
		);
		expect(headersOf(fetchMock.mock.calls[0])["X-UserToken"]).toBe(
			"configured",
		);
	});

	it("follows redirects for requests without the page token", async () => {
		const fetchMock = stubFetch(json({}));
		await pageClient().request("https://other.service-now.com/x", "GET", {});
		expect(
			(fetchMock.mock.calls[0] as unknown as FetchCall)[1].redirect,
		).toBeUndefined();
	});

	it("cancels the body of the 401 before it retries", async () => {
		const rejected = json(
			{},
			{ status: 401, headers: { "X-UserToken-Response": "fresh" } },
		);
		stubFetch(rejected, json({ ok: 1 }));
		await pageClient("stale").request("/api/now/graphql", "POST", {});
		expect(rejected.bodyUsed).toBe(true);
	});

	it("keeps a token the caller set", async () => {
		const fetchMock = stubFetch(json({}));
		await pageClient().request("/api/now/graphql", "POST", {
			headers: { "X-UserToken": "configured" },
		});
		expect(headersOf(fetchMock.mock.calls[0])["X-UserToken"]).toBe(
			"configured",
		);
	});

	it("sends no token where there is no page", async () => {
		const fetchMock = stubFetch(json({}));
		await createFetchHttpClient().request("/api/now/graphql", "POST", {});
		expect(headersOf(fetchMock.mock.calls[0])["X-UserToken"]).toBeUndefined();
	});

	it("retries a 401 once with the refreshed token and keeps it", async () => {
		const fetchMock = stubFetch(
			json({}, { status: 401, headers: { "X-UserToken-Response": "fresh" } }),
			json({ ok: 1 }),
			json({}),
		);
		const client = pageClient("stale");
		const response = await client.request("/api/now/graphql", "POST", {});
		await client.request("/api/now/graphql", "POST", {});
		expect(response.data).toEqual({ ok: 1 });
		expect(
			fetchMock.mock.calls.map((call) => headersOf(call)["X-UserToken"]),
		).toEqual(["stale", "fresh", "fresh"]);
	});
});

describe("createFetchHttpClient — failures", () => {
	it("rejects an HTTP error with the status and the parsed body on response.data", async () => {
		const body = { error: { detail: "nope" }, status: "failure" };
		stubFetch(json(body, { status: 403 }));
		const err = await pageClient()
			.request("/api/now/table/x", "PUT", {})
			.catch((e: unknown) => e);
		expect(err).toBeInstanceOf(InstanceHttpError);
		expect(err).toMatchObject({
			code: "ERR_BAD_REQUEST",
			status: 403,
			response: { status: 403, data: body },
		});
	});

	it("classifies a 5xx as a bad response", async () => {
		stubFetch(new Response("down", { status: 503 }));
		const err = await pageClient()
			.request("/x", "GET", {})
			.catch((e: unknown) => e);
		expect(err).toMatchObject({ code: "ERR_BAD_RESPONSE", status: 503 });
	});

	it("rejects a request that got no response with ERR_NETWORK", async () => {
		stubFetch(new TypeError("Failed to fetch"));
		const err = await pageClient()
			.request("/x", "GET", {})
			.catch((e: unknown) => e);
		expect(err).toMatchObject({ code: "ERR_NETWORK" });
		expect(toGlideWriteError(err).kind).toBe("transport");
	});

	it("rejects an aborted request with ERR_CANCELED", async () => {
		const fetchMock = stubFetch(json({}));
		const controller = new AbortController();
		controller.abort();
		const err = await pageClient()
			.request("/x", "GET", { signal: controller.signal })
			.catch((e: unknown) => e);
		expect((fetchMock.mock.calls[0] as unknown as FetchCall)[1].signal).toBe(
			controller.signal,
		);
		expect(err).toMatchObject({ code: "ERR_CANCELED" });
	});

	it.each([
		["ERR_CANCELED", new DOMException("aborted", "AbortError")],
		["ERR_NETWORK", new TypeError("terminated")],
	])("rejects a body cut off mid-read with %s", async (code, cause) => {
		const body = new ReadableStream({
			start: (stream) => stream.error(cause),
		});
		stubFetch(new Response(body, { status: 200 }));
		const err = await pageClient()
			.request("/x", "GET", {})
			.catch((e: unknown) => e);
		expect(err).toBeInstanceOf(InstanceHttpError);
		expect(err).toMatchObject({ code, cause });
	});

	it.each([
		["ERR_CANCELED", new DOMException("aborted", "AbortError")],
		["ERR_NETWORK", new TypeError("terminated")],
	])("rejects an error body cut off mid-read with %s", async (code, cause) => {
		const body = new ReadableStream({
			start: (stream) => stream.error(cause),
		});
		stubFetch(new Response(body, { status: 403 }));
		const err = await pageClient()
			.request("/x", "GET", {})
			.catch((e: unknown) => e);
		expect(err).toBeInstanceOf(InstanceHttpError);
		expect(err).toMatchObject({ code, cause });
	});

	it("produces an error that toGlideWriteError classifies from the body", async () => {
		const detail =
			"Operation against file 'incident' was aborted by Business Rule 'Block^abc'. Business Rule Stack:Block";
		stubFetch(json({ error: { detail } }, { status: 403 }));
		const err = await pageClient()
			.request("/api/now/table/incident/abc", "PUT", {})
			.catch((e: unknown) => e);
		expect(toGlideWriteError(err)).toMatchObject({
			kind: "business-rule-abort",
			businessRule: "Block",
			status: 403,
		});
	});
});
