import type { WidgetContext } from "@servicenow/ui-sdk";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FieldWrapper, useFieldA11y } from "./FieldWrapper";
import { Field, Input } from "./Input";
import { NowField } from "./NowField";
import { NowForm } from "./NowForm";
import { RadioGroup, RadioGroupItem } from "./RadioGroup";
import { ToggleGroup, ToggleGroupItem } from "./Toggle";

describe("Field names and describes the control it wraps", () => {
	it("names an Input through the label's for", () => {
		render(
			<Field label="Short description" htmlFor="sd">
				<Input id="sd" />
			</Field>,
		);
		expect(
			screen.getByRole("textbox", { name: "Short description" }),
		).toBeTruthy();
	});

	it("describes an Input with its error", () => {
		render(
			<Field
				label="Caller email"
				htmlFor="ce"
				hint="Work address"
				error="Enter a valid email address."
			>
				<Input id="ce" invalid />
			</Field>,
		);
		expect(
			screen.getByRole("textbox", {
				name: "Caller email",
				description: "Enter a valid email address.",
			}),
		).toBeTruthy();
	});

	it("describes an Input with its hint and marks it invalid only with an error", () => {
		const { rerender } = render(
			<Field label="Caller email" hint="Work address">
				<Input />
			</Field>,
		);
		const input = screen.getByRole("textbox", {
			name: "Caller email",
			description: "Work address",
		});
		expect(input.getAttribute("aria-invalid")).toBeNull();
		rerender(
			<Field label="Caller email" hint="Work address" error="Required.">
				<Input />
			</Field>,
		);
		expect(input.getAttribute("aria-invalid")).toBe("true");
	});

	it("names a ToggleGroup", () => {
		render(
			<Field label="Time slot" htmlFor="slot">
				<ToggleGroup id="slot" type="single">
					<ToggleGroupItem value="am">Morning</ToggleGroupItem>
					<ToggleGroupItem value="pm">Afternoon</ToggleGroupItem>
				</ToggleGroup>
			</Field>,
		);
		expect(screen.getByRole("group", { name: "Time slot" })).toBeTruthy();
	});

	it("names a RadioGroup", () => {
		render(
			<Field label="Floor" htmlFor="floor">
				<RadioGroup id="floor">
					<RadioGroupItem value="1" label="Floor 1" />
					<RadioGroupItem value="2" label="Floor 2" />
				</RadioGroup>
			</Field>,
		);
		expect(screen.getByRole("radiogroup", { name: "Floor" })).toBeTruthy();
	});

	it("keeps the outer label on a group inside a Field with no label", () => {
		render(
			<Field label="Floor">
				<Field hint="Pick one">
					<RadioGroup>
						<RadioGroupItem value="1" label="Floor 1" />
					</RadioGroup>
				</Field>
			</Field>,
		);
		expect(
			screen.getByRole("radiogroup", {
				name: "Floor",
				description: "Pick one",
			}),
		).toBeTruthy();
	});

	it("names each Input in labelled Fields inside an outer Field", () => {
		render(
			<Field label="Birthday">
				<Field label="Month">
					<Input />
				</Field>
				<Field label="Day">
					<Input />
				</Field>
			</Field>,
		);
		const month = screen.getByRole("textbox", { name: "Month" });
		const day = screen.getByRole("textbox", { name: "Day" });
		expect(month.id).not.toBe(day.id);
	});

	it("keeps an explicit aria-label on the group", () => {
		render(
			<Field label="Floor">
				<RadioGroup aria-label="Building floor">
					<RadioGroupItem value="1" label="Floor 1" />
				</RadioGroup>
			</Field>,
		);
		expect(
			screen.getByRole("radiogroup", { name: "Building floor" }),
		).toBeTruthy();
	});
});

describe("FieldWrapper names group controls in a NowForm widget", () => {
	const schema = {
		type: "object" as const,
		properties: { floor: { type: "string" as const, title: "Floor" } },
	};

	it('renders a fieldset for labelTag="legend" and names the RadioGroup', () => {
		const widget = (ctx: WidgetContext) => (
			<FieldWrapper ctx={ctx} labelTag="legend">
				<RadioGroup>
					<RadioGroupItem value="1" label="Floor 1" />
					<RadioGroupItem value="2" label="Floor 2" />
				</RadioGroup>
			</FieldWrapper>
		);
		const { container } = render(
			<NowForm schema={schema} widgetMap={{ string: widget }} />,
		);
		expect(screen.getByRole("radiogroup", { name: "Floor" })).toBeTruthy();
		const legend = container.querySelector("legend.ds-form__label");
		expect(legend).not.toBeNull();
		expect(legend?.parentElement?.tagName).toBe("FIELDSET");
	});

	it("exposes the label id for a composite control", () => {
		function DateParts() {
			const a11y = useFieldA11y();
			return (
				<fieldset aria-labelledby={a11y?.labelId}>
					<input aria-label="month" />
					<input aria-label="day" />
				</fieldset>
			);
		}
		const widget = (ctx: WidgetContext) => (
			<FieldWrapper ctx={ctx}>
				<DateParts />
			</FieldWrapper>
		);
		render(<NowForm schema={schema} widgetMap={{ string: widget }} />);
		expect(screen.getByRole("group", { name: "Floor" })).toBeTruthy();
	});
});

describe("the built-in radio widget in a NowForm", () => {
	it("describes the radio group with the field's description", () => {
		const schema = {
			type: "object" as const,
			properties: {
				floor: {
					type: "string" as const,
					title: "Floor",
					description: "Where the desk is",
					enum: ["1", "2"],
				},
			},
		};
		render(
			<NowForm schema={schema} selective>
				<NowField name="floor" widget="radio" />
			</NowForm>,
		);
		expect(
			screen.getByRole("radiogroup", {
				name: "Floor",
				description: "Where the desk is",
			}),
		).toBeTruthy();
	});
});
