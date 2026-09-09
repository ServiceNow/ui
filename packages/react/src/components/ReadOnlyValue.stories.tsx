import type { Meta, StoryObj } from "@storybook/react";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { ReadOnlyValue } from "./ReadOnlyValue";

const meta = {
	title: "Components/Primitives/ReadOnlyValue",
	component: ReadOnlyValue,
	parameters: { layout: "centered" },
} satisfies Meta<typeof ReadOnlyValue>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

/* ─────────────────────────────────────────────────────────────────────────
 * Default — a resolved display string
 * ───────────────────────────────────────────────────────────────────────── */

export const Default: Story = {
	args: {
		value: "In Progress",
		name: "state",
	},
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { ReadOnlyValue } from "@servicenow/react-components";

export default function Story() {
  return <ReadOnlyValue value="In Progress" name="state" />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Empty — blank value renders as an em dash
 * ───────────────────────────────────────────────────────────────────────── */

export const Empty: Story = {
	args: {
		value: "",
		name: "assigned_to",
	},
};

makeLiveEditStory(Empty, {
	availableImports,
	code: `
import React from "react";
import { ReadOnlyValue } from "@servicenow/react-components";

export default function Story() {
  return <ReadOnlyValue value="" name="assigned_to" />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * ReferenceDisplayValue — a reference field's server-supplied label
 * ───────────────────────────────────────────────────────────────────────── */

export const ReferenceDisplayValue: Story = {
	args: {
		value: "Beth Anglin",
		name: "assigned_to",
	},
};

makeLiveEditStory(ReferenceDisplayValue, {
	availableImports,
	code: `
import React from "react";
import { ReadOnlyValue } from "@servicenow/react-components";

export default function Story() {
  return <ReadOnlyValue value="Beth Anglin" name="assigned_to" />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * CustomClassName — an extra className merged onto the wrapper
 * ───────────────────────────────────────────────────────────────────────── */

export const CustomClassName: Story = {
	args: {
		value: "INC0010001",
		name: "number",
		className: "custom-readonly-value",
	},
};

makeLiveEditStory(CustomClassName, {
	availableImports,
	code: `
import React from "react";
import { ReadOnlyValue } from "@servicenow/react-components";

export default function Story() {
  return (
    <ReadOnlyValue
      value="INC0010001"
      name="number"
      className="custom-readonly-value"
    />
  );
}
`.trim(),
});
