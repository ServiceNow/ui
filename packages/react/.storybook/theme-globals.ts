import { DocsContext } from "@storybook/addon-docs/blocks";
import { useContext, useLayoutEffect } from "react";
import { GLOBALS_UPDATED } from "storybook/internal/core-events";
import type { Globals } from "storybook/internal/types";

/**
 * Mirror the Theme/Density toolbar globals onto `<html>` (see the token sets
 * in tokens.css). Set on the root element so portalled overlays pick them up
 * too. Shared by the story decorator and the docs pages, since docs pages
 * don't run story decorators for the page itself.
 */
export function applyThemeGlobals(globals: Globals | undefined): void {
	const root = document.documentElement;
	root.setAttribute("data-theme", globals?.theme ?? "light");
	if (globals?.density && globals.density !== "normal") {
		root.setAttribute("data-density", globals.density);
	} else {
		root.removeAttribute("data-density");
	}
}

/**
 * For a docs page component. Story decorators only run for the stories
 * embedded in a docs page, not the page itself — so without this, a docs page opened
 * directly gets no `data-theme`, and one reached from a story keeps that
 * story's (stale) theme. Applies the toolbar globals on mount and whenever
 * they change.
 */
export function useThemeGlobals(): void {
	const docsContext = useContext(DocsContext);
	useLayoutEffect(() => {
		// `store` isn't on the public DocsContextProps type, but the runtime
		// DocsContext carries it; read the current globals from it if present.
		const { store } = docsContext as unknown as {
			store?: { userGlobals?: { get(): Globals } };
		};
		applyThemeGlobals(store?.userGlobals?.get());
		const onUpdate = ({ globals }: { globals: Globals }) =>
			applyThemeGlobals(globals);
		docsContext.channel.on(GLOBALS_UPDATED, onUpdate);
		return () => docsContext.channel.off(GLOBALS_UPDATED, onUpdate);
	}, [docsContext]);
}
