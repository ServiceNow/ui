import { describe, expect, it } from "vitest";
import { getQueryGroupBy, removeQueryTerms } from "./encoded-query";

describe("removeQueryTerms", () => {
	it.each([
		["active=true^ORDERBYnumber^ORDERBYDESCopened_at", "active=true"],
		["active=true^NQpriority=1^ORDERBYnumber", "active=true^NQpriority=1"],
		["short_descriptionLIKEa^^b^ORDERBYnumber", "short_descriptionLIKEa^^b"],
		["^active=true^ORDERBYnumber^", "active=true"],
	])("removes the ORDERBY terms from %s", (query, expected) => {
		expect(removeQueryTerms(query, ["ORDERBY"])).toBe(expected);
	});
});

describe("getQueryGroupBy", () => {
	it.each([
		["active=true^GROUPBYstate^GROUPBYimpact", "state"],
		["active=true^ORDERBYnumber", undefined],
		[undefined, undefined],
	])("reads the first GROUPBY field of %s", (query, expected) => {
		expect(getQueryGroupBy(query)).toBe(expected);
	});
});
