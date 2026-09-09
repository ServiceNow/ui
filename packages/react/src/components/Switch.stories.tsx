import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Switch } from "./Switch";

const meta = {
	title: "Components/Primitives/Switch",
	component: Switch,
	parameters: { layout: "centered" },
	argTypes: { onCheckedChange: { action: "checkedChange" } },
	args: { onCheckedChange: fn() },
} satisfies Meta<typeof Switch>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

/* ─────────────────────────────────────────────────────────────────────────
 * Default — off, no label
 * ───────────────────────────────────────────────────────────────────────── */

export const Default: Story = {
	args: { defaultChecked: false },
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { Switch } from "@servicenow/react-components";

export default function Story() {
  return <Switch defaultChecked={false} />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * WithLabel — on, with an associated label
 * ───────────────────────────────────────────────────────────────────────── */

export const WithLabel: Story = {
	args: { defaultChecked: true, label: "Enable notifications" },
};

makeLiveEditStory(WithLabel, {
	availableImports,
	code: `
import React from "react";
import { Switch } from "@servicenow/react-components";

export default function Story() {
  return <Switch defaultChecked label="Enable notifications" />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Disabled — off and non-interactive
 * ───────────────────────────────────────────────────────────────────────── */

export const Disabled: Story = {
	args: { disabled: true, label: "Unavailable setting" },
};

makeLiveEditStory(Disabled, {
	availableImports,
	code: `
import React from "react";
import { Switch } from "@servicenow/react-components";

export default function Story() {
  return <Switch disabled label="Unavailable setting" />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * DisabledChecked — on and non-interactive
 * ───────────────────────────────────────────────────────────────────────── */

export const DisabledChecked: Story = {
	args: { disabled: true, defaultChecked: true, label: "Locked-in setting" },
};

makeLiveEditStory(DisabledChecked, {
	availableImports,
	code: `
import React from "react";
import { Switch } from "@servicenow/react-components";

export default function Story() {
  return <Switch disabled defaultChecked label="Locked-in setting" />;
}
`.trim(),
});
