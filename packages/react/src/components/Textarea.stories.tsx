import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Textarea } from "./Textarea";

const meta = {
	title: "Components/Primitives/Textarea",
	component: Textarea,
	parameters: { layout: "centered" },
	args: { onChange: fn() },
} satisfies Meta<typeof Textarea>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

export const Default: Story = {
	args: { placeholder: "Type here...", rows: 4 },
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { Textarea } from "@servicenow/react-components";

export default function Story() {
  return <Textarea placeholder="Type here..." rows={4} />;
}
`.trim(),
});

export const Disabled: Story = {
	args: { defaultValue: "Nothing to edit here.", rows: 4, disabled: true },
};

makeLiveEditStory(Disabled, {
	availableImports,
	code: `
import React from "react";
import { Textarea } from "@servicenow/react-components";

export default function Story() {
  return (
    <Textarea defaultValue="Nothing to edit here." rows={4} disabled />
  );
}
`.trim(),
});

export const Invalid: Story = {
	args: { defaultValue: "Too short", rows: 4, invalid: true },
};

makeLiveEditStory(Invalid, {
	availableImports,
	code: `
import React from "react";
import { Textarea } from "@servicenow/react-components";

export default function Story() {
  return <Textarea defaultValue="Too short" rows={4} invalid />;
}
`.trim(),
});

export const WithDefaultValue: Story = {
	args: {
		defaultValue:
			"This textarea starts pre-filled with a longer block of text to show wrapping.",
		rows: 4,
	},
};

makeLiveEditStory(WithDefaultValue, {
	availableImports,
	code: `
import React from "react";
import { Textarea } from "@servicenow/react-components";

export default function Story() {
  return (
    <Textarea
      defaultValue="This textarea starts pre-filled with a longer block of text to show wrapping."
      rows={4}
    />
  );
}
`.trim(),
});
