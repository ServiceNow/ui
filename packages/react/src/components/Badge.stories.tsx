import type { Meta, StoryObj } from "@storybook/react";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Badge } from "./Badge";

const meta = {
	title: "Components/Primitives/Badge",
	component: Badge,
	parameters: { layout: "centered" },
} satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

export const Default: Story = {
	args: { children: "Default" },
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { Badge } from "@servicenow/nui-react";

export default function Story() {
  return <Badge>Default</Badge>;
}
`.trim(),
});

export const Positive: Story = {
	args: { tone: "positive", children: "Resolved" },
};

makeLiveEditStory(Positive, {
	availableImports,
	code: `
import React from "react";
import { Badge } from "@servicenow/nui-react";

export default function Story() {
  return <Badge tone="positive">Resolved</Badge>;
}
`.trim(),
});

export const Negative: Story = {
	args: { tone: "negative", children: "Critical" },
};

makeLiveEditStory(Negative, {
	availableImports,
	code: `
import React from "react";
import { Badge } from "@servicenow/nui-react";

export default function Story() {
  return <Badge tone="negative">Critical</Badge>;
}
`.trim(),
});

export const Outline: Story = {
	args: { tone: "outline", children: "Draft" },
};

makeLiveEditStory(Outline, {
	availableImports,
	code: `
import React from "react";
import { Badge } from "@servicenow/nui-react";

export default function Story() {
  return <Badge tone="outline">Draft</Badge>;
}
`.trim(),
});

export const WithDot: Story = {
	args: { tone: "accent", dot: true, children: "In progress" },
};

makeLiveEditStory(WithDot, {
	availableImports,
	code: `
import React from "react";
import { Badge } from "@servicenow/nui-react";

export default function Story() {
  return (
    <Badge tone="accent" dot>
      In progress
    </Badge>
  );
}
`.trim(),
});

export const Sizes: Story = {
	render: () => (
		<div style={{ display: "flex", gap: 8, alignItems: "center" }}>
			<Badge size="xs">Extra small</Badge>
			<Badge size="sm">Small</Badge>
			<Badge size="md">Medium</Badge>
			<Badge size="lg">Large</Badge>
		</div>
	),
};

makeLiveEditStory(Sizes, {
	availableImports,
	code: `
import React from "react";
import { Badge } from "@servicenow/nui-react";

export default function Story() {
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <Badge size="xs">Extra small</Badge>
      <Badge size="sm">Small</Badge>
      <Badge size="md">Medium</Badge>
      <Badge size="lg">Large</Badge>
    </div>
  );
}
`.trim(),
});
