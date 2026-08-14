import { ChevronRightIcon, PlusIcon } from "@radix-ui/react-icons";
import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Button } from "./Button";

const meta = {
	title: "Button",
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
import { Button } from "@servicenow/react-components";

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
import { Button } from "@servicenow/react-components";

export default function Story() {
  return <Button variant="secondary">Secondary</Button>;
}
`.trim(),
});

export const Danger: Story = {
	args: { variant: "danger", children: "Delete" },
};

makeLiveEditStory(Danger, {
	availableImports,
	code: `
import React from "react";
import { Button } from "@servicenow/react-components";

export default function Story() {
  return <Button variant="danger">Delete</Button>;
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
import { Button } from "@servicenow/react-components";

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
import { Button } from "@servicenow/react-components";

export default function Story() {
  return <Button disabled>Can't click me</Button>;
}
`.trim(),
});

export const WithIcons: Story = {
	args: {
		children: "Next",
		leadingIcon: <PlusIcon aria-hidden />,
		trailingIcon: <ChevronRightIcon aria-hidden />,
	},
};

makeLiveEditStory(WithIcons, {
	availableImports,
	code: `
import React from "react";
import { ChevronRightIcon, PlusIcon } from "@radix-ui/react-icons";
import { Button } from "@servicenow/react-components";

export default function Story() {
  return (
    <Button
      leadingIcon={<PlusIcon aria-hidden />}
      trailingIcon={<ChevronRightIcon aria-hidden />}
    >
      Next
    </Button>
  );
}
`.trim(),
});
