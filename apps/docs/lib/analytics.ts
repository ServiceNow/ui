import posthog from "posthog-js";
import type { Destination } from "./outbound";
import type { TemplateKind } from "./playground/template-info";

type Events = {
	agent_prompt_copied: undefined;
	install_command_copied: undefined;
	markdown_copied: undefined;
	code_copied: { title?: string };
	preview_tab_switched: { tab: string; example?: string; template?: string };
	playground_opened: { example?: string; template?: string };
	version_switched: { framework: string; from: string; to: string };
	outbound_link_clicked: { url: string; destination: Destination };
	search_result_opened: { url: string; position: number; result_count: number };
	search_closed_without_result: { result_count: number };
	template_opened: {
		template?: string;
		kind: TemplateKind;
		source: "menu" | "link" | "default";
	};
	template_created: {
		from: "blank" | "clone";
		template?: string;
		kind?: TemplateKind;
	};
	playground_error: {
		template?: string;
		kind: TemplateKind;
		stage: "build" | "render";
		message?: string;
	};
};

/** Does nothing until PostHog is set up, as in local dev and PR previews. */
export function track<E extends keyof Events>(
	event: E,
	...[properties]: Events[E] extends undefined ? [] : [Events[E]]
) {
	if (!posthog.__loaded) return;
	posthog.capture(event, properties);
}
