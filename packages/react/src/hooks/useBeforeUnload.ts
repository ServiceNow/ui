/**
 * Warns the user with the browser's native confirmation before they close the
 * tab, reload, or navigate to a different origin while `active` is true (e.g.
 * a dirty form). `<NowForm>` wires this internally off its own dirty
 * state; exposed for BYO forms that want the same guard.
 *
 *     useBeforeUnload(isDirty)
 *
 * Only guards the browser-level unload — it has no effect on in-app
 * (client-side router) navigation. For that, gate the navigation yourself
 * using `isDirty`/`dirtyFields` (from {@link useDirtyCheck} or
 * `useFormActions()`), e.g. with react-router's `useBlocker`.
 *
 * Browsers show their own copy for this prompt and ignore any custom
 * message text — setting `returnValue` (and calling `preventDefault()`) is
 * what triggers it, regardless of the value assigned.
 */

import { useEffect } from "react";

export function useBeforeUnload(active: boolean): void {
	useEffect(() => {
		if (!active || typeof window === "undefined") return;
		const handler = (e: BeforeUnloadEvent) => {
			e.preventDefault();
			e.returnValue = "";
		};
		window.addEventListener("beforeunload", handler);
		return () => window.removeEventListener("beforeunload", handler);
	}, [active]);
}
