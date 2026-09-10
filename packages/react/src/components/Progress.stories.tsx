import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Progress } from "./Progress";

const meta = {
	title: "Components/Primitives/Progress",
	component: Progress,
	parameters: { layout: "padded" },
} satisfies Meta<typeof Progress>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

/* ─────────────────────────────────────────────────────────────────────────
 * Default — partial progress, default accent tone
 * ───────────────────────────────────────────────────────────────────────── */

export const Default: Story = {
	args: { value: 45 },
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { Progress } from "@servicenow/react-components";

export default function Story() {
  return <Progress value={45} />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Complete — 100%
 * ───────────────────────────────────────────────────────────────────────── */

export const Complete: Story = {
	args: { value: 100 },
};

makeLiveEditStory(Complete, {
	availableImports,
	code: `
import React from "react";
import { Progress } from "@servicenow/react-components";

export default function Story() {
  return <Progress value={100} />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Indeterminate — value=null (unknown progress duration)
 * ───────────────────────────────────────────────────────────────────────── */

export const Indeterminate: Story = {
	args: { value: null },
};

makeLiveEditStory(Indeterminate, {
	availableImports,
	code: `
import React from "react";
import { Progress } from "@servicenow/react-components";

// A null value is treated as 0% but marks the track as indeterminate
// (data-state="indeterminate") for styling/animation hooks.
export default function Story() {
  return <Progress value={null} />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Positive tone
 * ───────────────────────────────────────────────────────────────────────── */

export const Positive: Story = {
	args: { value: 60, tone: "positive" },
};

makeLiveEditStory(Positive, {
	availableImports,
	code: `
import React from "react";
import { Progress } from "@servicenow/react-components";

export default function Story() {
  return <Progress value={60} tone="positive" />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Caution tone
 * ───────────────────────────────────────────────────────────────────────── */

export const Caution: Story = {
	args: { value: 60, tone: "caution" },
};

makeLiveEditStory(Caution, {
	availableImports,
	code: `
import React from "react";
import { Progress } from "@servicenow/react-components";

export default function Story() {
  return <Progress value={60} tone="caution" />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Negative tone
 * ───────────────────────────────────────────────────────────────────────── */

export const Negative: Story = {
	args: { value: 60, tone: "negative" },
};

makeLiveEditStory(Negative, {
	availableImports,
	code: `
import React from "react";
import { Progress } from "@servicenow/react-components";

export default function Story() {
  return <Progress value={60} tone="negative" />;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Animated — ramps 0 → 100, holds at full, then resets straight back to 0
 * ───────────────────────────────────────────────────────────────────────── */

function AnimatedProgressDemo() {
	const [value, setValue] = React.useState(0);
	const [cycle, setCycle] = React.useState(0);

	React.useEffect(() => {
		const id = setInterval(() => {
			setValue((prev) => (prev < 100 ? prev + 2 : prev));
		}, 30);
		return () => clearInterval(id);
	}, []);

	// The indicator's CSS transition takes --ds-duration-normal (200ms) to
	// visually catch up — holding at 100 for longer than that before
	// resetting is what lets the bar actually reach full before it snaps
	// back, instead of always reversing mid-transition.
	React.useEffect(() => {
		if (value !== 100) return;
		const id = setTimeout(() => {
			setValue(0);
			// Bumping `key` remounts <Progress>, so the reset to 0 is the
			// indicator's *initial* position (no prior value to transition
			// from) instead of an animated transition target — it snaps
			// instantly rather than sliding back down.
			setCycle((c) => c + 1);
		}, 300);
		return () => clearTimeout(id);
	}, [value]);

	return <Progress key={cycle} value={value} />;
}

export const Animated: Story = {
	render: () => <AnimatedProgressDemo />,
};

makeLiveEditStory(Animated, {
	availableImports,
	code: `
import React, { useEffect, useState } from "react";
import { Progress } from "@servicenow/react-components";

export default function Story() {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setValue((v) => (v >= 100 ? 0 : v + 10)), 500);
		return () => clearInterval(id);
  }, []);

  return <Progress value={value} />;
}
`.trim(),
});
