import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { DatePicker } from "./DatePicker";
import { Field } from "./Input";

const meta = {
	title: "Components/Base/DatePicker",
	component: DatePicker,
	parameters: { layout: "centered" },
	argTypes: { onValueChange: { action: "valueChange" } },
	args: { onValueChange: fn(), "aria-label": "Date" },
	decorators: [
		(Story) => (
			<div style={{ width: 280 }}>
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof DatePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

export const Default: Story = {
	args: { defaultValue: "2026-08-18" },
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React, { useState } from "react";
import { DatePicker, Field } from "@servicenow/ui-react";

export default function Story() {
  const [due, setDue] = useState<string | undefined>("2026-08-18");
  return (
    <Field label="Due date" htmlFor="due">
      <DatePicker id="due" value={due} onValueChange={setDue} />
    </Field>
  );
}
`.trim(),
});

export const WithTime: Story = {
	name: "With time",
	args: { withTime: true, defaultValue: "2026-08-18T09:30" },
};

export const Locale: Story = {
	args: {
		defaultValue: "2026-08-18",
		locale: "de-DE",
		labels: {
			trigger: "Datum wählen",
			previousMonth: "Vorheriger Monat",
			nextMonth: "Nächster Monat",
		},
	},
};

export const InField: Story = {
	name: "In a field",
	render: (args) => (
		<Field label="Due date" htmlFor="story-due" hint="Pick or type a date.">
			<DatePicker {...args} id="story-due" aria-label={undefined} />
		</Field>
	),
	args: { defaultValue: "2026-08-18" },
};

export const Open: Story = {
	tags: ["interaction"],
	args: { defaultValue: "2026-08-18", locale: "en-US" },
	play: async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Choose date" }));
		const body = within(canvasElement.ownerDocument.body);
		const grid = await body.findByRole("grid", { name: "August 2026" });
		await expect(
			within(grid).getByRole("button", { name: /August 18, 2026/ }),
		).toHaveFocus();
		await userEvent.keyboard("{ArrowRight}{Enter}");
		await expect(args.onValueChange).toHaveBeenCalledWith("2026-08-19");
		await userEvent.click(canvas.getByRole("button", { name: "Choose date" }));
	},
};
