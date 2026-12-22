import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { hasStoredConnection } from "../stories/connect";
import {
	listColumns,
	listRecords,
	typedListColumns,
	typedListRecords,
} from "../stories/fixtures";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { NowList } from "./NowList";

const meta = {
	title: "Components/Platform/NowList",
	component: NowList,
	parameters: { layout: "padded" },
	argTypes: {
		onRowClick: { action: "rowClicked" },
	},
	// `fn()` makes onRowClick a spy so play functions can assert on it.
	// Storybook resets it before each story.
	args: { onRowClick: fn() },
} satisfies Meta<typeof NowList>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

const inlineRecords = `
const records = [
  { sysId: "a1", fields: {
    number:            { value: "INC0010001", displayValue: "INC0010001" },
    short_description: { value: "Email is down", displayValue: "Email is down" },
    priority:          { value: "1", displayValue: "1 - Critical" },
    state:             { value: "2", displayValue: "In Progress" },
    assigned_to:       { value: "62826bf0", displayValue: "John Doe" },
  }},
  { sysId: "a2", fields: {
    number:            { value: "INC0010002", displayValue: "INC0010002" },
    short_description: { value: "VPN drops every few minutes", displayValue: "VPN drops every few minutes" },
    priority:          { value: "2", displayValue: "2 - High" },
    state:             { value: "1", displayValue: "New" },
    assigned_to:       { value: "beth", displayValue: "Beth Anglin" },
  }},
  { sysId: "a3", fields: {
    number:            { value: "INC0010003", displayValue: "INC0010003" },
    short_description: { value: "Printer on 3rd floor jammed", displayValue: "Printer on 3rd floor jammed" },
    priority:          { value: "4", displayValue: "4 - Low" },
    state:             { value: "6", displayValue: "Resolved" },
    assigned_to:       { value: "fred", displayValue: "Fred Luddy" },
  }},
  { sysId: "a4", fields: {
    number:            { value: "INC0010004", displayValue: "INC0010004" },
    short_description: { value: "Laptop won't boot after update", displayValue: "Laptop won't boot after update" },
    priority:          { value: "2", displayValue: "2 - High" },
    state:             { value: "2", displayValue: "In Progress" },
    assigned_to:       { value: "62826bf0", displayValue: "John Doe" },
  }},
  { sysId: "a5", fields: {
    number:            { value: "INC0010005", displayValue: "INC0010005" },
    short_description: { value: "Request for new monitor", displayValue: "Request for new monitor" },
    priority:          { value: "4", displayValue: "4 - Low" },
    state:             { value: "1", displayValue: "New" },
    assigned_to:       { value: "beth", displayValue: "Beth Anglin" },
  }},
];
`.trim();

const inlineColumns = `
const columns = [
  { field: "number",            label: "Number",           width: 120 },
  { field: "short_description", label: "Short description" },
  { field: "priority",          label: "Priority",         width: 120 },
  { field: "state",             label: "State",            width: 140 },
  { field: "assigned_to",       label: "Assigned to",      width: 160 },
];
`.trim();

// Table mode fetches live rows through the Storybook dev-server proxy (see
// .storybook/instance-proxy.ts) — only reachable under `storybook dev`. In
// the deployed static build `__INSTANCE_AVAILABLE__` is false, but a viewer who
// connected a real instance via the `Connect` banner still gets the live
// sample — see `hasStoredConnection` and its use in NowForm.stories.tsx.
declare const __INSTANCE_AVAILABLE__: boolean;

const useLive = __INSTANCE_AVAILABLE__ || hasStoredConnection();

/* ─────────────────────────────────────────────────────────────────────────
 * Default — explicit records + columns
 * ───────────────────────────────────────────────────────────────────────── */

export const Default: Story = {
	args: {
		records: listRecords,
		columns: listColumns,
		caption: "Incidents",
	},
	render: (args) =>
		useLive ? (
			<NowList table="incident" caption="Live incidents" defaultLimit={10} />
		) : (
			<NowList {...args} />
		),
};

// One mode is live code, ready to fiddle with; the other is a complete,
// self-contained alternative tucked in a block comment below it — each
// carries its own imports, so either can be lifted out wholesale.
const liveSnippet = `
// Table mode — fetches live rows via \`storybook dev\`'s /api proxy.

import React from "react";
import { NowList } from "@servicenow/ui-react";

export default function Story() {
  return (
    <NowList table="incident" caption="Live incidents" defaultLimit={10} />
  );
}
`.trim();

const dataSnippet = `
// Data mode (BYO) — supply records + columns directly, no live instance required.

import React from "react";
import { NowList } from "@servicenow/ui-react";

${inlineRecords}

${inlineColumns}

export default function Story() {
  return (
    <NowList
      records={records}
      columns={columns}
      caption="Incidents"
    />
  );
}
`.trim();

makeLiveEditStory(Default, {
	availableImports,
	code: `
${useLive ? liveSnippet : dataSnippet}


/**
${useLive ? dataSnippet : liveSnippet}
*/
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * FiltersByColumnType — one column per operator menu, filtered client-side
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * Each column's `internalType` picks its filter operators (see
 * `getListFilterOperatorsForType`). There is one column per distinct menu.
 * Boolean gets a true / false picker, and a date column the browser's date picker.
 */
export const FiltersByColumnType: Story = {
	name: "Filters by column type",
	args: {
		records: typedListRecords,
		columns: typedListColumns,
		caption: "Filters by column type",
	},
};

/* ─────────────────────────────────────────────────────────────────────────
 * AutoColumns — columns inferred from the first row's fields
 * ───────────────────────────────────────────────────────────────────────── */

export const AutoColumns: Story = {
	args: {
		records: listRecords,
		caption: "Auto-detected columns",
	},
};

makeLiveEditStory(AutoColumns, {
	availableImports,
	code: `
import React from "react";
import { NowList } from "@servicenow/ui-react";

${inlineRecords}

// No columns prop — headers are inferred from the first record's fields.
export default function Story() {
  return (
    <NowList
      records={records}
      caption="Auto-detected columns"
    />
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Grouped — client-side grouping via defaultGroupBy
 * ───────────────────────────────────────────────────────────────────────── */

export const Grouped: Story = {
	args: {
		records: listRecords,
		columns: listColumns,
		defaultGroupBy: "priority",
		caption: "Grouped by Priority",
	},
};

makeLiveEditStory(Grouped, {
	availableImports,
	code: `
import React from "react";
import { NowList } from "@servicenow/ui-react";

${inlineRecords}

${inlineColumns}

export default function Story() {
  return (
    <NowList
      records={records}
      columns={columns}
      defaultGroupBy="priority"
      caption="Grouped by Priority"
    />
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Empty — zero rows
 * ───────────────────────────────────────────────────────────────────────── */

export const Empty: Story = {
	args: {
		records: [],
		columns: listColumns,
		caption: "Empty list",
		emptyMessage: "No incidents found.",
	},
};

makeLiveEditStory(Empty, {
	availableImports,
	code: `
import React from "react";
import { NowList } from "@servicenow/ui-react";

${inlineColumns}

export default function Story() {
  return (
    <NowList
      records={[]}
      columns={columns}
      caption="Empty list"
      emptyMessage="No incidents found."
    />
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * TotalCount — a header that shows the list's record count
 * ───────────────────────────────────────────────────────────────────────── */

function TotalCountHeader() {
	const [total, setTotal] = useState<number | null>(null);
	return (
		<>
			<h2 style={{ fontSize: "var(--ds-font-size-lg)" }}>
				{total === null ? "Loading records" : `${total} records`}
			</h2>
			<NowList
				table="incident"
				caption="Incidents"
				defaultLimit={10}
				onTotalChange={setTotal}
			/>
		</>
	);
}

/**
 * `onTotalChange` reports the matching record count in table mode. The
 * header follows the filters the user applies in the list.
 */
export const TotalCount: Story = {
	name: "Total count in a header",
	args: {
		records: listRecords,
		columns: listColumns,
		caption: "Incidents",
	},
	render: (args) =>
		useLive ? (
			<TotalCountHeader />
		) : (
			<>
				<p>Connect an instance to see the count in table mode.</p>
				<NowList {...args} />
			</>
		),
};

/* ─────────────────────────────────────────────────────────────────────────
 * Interaction tests — NOT wrapped with makeLiveEditStory.
 *
 * Each story below is a dedicated interaction-test variant. Keeping them
 * separate leaves the live-editor demo stories untouched while giving the
 * Storybook Interactions panel — and @storybook/addon-vitest (run via
 * `pnpm test:interaction`) — real play functions to run.
 * ───────────────────────────────────────────────────────────────────────── */

export const RowAndGroupInteraction: Story = {
	name: "Row click and group expand",
	tags: ["!dev", "interaction"],
	args: {
		records: listRecords,
		columns: listColumns,
		defaultGroupBy: "priority",
		caption: "Incidents",
	},
	play: async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const user = userEvent.setup();

		// ── 1. Expand the "1 - Critical" group. ──────────────────────────────
		// Groups are collapsed by default; the group header is a button.
		const criticalBtn = canvas.getByRole("button", { name: /1 - critical/i });
		await user.click(criticalBtn);
		// INC0010001 is the only Critical record in the fixture.
		await expect(canvas.getByText("INC0010001")).toBeInTheDocument();

		// ── 2. Collapse it by clicking the header again. ─────────────────────
		await user.click(criticalBtn);
		await expect(canvas.queryByText("INC0010001")).not.toBeInTheDocument();

		// ── 3. Expand again, then click the row — onRowClick fires. ──────────
		await user.click(criticalBtn);
		const row = canvas.getByText("INC0010001").closest("tr") as HTMLElement;
		await user.click(row);
		await expect(args.onRowClick).toHaveBeenCalledWith(
			expect.objectContaining({ sysId: "a1" }),
		);
	},
};

/* ── Default — interaction test ────────────────────────────────────────────
 * Flat list (no grouping): verifies all 5 rows render and that clicking a
 * row fires args.onRowClick with the correct record.
 * ───────────────────────────────────────────────────────────────────────── */

export const DefaultInteraction: Story = {
	name: "Default row click",
	tags: ["!dev", "interaction"],
	args: {
		records: listRecords,
		columns: listColumns,
		caption: "Incidents",
	},
	play: async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const user = userEvent.setup();

		// ── 1. All 5 records are present (1 header row + 5 data rows). ────────
		const rows = canvas.getAllByRole("row");
		await expect(rows.length).toBeGreaterThanOrEqual(6);

		// ── 2. Click the first data row — onRowClick fires. ──────────────────
		// INC0010001 is the first record (sysId "a1") in the fixture.
		const firstRow = canvas
			.getByText("INC0010001")
			.closest("tr") as HTMLElement;
		await user.click(firstRow);
		await expect(args.onRowClick).toHaveBeenCalledWith(
			expect.objectContaining({ sysId: "a1" }),
		);
	},
};

/* ── Filter toggle — interaction test ──────────────────────────────────────
 * The styled filter row stays mounted while hidden so it can animate closed.
 * Verifies in a real browser that `inert` takes its controls out of the tab
 * order: tabbing from the toggle reaches a filter control while the row is
 * shown, and skips every one of them while it's hidden.
 * ───────────────────────────────────────────────────────────────────────── */

/** Tabs forward from the focused element until focus leaves `container`
 * (or `max` presses pass), returning every element that received focus. */
async function tabThrough(
	user: ReturnType<typeof userEvent.setup>,
	container: HTMLElement,
	max = 60,
): Promise<Element[]> {
	const visited: Element[] = [];
	for (let i = 0; i < max; i++) {
		await user.tab();
		const active = document.activeElement;
		if (!active || !container.contains(active)) break;
		visited.push(active);
	}
	return visited;
}

export const FilterToggleInteraction: Story = {
	name: "Filter toggle keyboard reachability",
	tags: ["!dev", "interaction"],
	args: {
		records: listRecords,
		columns: listColumns,
		caption: "Incidents",
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const user = userEvent.setup();
		const inFilterRow = (el: Element) =>
			el.closest(".ds-list__filter-row") !== null;

		// ── 1. Shown: tabbing from the toggle reaches the filter controls. ───
		const hideBtn = canvas.getByRole("button", { name: /hide filters/i });
		hideBtn.focus();
		const whileShown = await tabThrough(user, canvasElement);
		await expect(whileShown.some(inFilterRow)).toBe(true);

		// ── 2. Hidden: the row is still mounted, but inert. ──────────────────
		await user.click(hideBtn);
		const row = canvasElement.querySelector(".ds-list__filter-row");
		await expect(row).not.toBeNull();
		await expect(row).toHaveAttribute("inert");

		// ── 3. Hidden: tabbing from the toggle skips every filter control. ───
		const showBtn = canvas.getByRole("button", { name: /show filters/i });
		showBtn.focus();
		const whileHidden = await tabThrough(user, canvasElement);
		await expect(whileHidden.length).toBeGreaterThan(0);
		await expect(whileHidden.filter(inFilterRow)).toEqual([]);
	},
};

/* ── AutoColumns — interaction test ────────────────────────────────────────
 * No explicit columns prop: NowList derives headers from the first record's
 * fields. Verifies rows render and row clicks still fire correctly.
 * ───────────────────────────────────────────────────────────────────────── */

export const AutoColumnsInteraction: Story = {
	name: "Auto-detected columns (interaction)",
	tags: ["!dev", "interaction"],
	args: {
		records: listRecords,
		caption: "Auto-detected columns",
	},
	play: async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const user = userEvent.setup();

		// ── 1. Records render even without explicit columns. ─────────────────
		const rows = canvas.getAllByRole("row");
		await expect(rows.length).toBeGreaterThanOrEqual(2);
		await expect(canvas.getByText("INC0010001")).toBeInTheDocument();

		// ── 2. Click the first data row — onRowClick still fires. ────────────
		const firstRow = canvas
			.getByText("INC0010001")
			.closest("tr") as HTMLElement;
		await user.click(firstRow);
		await expect(args.onRowClick).toHaveBeenCalledWith(
			expect.objectContaining({ sysId: "a1" }),
		);
	},
};

/* ── Grouped — interaction test ─────────────────────────────────────────────
 * Group headers render for each priority bucket. Expands "2 - High" (2
 * records), verifies both appear, then collapses and confirms they hide.
 * ───────────────────────────────────────────────────────────────────────── */

export const GroupedInteraction: Story = {
	name: "Grouped expand and collapse",
	tags: ["!dev", "interaction"],
	args: {
		records: listRecords,
		columns: listColumns,
		defaultGroupBy: "priority",
		caption: "Grouped by Priority",
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const user = userEvent.setup();

		// ── 1. All three priority-group header buttons are rendered. ─────────
		await expect(
			canvas.getByRole("button", { name: /1 - critical/i }),
		).toBeInTheDocument();
		const highBtn = canvas.getByRole("button", { name: /2 - high/i });
		await expect(highBtn).toBeInTheDocument();
		await expect(
			canvas.getByRole("button", { name: /4 - low/i }),
		).toBeInTheDocument();

		// ── 2. Expand "2 - High" — both High records become visible. ─────────
		await user.click(highBtn);
		await expect(canvas.getByText("INC0010002")).toBeInTheDocument();
		await expect(canvas.getByText("INC0010004")).toBeInTheDocument();

		// ── 3. Collapse — rows disappear from the DOM. ────────────────────────
		await user.click(highBtn);
		await expect(canvas.queryByText("INC0010002")).not.toBeInTheDocument();
		await expect(canvas.queryByText("INC0010004")).not.toBeInTheDocument();
	},
};

/* ── Empty — interaction test ───────────────────────────────────────────────
 * Zero records: the empty-state message renders; no data rows are present.
 * ───────────────────────────────────────────────────────────────────────── */

export const EmptyInteraction: Story = {
	name: "Empty list message",
	tags: ["!dev", "interaction"],
	args: {
		records: [],
		columns: listColumns,
		caption: "Empty list",
		emptyMessage: "No incidents found.",
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		// ── 1. The custom empty-state message is visible. ─────────────────────
		await expect(canvas.getByText("No incidents found.")).toBeInTheDocument();

		// ── 2. No data record text leaks in. ─────────────────────────────────
		await expect(canvas.queryByText("INC0010001")).not.toBeInTheDocument();
	},
};
