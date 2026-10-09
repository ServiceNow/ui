import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Slider } from "./Slider";

const meta = {
	title: "Components/Primitives/Slider",
	component: Slider,
	parameters: { layout: "centered" },
	argTypes: { onValueChange: { action: "valueChange" } },
	args: { onValueChange: fn() },
} satisfies Meta<typeof Slider>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

/* ─────────────────────────────────────────────────────────────────────────
 * Default — single thumb, defaults to [50] over a 0-100 range
 * ───────────────────────────────────────────────────────────────────────── */

export const Default: Story = {
	args: { defaultValue: [50] },
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { Slider } from "@servicenow/nui-react";

export default function Story() {
  return <Slider defaultValue={[50]} />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Range — two values render two thumbs (thumb count follows array length)
 * ───────────────────────────────────────────────────────────────────────── */

export const Range: Story = {
	args: { defaultValue: [25, 75] },
};

makeLiveEditStory(Range, {
	availableImports,
	code: `
import React from "react";
import { Slider } from "@servicenow/nui-react";

// One thumb is rendered per value in the array, so two values make a range.
export default function Story() {
  return <Slider defaultValue={[25, 75]} />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Labelled — the thumb carries role="slider", so the name has to reach it
 * ───────────────────────────────────────────────────────────────────────── */

export const Labelled: Story = {
	args: { defaultValue: [30], "aria-label": "Age in days" },
};

makeLiveEditStory(Labelled, {
	availableImports,
	code: `
import React from "react";
import { Slider } from "@servicenow/nui-react";

// A single-thumb slider takes its accessible name from the root. Without one the
// thumb falls back to "Value 1", which says nothing about what the value means.
export default function Story() {
  return <Slider defaultValue={[30]} aria-label="Age in days" />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * LabelledRange — thumbLabels names each end of a range
 * ───────────────────────────────────────────────────────────────────────── */

export const LabelledRange: Story = {
	args: {
		defaultValue: [25, 75],
		thumbLabels: ["Minimum age", "Maximum age"],
	},
};

makeLiveEditStory(LabelledRange, {
	availableImports,
	code: `
import React from "react";
import { Slider } from "@servicenow/nui-react";

// One root name can't tell two thumbs apart, so name each end instead.
export default function Story() {
  return (
    <Slider
      defaultValue={[25, 75]}
      thumbLabels={["Minimum age", "Maximum age"]}
    />
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Stepped — custom min/max/step
 * ───────────────────────────────────────────────────────────────────────── */

export const Stepped: Story = {
	args: { defaultValue: [5], min: 0, max: 10, step: 1 },
};

makeLiveEditStory(Stepped, {
	availableImports,
	code: `
import React from "react";
import { Slider } from "@servicenow/nui-react";

export default function Story() {
  return <Slider defaultValue={[5]} min={0} max={10} step={1} />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Disabled — non-interactive
 * ───────────────────────────────────────────────────────────────────────── */

export const Disabled: Story = {
	args: { defaultValue: [30], disabled: true },
};

makeLiveEditStory(Disabled, {
	availableImports,
	code: `
import React from "react";
import { Slider } from "@servicenow/nui-react";

export default function Story() {
  return <Slider defaultValue={[30]} disabled />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Vertical — orientation="vertical" (ds-slider grows to a fixed height)
 * ───────────────────────────────────────────────────────────────────────── */

export const Vertical: Story = {
	args: { defaultValue: [40], orientation: "vertical" },
};

makeLiveEditStory(Vertical, {
	availableImports,
	code: `
import React from "react";
import { Slider } from "@servicenow/nui-react";

export default function Story() {
  return <Slider defaultValue={[40]} orientation="vertical" />;
}
`.trim(),
});
