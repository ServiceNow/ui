import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { fn } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Typeahead } from "./Typeahead";

const meta = {
	title: "Components/Primitives/Typeahead",
	component: Typeahead,
	parameters: { layout: "centered" },
	// Default stubs so every story satisfies Typeahead's required props
	// (options/onSearch/onSelect) at the type level. Default/WithClearButton
	// ignore these entirely in favor of a controlled `render` wrapper; the
	// other stories layer their own `options`/handlers on top via `args`.
	args: { options: [], onSearch: fn(), onSelect: fn() },
} satisfies Meta<typeof Typeahead>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

const FRUITS = [
	{ value: "apple", label: "Apple" },
	{ value: "banana", label: "Banana" },
	{ value: "cherry", label: "Cherry" },
	{ value: "date", label: "Date" },
	{ value: "elderberry", label: "Elderberry" },
];

/* ─────────────────────────────────────────────────────────────────────────
 * Default — static option list, filtered client-side as the user types.
 * Typeahead has no internal notion of "the data"; it just surfaces
 * `options` and reports the query/selection back through callbacks, so a
 * meaningful demo needs a small controlled wrapper.
 * ───────────────────────────────────────────────────────────────────────── */

function DefaultDemo() {
	const [query, setQuery] = React.useState("");
	const [selected, setSelected] = React.useState<{
		value: string;
		label: string;
	} | null>(null);

	const options = FRUITS.filter((f) =>
		f.label.toLowerCase().includes(query.toLowerCase()),
	);

	return (
		<Typeahead
			options={options}
			valueLabel={selected?.label ?? ""}
			selectedValue={selected?.value}
			onSearch={setQuery}
			onSelect={setSelected}
			placeholder="Search fruits…"
		/>
	);
}

export const Default: Story = {
	render: () => <DefaultDemo />,
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React, { useState } from "react";
import { Typeahead } from "@servicenow/nui-react";

const FRUITS = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "date", label: "Date" },
  { value: "elderberry", label: "Elderberry" },
];

export default function Story() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);

  const options = FRUITS.filter((f) =>
    f.label.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <Typeahead
      options={options}
      valueLabel={selected?.label ?? ""}
      selectedValue={selected?.value}
      onSearch={setQuery}
      onSelect={setSelected}
      placeholder="Search fruits…"
    />
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * WithClearButton — starts pre-selected; `onClear` is provided so the clear
 * affordance (× button) shows and resets the selection.
 * ───────────────────────────────────────────────────────────────────────── */

function WithClearButtonDemo() {
	const [query, setQuery] = React.useState("");
	const [selected, setSelected] = React.useState<{
		value: string;
		label: string;
	} | null>(FRUITS[1]);

	const options = FRUITS.filter((f) =>
		f.label.toLowerCase().includes(query.toLowerCase()),
	);

	return (
		<Typeahead
			options={options}
			valueLabel={selected?.label ?? ""}
			selectedValue={selected?.value}
			onSearch={setQuery}
			onSelect={setSelected}
			onClear={() => setSelected(null)}
			placeholder="Search fruits…"
		/>
	);
}

export const WithClearButton: Story = {
	render: () => <WithClearButtonDemo />,
};

makeLiveEditStory(WithClearButton, {
	availableImports,
	code: `
import React, { useState } from "react";
import { Typeahead } from "@servicenow/nui-react";

const FRUITS = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "date", label: "Date" },
  { value: "elderberry", label: "Elderberry" },
];

export default function Story() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(FRUITS[1]);

  const options = FRUITS.filter((f) =>
    f.label.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <Typeahead
      options={options}
      valueLabel={selected?.label ?? ""}
      selectedValue={selected?.value}
      onSearch={setQuery}
      onSelect={setSelected}
      onClear={() => setSelected(null)}
      placeholder="Search fruits…"
    />
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Loading — an in-flight search (e.g. waiting on a server round-trip).
 * ───────────────────────────────────────────────────────────────────────── */

export const Loading: Story = {
	args: {
		options: [],
		loading: true,
		placeholder: "Search fruits…",
	},
};

makeLiveEditStory(Loading, {
	availableImports,
	code: `
import React from "react";
import { Typeahead } from "@servicenow/nui-react";

export default function Story() {
  return (
    <Typeahead
      options={[]}
      loading
      onSearch={() => {}}
      onSelect={() => {}}
      placeholder="Search fruits…"
    />
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * ErrorState — the last search failed; the panel shows the error message
 * instead of options.
 * ───────────────────────────────────────────────────────────────────────── */

export const ErrorState: Story = {
	name: "Error",
	args: {
		options: [],
		error: "Failed to load results. Try again.",
		placeholder: "Search fruits…",
	},
};

makeLiveEditStory(ErrorState, {
	availableImports,
	code: `
import React from "react";
import { Typeahead } from "@servicenow/nui-react";

export default function Story() {
  return (
    <Typeahead
      options={[]}
      error="Failed to load results. Try again."
      onSearch={() => {}}
      onSelect={() => {}}
      placeholder="Search fruits…"
    />
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Disabled — the field can't be focused or edited.
 * ───────────────────────────────────────────────────────────────────────── */

export const Disabled: Story = {
	args: {
		options: [],
		valueLabel: "Apple",
		disabled: true,
	},
};

makeLiveEditStory(Disabled, {
	availableImports,
	code: `
import React from "react";
import { Typeahead } from "@servicenow/nui-react";

export default function Story() {
  return (
    <Typeahead
      options={[]}
      valueLabel="Apple"
      disabled
      onSearch={() => {}}
      onSelect={() => {}}
    />
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Sizes — the same height scale as Input
 * ───────────────────────────────────────────────────────────────────────── */

const TYPEAHEAD_SIZES = ["xs", "sm", "md", "lg"] as const;

// Typeahead is controlled — the input shows `valueLabel` — so each size
// keeps its own query and selection, the same as DefaultDemo.
function SizedTypeahead({ size }: { size: (typeof TYPEAHEAD_SIZES)[number] }) {
	const [query, setQuery] = React.useState("");
	const [selected, setSelected] = React.useState<{
		value: string;
		label: string;
	} | null>(null);

	const options = FRUITS.filter((f) =>
		f.label.toLowerCase().includes(query.toLowerCase()),
	);

	return (
		<Typeahead
			size={size}
			options={options}
			valueLabel={selected?.label ?? ""}
			selectedValue={selected?.value}
			onSearch={setQuery}
			onSelect={setSelected}
			aria-label={`${size} typeahead`}
			placeholder="Search fruits…"
		/>
	);
}

export const Sizes: Story = {
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
			{TYPEAHEAD_SIZES.map((size) => (
				<SizedTypeahead key={size} size={size} />
			))}
		</div>
	),
};

makeLiveEditStory(Sizes, {
	availableImports,
	code: `
import React, { useState } from "react";
import { Typeahead } from "@servicenow/nui-react";

const FRUITS = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
];

// Typeahead is controlled: the input shows \`valueLabel\`, so each size keeps
// its own query and selection.
function SizedTypeahead({ size }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);

  const options = FRUITS.filter((f) =>
    f.label.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <Typeahead
      size={size}
      options={options}
      valueLabel={selected?.label ?? ""}
      selectedValue={selected?.value}
      onSearch={setQuery}
      onSelect={setSelected}
      aria-label={\`\${size} typeahead\`}
      placeholder="Search fruits…"
    />
  );
}

export default function Story() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {(["xs", "sm", "md", "lg"] as const).map((size) => (
        <SizedTypeahead key={size} size={size} />
      ))}
    </div>
  );
}
`.trim(),
});
