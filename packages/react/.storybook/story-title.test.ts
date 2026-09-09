import { describe, expect, it } from "vitest";
import { componentNameFromTitle } from "./story-title";

describe("componentNameFromTitle", () => {
	it("returns a bare title unchanged", () => {
		expect(componentNameFromTitle("Accordion")).toBe("Accordion");
	});

	it("strips a sidebar group prefix", () => {
		expect(componentNameFromTitle("Components/Accordion")).toBe("Accordion");
	});

	it("strips a nested group prefix down to the last segment", () => {
		expect(componentNameFromTitle("Primitives/Form/Input")).toBe("Input");
	});

	it("strips a trailing display decoration", () => {
		expect(componentNameFromTitle("NowForm 🌟")).toBe("NowForm");
	});

	it("strips both a group prefix and a trailing decoration", () => {
		expect(componentNameFromTitle("Components/NowForm 🌟")).toBe("NowForm");
	});

	it("collapses extra whitespace before taking the first word", () => {
		expect(componentNameFromTitle("Components/NowForm   🌟  extra")).toBe(
			"NowForm",
		);
	});
});
