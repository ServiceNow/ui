/**
 * Fixture-backed stand-ins for the examples that only run against a live
 * ServiceNow instance.
 *
 * `NowForm.example.tsx` and `NowList.example.tsx` are written in table mode:
 * the component fetches its own schema, layout, and rows from `/api/now/...`,
 * which resolves only under `storybook dev` (see instance-proxy.ts) or once
 * someone connects via the "Connect to a live instance" banner
 * (src/stories/connect.tsx). Without either, that fetch fails, and a docs
 * page that mounts the example renders its error state where the component
 * should be.
 *
 * The stories already solve this — see `useLiveProxy` in NowForm.stories.tsx
 * — by falling back to the schema/data-mode fixtures in
 * src/stories/fixtures.ts. These are the same fallback for the docs pages,
 * wired up in doc-examples.tsx.
 *
 * Only the preview swaps. The snippet below it on the page is still the real
 * table-mode example (it comes from the generated markdown, which is built from
 * the example file itself), so each stand-in says which one you're looking at.
 */
import { useState } from "react";
import { NowForm } from "../src/components/NowForm";
import { NowList } from "../src/components/NowList";
import {
	listColumns,
	listRecords,
	sysUserFixture,
} from "../src/stories/fixtures";

/** Marks a preview as the stand-in rather than the example above its snippet. */
function FixtureNotice({ mode }: { mode: string }) {
	return (
		<p
			style={{
				margin: "0 0 12px",
				fontSize: 13,
				color: "var(--ds-text-secondary, #666)",
			}}
		>
			No ServiceNow instance is reachable from this build, so the preview runs
			in <strong>{mode}</strong> on the sample data from{" "}
			<code>src/stories/fixtures.ts</code>. The source below is the table-mode
			example it stands in for; run <code>pnpm storybook</code> against an
			instance to see that one live.
		</p>
	);
}

export function NowFormFixtureExample() {
	const [data, setData] = useState<Record<string, unknown>>(
		sysUserFixture.data,
	);
	return (
		<>
			<FixtureNotice mode="schema mode" />
			<NowForm
				schema={sysUserFixture.schema}
				ui={sysUserFixture.ui}
				data={data}
				onChange={setData}
				actions={{ submit: { label: "Update" } }}
			/>
		</>
	);
}

export function NowListFixtureExample() {
	return (
		<>
			<FixtureNotice mode="data mode" />
			<NowList
				records={listRecords}
				columns={listColumns}
				caption="Open incidents"
			/>
		</>
	);
}
