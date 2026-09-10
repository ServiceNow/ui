/**
 * Full-blown examples — compose several components together (not just one
 * in isolation, like the per-component story files).
 *
 * Each demo's real UI lives in its own standalone .tsx file (e.g.
 * DashboardExample.tsx) rather than inline here, and that same file is —
 * verbatim, via Vite's `?raw` import — the source shown in the live code
 * editor. One type-checked, linted file, instead of a real `render` and a
 * hand-copied code string drifting apart.
 *
 * The live editor still runs that source through its own sandbox (see
 * `evalModule.js` in storybook-addon-code-editor): `import { X } from "mod"`
 * resolves against whatever object this file passes as
 * `availableImports["mod"]`, not real module resolution. The demo file
 * imports components from "../index" (relative — real usage must reach live
 * `src`, not the published package's built `dist`), but the displayed code
 * rewrites that to the public "@servicenow/react-components" specifier
 * purely so readers see code they could actually paste into their own app;
 * `availableImports` is keyed to match that rewritten specifier. See
 * live-edit-imports.ts for the shared `baseAvailableImports()` every demo
 * (here and in the per-component story files) builds on.
 */
import type { Meta, StoryObj } from "@storybook/react";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import DashboardExample from "./DashboardExample";
import dashboardExampleSource from "./DashboardExample.tsx?raw";
import { listColumns, listRecords, sysUserFixture } from "./fixtures";
import { baseAvailableImports } from "./live-edit-imports";

const meta = {
	title: "Examples/Dashboard",
	tags: ["!autodocs"],
	parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj;

/* ─────────────────────────────────────────────────────────────────────────
 * Dashboard — see DashboardExample.tsx for the actual UI.
 * ───────────────────────────────────────────────────────────────────────── */

export const Dashboard: Story = {
	name: "Dashboard",
	render: () => <DashboardExample />,
};

makeLiveEditStory(Dashboard, {
	availableImports: {
		...baseAvailableImports(),
		"./fixtures": { listColumns, listRecords, sysUserFixture },
	},
	code: dashboardExampleSource.replace(
		'from "../index"',
		'from "@servicenow/react-components"',
	),
});
