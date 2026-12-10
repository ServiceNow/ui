import posthog from "posthog-js";
import { track } from "@/lib/analytics";
import { basePath } from "@/lib/base-path";
import { DEV_PAGE, recordDevEvent } from "@/lib/dev-events";
import { engagementCounter } from "@/lib/engagement";
import { outboundLink } from "@/lib/outbound";

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;
const dev = process.env.NODE_ENV === "development";
const configured = Boolean(token && host);

// Without a token, the dev server records events for DEV_PAGE and sends nothing.
if (configured || dev) {
	const engagement = engagementCounter(
		() => performance.now(),
		() => document.visibilityState === "visible",
	);
	for (const type of [
		"scroll",
		"pointermove",
		"pointerdown",
		"keydown",
		"visibilitychange",
	])
		document.addEventListener(type, engagement.activity, {
			capture: true,
			passive: true,
		});

	posthog.init(token || "phc_dev", {
		api_host: host || window.location.origin,
		defaults: "2026-08-30",
		persistence: "memory",
		disable_session_recording: true,
		...(!configured && {
			advanced_disable_flags: true,
			disable_external_dependency_loading: true,
		}),
		before_send: [
			// Events that close out a page (`$prev_pageview_*`) also get its engaged time.
			(event) => {
				if (event.properties.$prev_pageview_pathname)
					event.properties.prev_pageview_engaged_seconds = engagement.take();
				return event;
			},
			...(dev ? [recordDevEvent] : []),
			...(configured ? [] : [() => null]),
		],
	});
	document.addEventListener("click", trackOutboundLink, true);
	document.addEventListener("auxclick", trackOutboundLink, true);

	if (dev && !configured)
		console.info(`No PostHog token: events are recorded at ${DEV_PAGE}.`);
}

function trackOutboundLink(event: MouseEvent) {
	// Of the other buttons, only middle-click opens the link; right-click opens a menu.
	if (event.type === "auxclick" && event.button !== 1) return;
	const link = (event.target as Element | null)?.closest?.("a[href]");
	if (!(link instanceof HTMLAnchorElement)) return;
	const outbound = outboundLink(link.href, window.location.origin + basePath);
	if (outbound) track("outbound_link_clicked", outbound);
}
