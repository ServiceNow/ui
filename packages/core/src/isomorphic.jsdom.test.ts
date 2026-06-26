// @vitest-environment jsdom
/**
 * Isomorphism guard — jsdom environment.
 *
 * Mirrors isomorphic.node.test.ts but runs inside a jsdom context where
 * `window` and `document` exist. All core imports must still be safe: no
 * module should throw or produce side-effects that only work in a real browser.
 */
import { describe, expect, it } from "vitest";

describe("core imports are safe in jsdom (window/document present)", () => {
	it("imports schema helpers without throwing", async () => {
		await expect(import("./schema")).resolves.toBeDefined();
	});

	it("imports walk without throwing", async () => {
		await expect(import("./walk")).resolves.toBeDefined();
	});

	it("imports registry without throwing", async () => {
		await expect(import("./registry")).resolves.toBeDefined();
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

	it("imports glide/api without throwing (lazy transport)", async () => {
		const api = await import("./glide/api");
		expect(api.setHttpClient).toBeTypeOf("function");
	});

	it("imports glide/load without throwing", async () => {
		await expect(import("./glide/load")).resolves.toBeDefined();
	});

	it("imports glide/list without throwing", async () => {
		await expect(import("./glide/list")).resolves.toBeDefined();
	});

	it("environment is jsdom (typeof window is object)", () => {
		expect(typeof window).toBe("object");
		expect(typeof document).toBe("object");
	});
});
