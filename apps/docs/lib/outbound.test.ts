import { describe, expect, it } from "vitest";
import { outboundLink } from "./outbound";

const origin = "https://docs.example.com";

describe("outboundLink", () => {
	it.each([
		["https://github.com/ServiceNow/ui", "github"],
		["https://servicenow.github.io/sdk/", "now-sdk-docs"],
		["https://servicenow.github.io/sdk", "now-sdk-docs"],
		["https://servicenow.github.io/sdkfoo", "other"],
		["https://example.com/", "other"],
	])("sorts %s as %s", (href, destination) => {
		expect(outboundLink(href, origin)).toEqual({ url: href, destination });
	});

	it.each([
		"/docs/react/",
		`${origin}/playground/`,
		"mailto:someone@example.com",
	])("ignores %s", (href) => {
		expect(outboundLink(href, origin)).toBeNull();
	});

	describe("under a base path", () => {
		const site = "https://servicenow.github.io/ui";

		it.each([
			["https://servicenow.github.io/sdk/", "now-sdk-docs"],
			["https://servicenow.github.io/uikit/", "other"],
		])("sorts %s as %s", (href, destination) => {
			expect(outboundLink(href, site)).toEqual({ url: href, destination });
		});

		it.each([
			"https://servicenow.github.io/ui",
			"https://servicenow.github.io/ui/docs/react/",
		])("ignores %s", (href) => {
			expect(outboundLink(href, site)).toBeNull();
		});
	});
});
