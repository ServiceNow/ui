import type { Meta, StoryObj } from "@storybook/react";
import type { CSSProperties } from "react";
import { expect } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./Tabs";

const meta = {
	title: "Components/Base/Tabs",
	parameters: { layout: "padded" },
} satisfies Meta<typeof Tabs>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

/* ─────────────────────────────────────────────────────────────────────────
 * Default — a handful of tabs, each with its own content panel
 * ───────────────────────────────────────────────────────────────────────── */

export const Default: Story = {
	render: () => (
		<Tabs defaultValue="account">
			<TabsList>
				<TabsTrigger value="account">Account</TabsTrigger>
				<TabsTrigger value="password">Password</TabsTrigger>
				<TabsTrigger value="team">Team</TabsTrigger>
			</TabsList>
			<TabsContent value="account">
				Make changes to your account here.
			</TabsContent>
			<TabsContent value="password">Update your password here.</TabsContent>
			<TabsContent value="team">Manage your team members here.</TabsContent>
		</Tabs>
	),
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@servicenow/ui-react";

export default function Story() {
  return (
    <Tabs defaultValue="account">
      <TabsList>
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
        <TabsTrigger value="team">Team</TabsTrigger>
      </TabsList>
      <TabsContent value="account">
        Make changes to your account here.
      </TabsContent>
      <TabsContent value="password">Update your password here.</TabsContent>
      <TabsContent value="team">Manage your team members here.</TabsContent>
    </Tabs>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * WithDisabledTab — one tab is disabled and cannot be selected
 * ───────────────────────────────────────────────────────────────────────── */

export const WithDisabledTab: Story = {
	render: () => (
		<Tabs defaultValue="overview">
			<TabsList>
				<TabsTrigger value="overview">Overview</TabsTrigger>
				<TabsTrigger value="analytics">Analytics</TabsTrigger>
				<TabsTrigger value="reports" disabled>
					Reports (coming soon)
				</TabsTrigger>
			</TabsList>
			<TabsContent value="overview">A summary of recent activity.</TabsContent>
			<TabsContent value="analytics">Charts and usage metrics.</TabsContent>
			<TabsContent value="reports">Scheduled reports.</TabsContent>
		</Tabs>
	),
};

makeLiveEditStory(WithDisabledTab, {
	availableImports,
	code: `
import React from "react";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@servicenow/ui-react";

export default function Story() {
  return (
    <Tabs defaultValue="overview">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
        <TabsTrigger value="reports" disabled>
          Reports (coming soon)
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview">A summary of recent activity.</TabsContent>
      <TabsContent value="analytics">Charts and usage metrics.</TabsContent>
      <TabsContent value="reports">Scheduled reports.</TabsContent>
    </Tabs>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Sizes — the `size` on TabsList sets every tab's height and padding
 * ───────────────────────────────────────────────────────────────────────── */

const TAB_SIZES = ["xs", "sm", "md", "lg"] as const;

export const Sizes: Story = {
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
			{TAB_SIZES.map((size) => (
				<Tabs key={size} defaultValue="account">
					<TabsList size={size} aria-label={`${size} tabs`}>
						<TabsTrigger value="account">Account</TabsTrigger>
						<TabsTrigger value="password">Password</TabsTrigger>
						<TabsTrigger value="team">Team</TabsTrigger>
					</TabsList>
				</Tabs>
			))}
		</div>
	),
};

makeLiveEditStory(Sizes, {
	availableImports,
	code: `
import React from "react";
import { Tabs, TabsList, TabsTrigger } from "@servicenow/ui-react";

export default function Story() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {(["xs", "sm", "md", "lg"] as const).map((size) => (
        <Tabs key={size} defaultValue="account">
          <TabsList size={size} aria-label={\`\${size} tabs\`}>
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="password">Password</TabsTrigger>
            <TabsTrigger value="team">Team</TabsTrigger>
          </TabsList>
        </Tabs>
      ))}
    </div>
  );
}
`.trim(),
});

const manyTabs = Array.from({ length: 9 }, (_, i) => `t${i + 1}`);

export const ManyTabsScroll: Story = {
	name: "Many tabs scroll (interaction)",
	tags: ["!dev", "interaction"],
	render: () => (
		<div style={{ width: 320 }}>
			<Tabs defaultValue="t1">
				<TabsList>
					{manyTabs.map((value, i) => (
						<TabsTrigger key={value} value={value}>
							{`Tab number ${i + 1}`}
						</TabsTrigger>
					))}
				</TabsList>
				<TabsContent value="t1">Panel 1</TabsContent>
			</Tabs>
		</div>
	),
	play: async ({ canvasElement }) => {
		const list = canvasElement.querySelector<HTMLElement>(".ds-tabs-list");
		await expect(list).not.toBeNull();
		const triggers =
			canvasElement.querySelectorAll<HTMLElement>(".ds-tabs-trigger");
		await expect(triggers.length).toBe(manyTabs.length);

		const label = document.createRange();
		label.selectNodeContents(triggers[0] as HTMLElement);
		await expect(label.getClientRects().length).toBe(1);

		const lastTab = triggers[triggers.length - 1] as HTMLElement;
		(list as HTMLElement).scrollLeft = (list as HTMLElement).scrollWidth;
		const listRect = (list as HTMLElement).getBoundingClientRect();
		await expect(lastTab.getBoundingClientRect().right).toBeLessThanOrEqual(
			listRect.right + 1,
		);
	},
};

export const VerticalTabsWrap: Story = {
	name: "Vertical tabs wrap long labels (interaction)",
	tags: ["!dev", "interaction"],
	render: () => (
		<div data-testid="box" style={{ width: 240 }}>
			<Tabs defaultValue="a" orientation="vertical">
				<TabsList>
					<TabsTrigger value="a">Related incidents and problems</TabsTrigger>
					<TabsTrigger value="b">Notes</TabsTrigger>
				</TabsList>
				<TabsContent value="a">Panel content</TabsContent>
			</Tabs>
		</div>
	),
	play: async ({ canvasElement }) => {
		const box = canvasElement.querySelector('[data-testid="box"]');
		const panel = canvasElement.querySelector(".ds-tabs-content");
		await expect(box).not.toBeNull();
		await expect(panel).not.toBeNull();
		await expect(
			(panel as HTMLElement).getBoundingClientRect().right,
		).toBeLessThanOrEqual(
			(box as HTMLElement).getBoundingClientRect().right + 1,
		);
	},
};

function manyTabsIn(style: CSSProperties, count = manyTabs.length) {
	return (
		<div data-testid="box" style={style}>
			<Tabs defaultValue="t1">
				<TabsList>
					{manyTabs.slice(0, count).map((value, i) => (
						<TabsTrigger key={value} value={value}>
							{`Tab number ${i + 1}`}
						</TabsTrigger>
					))}
				</TabsList>
				<TabsContent value="t1">Panel 1</TabsContent>
			</Tabs>
		</div>
	);
}

function boxAndList(canvasElement: HTMLElement) {
	const box = canvasElement.querySelector<HTMLElement>('[data-testid="box"]');
	const list = canvasElement.querySelector<HTMLElement>(".ds-tabs-list");
	if (!box || !list) throw new Error("box or tab list not rendered");
	return { box, list };
}

async function expectScrollsInsideBox(canvasElement: HTMLElement) {
	const { box, list } = boxAndList(canvasElement);
	await expect(list.getBoundingClientRect().right).toBeLessThanOrEqual(
		box.getBoundingClientRect().right + 1,
	);
	await expect(list.scrollWidth).toBeGreaterThan(list.clientWidth);
}

export const ManyTabsScrollInGrid: Story = {
	name: "Many tabs scroll inside a grid column (interaction)",
	tags: ["!dev", "interaction"],
	render: () =>
		manyTabsIn({ width: 320, display: "grid", gridTemplateColumns: "1fr" }),
	play: ({ canvasElement }) => expectScrollsInsideBox(canvasElement),
};

export const ManyTabsScrollInFlexRow: Story = {
	name: "Many tabs scroll inside a flex row (interaction)",
	tags: ["!dev", "interaction"],
	render: () => manyTabsIn({ width: 320, display: "flex" }),
	play: ({ canvasElement }) => expectScrollsInsideBox(canvasElement),
};

export const FewTabsKeepWidthInFlexRow: Story = {
	name: "Few tabs keep their width in a flex row (interaction)",
	tags: ["!dev", "interaction"],
	render: () => manyTabsIn({ width: 600, display: "flex" }, 3),
	play: async ({ canvasElement }) => {
		const { list } = boxAndList(canvasElement);
		await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
	},
};
