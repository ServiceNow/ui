import { ChevronRightIcon, PlusIcon } from "@radix-ui/react-icons";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Button } from "./Button";

const meta = {
	title: "Components/Base/Button",
	component: Button,
	parameters: { layout: "centered" },
	args: { onClick: fn() },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

export const Default: Story = {
	args: { children: "Click me" },
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { Button } from "@servicenow/ui-react";

export default function Story() {
  return <Button>Click me</Button>;
}
`.trim(),
});

export const Secondary: Story = {
	args: { variant: "secondary", children: "Secondary" },
};

makeLiveEditStory(Secondary, {
	availableImports,
	code: `
import React from "react";
import { Button } from "@servicenow/ui-react";

export default function Story() {
  return <Button variant="secondary">Secondary</Button>;
}
`.trim(),
});

export const Negative: Story = {
	args: { variant: "negative", children: "Delete" },
};

makeLiveEditStory(Negative, {
	availableImports,
	code: `
import React from "react";
import { Button } from "@servicenow/ui-react";

export default function Story() {
  return <Button variant="negative">Delete</Button>;
}
`.trim(),
});

export const Small: Story = {
	args: { size: "sm", children: "Small button" },
};

makeLiveEditStory(Small, {
	availableImports,
	code: `
import React from "react";
import { Button } from "@servicenow/ui-react";

export default function Story() {
  return <Button size="sm">Small button</Button>;
}
`.trim(),
});

export const Disabled: Story = {
	args: { disabled: true, children: "Can't click me" },
};

makeLiveEditStory(Disabled, {
	availableImports,
	code: `
import React from "react";
import { Button } from "@servicenow/ui-react";

export default function Story() {
  return <Button disabled>Can't click me</Button>;
}
`.trim(),
});

export const WithIcons: Story = {
	args: {
		children: "Next",
		startIcon: <PlusIcon aria-hidden />,
		endIcon: <ChevronRightIcon aria-hidden />,
	},
};

makeLiveEditStory(WithIcons, {
	availableImports,
	code: `
import React from "react";
import { ChevronRightIcon, PlusIcon } from "@radix-ui/react-icons";
import { Button } from "@servicenow/ui-react";

export default function Story() {
  return (
    <Button
      startIcon={<PlusIcon aria-hidden />}
      endIcon={<ChevronRightIcon aria-hidden />}
    >
      Next
    </Button>
  );
}
`.trim(),
});

export const Sizes: Story = {
	render: () => (
		<div style={{ display: "flex", gap: 12, alignItems: "center" }}>
			<Button size="xs">Extra small</Button>
			<Button size="sm">Small</Button>
			<Button size="md">Medium</Button>
			<Button size="lg">Large</Button>
			<Button size="xl">Extra large</Button>
		</div>
	),
};

makeLiveEditStory(Sizes, {
	availableImports,
	code: `
import React from "react";
import { Button } from "@servicenow/ui-react";

export default function Story() {
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <Button size="xs">Extra small</Button>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
      <Button size="xl">Extra large</Button>
    </div>
  );
}
`.trim(),
});

export const FullWidth: Story = {
	tags: ["interaction"],
	render: () => (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				gap: 8,
				width: 240,
			}}
		>
			<Button fullWidth>Book desk</Button>
			<Button variant="secondary" fullWidth>
				Check in
			</Button>
			<Button variant="tertiary" fullWidth>
				Edit desk
			</Button>
		</div>
	),
	play: async ({ canvas }) => {
		for (const button of await canvas.findAllByRole("button")) {
			await expect(button.offsetWidth).toBe(button.parentElement?.clientWidth);
		}
	},
};

makeLiveEditStory(FullWidth, {
	availableImports,
	code: `
import React from "react";
import { Button } from "@servicenow/ui-react";

export default function Story() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, width: 240 }}>
      <Button fullWidth>Book desk</Button>
      <Button variant="secondary" fullWidth>
        Check in
      </Button>
      <Button variant="tertiary" fullWidth>
        Edit desk
      </Button>
    </div>
  );
}
`.trim(),
});
