import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Button } from "./Button";
import { Input } from "./Input";

const meta = {
	title: "Components/Base/Input",
	component: Input,
	parameters: { layout: "centered" },
	args: { onChange: fn() },
} satisfies Meta<typeof Input>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

export const Default: Story = {
	args: { placeholder: "Type here..." },
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { Input } from "@servicenow/ui-react";

export default function Story() {
  return <Input placeholder="Type here..." />;
}
`.trim(),
});

export const Disabled: Story = {
	args: { placeholder: "Can't touch this", disabled: true },
};

makeLiveEditStory(Disabled, {
	availableImports,
	code: `
import React from "react";
import { Input } from "@servicenow/ui-react";

export default function Story() {
  return <Input placeholder="Can't touch this" disabled />;
}
`.trim(),
});

export const Invalid: Story = {
	args: { defaultValue: "not-an-email", invalid: true },
};

makeLiveEditStory(Invalid, {
	availableImports,
	code: `
import React from "react";
import { Input } from "@servicenow/ui-react";

export default function Story() {
  return <Input defaultValue="not-an-email" invalid />;
}
`.trim(),
});

export const WithIcons: Story = {
	args: {
		placeholder: "0.00",
		startIcon: "$",
		endIcon: "USD",
	},
};

makeLiveEditStory(WithIcons, {
	availableImports,
	code: `
import React from "react";
import { Input } from "@servicenow/ui-react";

export default function Story() {
  return (
    <Input placeholder="0.00" startIcon="$" endIcon="USD" />
  );
}
`.trim(),
});

export const Sizes: Story = {
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
			<Input size="xs" placeholder="Extra small" aria-label="Extra small" />
			<Input size="sm" placeholder="Small" aria-label="Small" />
			<Input size="md" placeholder="Medium" aria-label="Medium" />
			<Input size="lg" placeholder="Large" aria-label="Large" />
		</div>
	),
};

makeLiveEditStory(Sizes, {
	availableImports,
	code: `
import React from "react";
import { Input } from "@servicenow/ui-react";

export default function Story() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Input size="xs" placeholder="Extra small" aria-label="Extra small" />
      <Input size="sm" placeholder="Small" aria-label="Small" />
      <Input size="md" placeholder="Medium" aria-label="Medium" />
      <Input size="lg" placeholder="Large" aria-label="Large" />
    </div>
  );
}
`.trim(),
});

export const WithEndAction: Story = {
	render: () => (
		<form>
			<Input
				aria-label="Question"
				placeholder="Ask anything"
				endAction={
					<Button type="submit" size="xs">
						Ask AI
					</Button>
				}
			/>
		</form>
	),
	tags: ["!dev", "interaction"],
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const user = userEvent.setup();
		const input = canvas.getByRole("textbox", { name: "Question" });
		const button = canvas.getByRole("button", { name: "Ask AI" });
		const form = canvasElement.querySelector("form");
		expect(form).not.toBeNull();
		const onSubmit = fn((event: Event) => event.preventDefault());
		form?.addEventListener("submit", onSubmit);

		const rect = button.getBoundingClientRect();
		expect(
			document.elementFromPoint(
				rect.left + rect.width / 2,
				rect.top + rect.height / 2,
			),
		).toBe(button);
		expect(
			Number.parseFloat(getComputedStyle(input).paddingRight),
		).toBeGreaterThanOrEqual(rect.width);

		await user.click(button);
		expect(onSubmit).toHaveBeenCalledTimes(1);

		await user.click(input);
		await user.tab();
		expect(button).toHaveFocus();
	},
};

makeLiveEditStory(WithEndAction, {
	availableImports,
	code: `
import React from "react";
import { Button, Input } from "@servicenow/ui-react";

export default function Story() {
  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <Input
        aria-label="Question"
        placeholder="Ask anything"
        endAction={<Button type="submit" size="xs">Ask AI</Button>}
      />
    </form>
  );
}
`.trim(),
});
