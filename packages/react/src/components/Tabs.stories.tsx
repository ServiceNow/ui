import type { Meta, StoryObj } from "@storybook/react";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./Tabs";

const meta = {
	title: "Components/Primitives/Tabs",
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
} from "@servicenow/react-components";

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
} from "@servicenow/react-components";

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
