import { describe, expect, it } from "vitest";

/**
 * Each inject function uses a module-level `injected` flag that flips to true
 * on first call. We test both the injection and idempotency within the same
 * test to avoid cross-test contamination from the shared module state.
 */

describe("ensureProtoStyles", () => {
	it("injects a style element and is idempotent", async () => {
		const { ensureProtoStyles } = await import("./inject-proto");

		expect(document.getElementById("now-schema-ui-proto")).toBeNull();
		ensureProtoStyles();
		const el = document.getElementById("now-schema-ui-proto");
		expect(el).toBeInTheDocument();
		expect(el?.tagName).toBe("STYLE");

		// Second call should be a no-op
		ensureProtoStyles();
		expect(document.querySelectorAll("#now-schema-ui-proto")).toHaveLength(1);
	});
});

describe("ensureBaseStyles", () => {
	it("injects a style element and is idempotent", async () => {
		const { ensureBaseStyles } = await import("./inject-static");

		expect(document.getElementById("now-schema-ui-base")).toBeNull();
		ensureBaseStyles();
		const el = document.getElementById("now-schema-ui-base");
		expect(el).toBeInTheDocument();
		expect(el?.tagName).toBe("STYLE");

		ensureBaseStyles();
		expect(document.querySelectorAll("#now-schema-ui-base")).toHaveLength(1);
	});
});

describe("ensureDaisyuiStyles", () => {
	it("injects theme and DaisyUI style elements and is idempotent", async () => {
		const { ensureDaisyuiStyles } = await import("./inject-daisyui");

		expect(document.getElementById("karuna-theme")).toBeNull();
		expect(document.getElementById("daisyui-css")).toBeNull();
		ensureDaisyuiStyles();
		expect(document.getElementById("karuna-theme")).toBeInTheDocument();
		expect(document.getElementById("daisyui-css")).toBeInTheDocument();

		ensureDaisyuiStyles();
		expect(document.querySelectorAll("#karuna-theme")).toHaveLength(1);
		expect(document.querySelectorAll("#daisyui-css")).toHaveLength(1);
	});
});
