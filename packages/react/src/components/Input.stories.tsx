import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Input } from "./Input";

const meta = {
	title: "Components/Primitives/Input",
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
import { Input } from "@servicenow/nui-react";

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
import { Input } from "@servicenow/nui-react";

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
import { Input } from "@servicenow/nui-react";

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
import { Input } from "@servicenow/nui-react";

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
import { Input } from "@servicenow/nui-react";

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
