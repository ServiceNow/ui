import type { Meta, StoryObj } from "@storybook/react";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Avatar } from "./Avatar";

const meta = {
	title: "Components/Primitives/Avatar",
	component: Avatar,
	parameters: { layout: "centered" },
} satisfies Meta<typeof Avatar>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

export const Default: Story = {
	args: { fallback: "JD" },
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { Avatar } from "@servicenow/react-components";

export default function Story() {
  return <Avatar fallback="JD" />;
}
`.trim(),
});

export const WithImage: Story = {
	args: {
		src: "https://i.pravatar.cc/64?img=12",
		alt: "Jane Doe",
		fallback: "JD",
	},
};

makeLiveEditStory(WithImage, {
	availableImports,
	code: `
import React from "react";
import { Avatar } from "@servicenow/react-components";

export default function Story() {
  return (
    <Avatar src="https://i.pravatar.cc/64?img=12" alt="Jane Doe" fallback="JD" />
  );
}
`.trim(),
});

export const BrokenImage: Story = {
	args: {
		src: "/does-not-exist.png",
		alt: "Ana Braun",
		fallback: "AB",
	},
};

makeLiveEditStory(BrokenImage, {
	availableImports,
	code: `
import React from "react";
import { Avatar } from "@servicenow/react-components";

// When the image fails to load, the fallback content is shown instead
// (after a short delay so a fast-loading image doesn't flash the fallback).
export default function Story() {
  return (
    <Avatar src="/does-not-exist.png" alt="Ana Braun" fallback="AB" />
  );
}
`.trim(),
});

export const Sizes: Story = {
	render: () => (
		<div style={{ display: "flex", alignItems: "center", gap: 12 }}>
			<Avatar size="sm" fallback="SM" />
			<Avatar size="md" fallback="MD" />
			<Avatar size="lg" fallback="LG" />
		</div>
	),
};

makeLiveEditStory(Sizes, {
	availableImports,
	code: `
import React from "react";
import { Avatar } from "@servicenow/react-components";

export default function Story() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <Avatar size="sm" fallback="SM" />
      <Avatar size="md" fallback="MD" />
      <Avatar size="lg" fallback="LG" />
    </div>
  );
}
`.trim(),
});
