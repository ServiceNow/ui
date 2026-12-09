import type { CaptureResult } from "posthog-js";
import { describe, expect, it } from "vitest";
import { toDevEvent } from "./dev-events";

const capture = (event: string, properties: Record<string, unknown>) =>
	({ uuid: "1", event, properties }) as CaptureResult;

describe("toDevEvent", () => {
	it("keeps our properties and the useful PostHog ones", () => {
		const entry = toDevEvent(
			capture("$pageview", {
				$pathname: "/docs/react/",
				$prev_pageview_duration: 8.2,
				$browser: "Chrome",
				token: "phc_x",
				distinct_id: "abc",
				prev_pageview_engaged_seconds: 8,
			}),
			5,
		);
		expect(entry).toEqual({
			id: "1",
			time: 5,
			event: "$pageview",
			path: "/docs/react/",
			properties: {
				$prev_pageview_duration: 8.2,
				prev_pageview_engaged_seconds: 8,
			},
		});
	});

	it("skips events from the dev page", () => {
		expect(
			toDevEvent(capture("$autocapture", { $pathname: "/dev/analytics/" }), 0),
		).toBeNull();
	});
});
