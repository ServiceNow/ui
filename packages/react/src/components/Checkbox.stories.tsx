import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Checkbox } from "./Checkbox";

const meta = {
	title: "Components/Primitives/Checkbox",
	component: Checkbox,
	parameters: { layout: "centered" },
	argTypes: { onCheckedChange: { action: "checkedChange" } },
	args: { onCheckedChange: fn() },
} satisfies Meta<typeof Checkbox>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

/* ─────────────────────────────────────────────────────────────────────────
 * Default — unchecked, with a label
 * ───────────────────────────────────────────────────────────────────────── */

export const Default: Story = {
	args: { defaultChecked: false, label: "Accept terms and conditions" },
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { Checkbox } from "@servicenow/react-components";

export default function Story() {
  return (
    <Checkbox defaultChecked={false} label="Accept terms and conditions" />
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Checked — starts checked (uncontrolled)
 * ───────────────────────────────────────────────────────────────────────── */

export const Checked: Story = {
	args: { defaultChecked: true, label: "Subscribe to newsletter" },
};

makeLiveEditStory(Checked, {
	availableImports,
	code: `
import React from "react";
import { Checkbox } from "@servicenow/react-components";

export default function Story() {
  return <Checkbox defaultChecked={true} label="Subscribe to newsletter" />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Indeterminate — the "some but not all" tri-state, via CheckedState
 * ───────────────────────────────────────────────────────────────────────── */

export const Indeterminate: Story = {
	args: { defaultChecked: "indeterminate", label: "Select all items" },
};

makeLiveEditStory(Indeterminate, {
	availableImports,
	code: `
import React from "react";
import { Checkbox } from "@servicenow/react-components";

// "indeterminate" renders a dash instead of a check mark.
export default function Story() {
  return <Checkbox defaultChecked="indeterminate" label="Select all items" />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Disabled — unchecked and non-interactive
 * ───────────────────────────────────────────────────────────────────────── */

export const Disabled: Story = {
	args: { disabled: true, label: "Unavailable option" },
};

makeLiveEditStory(Disabled, {
	availableImports,
	code: `
import React from "react";
import { Checkbox } from "@servicenow/react-components";

export default function Story() {
  return <Checkbox disabled label="Unavailable option" />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * DisabledChecked — checked and non-interactive
 * ───────────────────────────────────────────────────────────────────────── */

export const DisabledChecked: Story = {
	args: { disabled: true, defaultChecked: true, label: "Locked-in choice" },
};

makeLiveEditStory(DisabledChecked, {
	availableImports,
	code: `
import React from "react";
import { Checkbox } from "@servicenow/react-components";

export default function Story() {
  return <Checkbox disabled defaultChecked label="Locked-in choice" />;
}
`.trim(),
});
