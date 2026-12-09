"use client";

import type { ListRecord, NowListColumn } from "@servicenow/ui-react";
import { Button } from "@servicenow/ui-react/Button";
import { Checkbox } from "@servicenow/ui-react/Checkbox";
import { Heading } from "@servicenow/ui-react/Heading";
import { NowList } from "@servicenow/ui-react/NowList";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
	clearDevEvents,
	type DevEvent,
	devEventsSnapshot,
	subscribeDevEvents,
} from "@/lib/dev-events";

const PAGE_EVENTS = new Set(["$pageview", "$pageleave"]);

const columns: NowListColumn[] = [
	{ field: "time", label: "Time", width: 100 },
	{ field: "event", label: "Event", width: 220 },
	{ field: "path", label: "Page", width: 260 },
	{
		field: "properties",
		label: "Properties",
		render: (record) => (
			<pre className="text-xs whitespace-pre-wrap break-all">
				{record.fields.properties.displayValue}
			</pre>
		),
	},
];

const field = (value: string) => ({ value, displayValue: value });

const toRecord = (e: DevEvent): ListRecord => ({
	sysId: e.id,
	fields: {
		time: field(
			new Date(e.time).toLocaleTimeString(undefined, { hour12: false }),
		),
		event: field(e.event),
		path: field(e.path),
		properties: field(
			Object.entries(e.properties)
				.map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
				.join("\n"),
		),
	},
});

export default function DevAnalyticsPage() {
	const raw = useSyncExternalStore(
		subscribeDevEvents,
		devEventsSnapshot,
		() => "[]",
	);
	const events = useMemo(() => JSON.parse(raw) as DevEvent[], [raw]);
	const [hideAuto, setHideAuto] = useState(true);

	const records = events
		.filter(
			(e) =>
				!(hideAuto && e.event.startsWith("$") && !PAGE_EVENTS.has(e.event)),
		)
		.map(toRecord);

	return (
		<main className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-6">
			<header className="flex flex-col gap-1">
				<Heading level={1}>Analytics events</Heading>
				<p className="text-sm text-fd-muted-foreground">
					Recorded in this browser by the dev server, newest first. Keep this
					tab open beside the site; it updates as you click.
				</p>
			</header>
			<div className="flex flex-wrap items-center gap-4">
				<Checkbox
					label="Hide PostHog's automatic events"
					checked={hideAuto}
					onCheckedChange={(checked) => setHideAuto(checked === true)}
				/>
				<Button variant="secondary" onClick={clearDevEvents}>
					Clear
				</Button>
			</div>
			<NowList
				records={records}
				columns={columns}
				caption="Events"
				emptyMessage="No events yet. Click around the site in another tab."
			/>
		</main>
	);
}
