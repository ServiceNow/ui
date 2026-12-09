import { describe, expect, it } from "vitest";
import { templateInfo } from "./template-info";

describe("templateInfo", () => {
	it("names a docs example", () => {
		expect(templateInfo("example:Tabs")).toEqual({
			template: "Tabs",
			kind: "docs-example",
		});
	});

	it("names a built-in template", () => {
		expect(templateInfo("incident-list")).toEqual({
			template: "incident-list",
			kind: "built-in",
		});
	});

	it("doesn't name your own template", () => {
		expect(templateInfo("mine-mxf3ngll")).toEqual({ kind: "mine" });
	});
});
