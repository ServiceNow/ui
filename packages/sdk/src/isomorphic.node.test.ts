/**
 * Isomorphism guard — Node environment.
 *
 * Verifies that importing any core module does NOT send a request or
 * reference `window` / `document` at import time. Everything must be
 * lazy or environment-gated so the package is safe to use in Node CLIs and
 * SSR pipelines.
 */
import { describe, expect, it, vi } from "vitest";

describe("core imports are safe in Node (no window/document required)", () => {
	it("imports schema helpers without throwing", async () => {
		await expect(import("./schema")).resolves.toBeDefined();
	});

	it("imports walk without throwing", async () => {
		await expect(import("./walk")).resolves.toBeDefined();
	});

	it("imports widget-kind without throwing", async () => {
		await expect(import("./widget-kind")).resolves.toBeDefined();
	});

	it("imports context without throwing", async () => {
		await expect(import("./context")).resolves.toBeDefined();
	});

	it("imports glide/transform without throwing", async () => {
		await expect(import("./glide/transform")).resolves.toBeDefined();
	});

	it("imports glide/coerce without throwing", async () => {
		await expect(import("./glide/coerce")).resolves.toBeDefined();
	});

	it("imports glide/queries without throwing", async () => {
		await expect(import("./glide/queries")).resolves.toBeDefined();
	});

	it("imports glide/reference without throwing", async () => {
		await expect(import("./glide/reference")).resolves.toBeDefined();
	});

	it("imports glide/api without throwing, and does not send a request", async () => {
		const fetchMock = vi.fn();
		vi.stubGlobal("fetch", fetchMock);

		const api = await import("./glide/api");
		expect(api.fetchFormData).toBeTypeOf("function");
		expect(fetchMock).not.toHaveBeenCalled();

		vi.unstubAllGlobals();
	});

	it("imports glide/fetch-client without throwing", async () => {
		await expect(import("./glide/fetch-client")).resolves.toBeDefined();
	});

	it("imports glide/load without throwing", async () => {
		await expect(import("./glide/load")).resolves.toBeDefined();
	});

	it("imports glide/list without throwing", async () => {
		await expect(import("./glide/list")).resolves.toBeDefined();
	});

	it("environment is Node (typeof window is undefined)", () => {
		expect(typeof window).toBe("undefined");
	});
});
