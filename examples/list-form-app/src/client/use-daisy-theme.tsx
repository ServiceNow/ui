/**
 * DaisyUI theme manager.
 *
 * Owns all CSS injection (proto, daisy, daisy-mapped, karuna, token bridge)
 * and exposes a toggle to switch DaisyUI styling on/off at runtime.
 *
 * Usage:
 *   import { DaisyThemeProvider, useDaisyToggle } from "./use-daisy-theme";
 *
 *   // Wrap your tree:
 *   <DaisyThemeProvider> … </DaisyThemeProvider>
 *
 *   // In any child component:
 *   const { enabled, toggle } = useDaisyToggle();
 */

import { createContext, useContext, useEffect, useMemo, useState } from "react";
// @ts-expect-error
import daisyCssText from "./styles/daisy.css?inline";
// @ts-expect-error
import daisyMappedText from "./styles/daisy-mapped.css?inline";
// @ts-expect-error — resolved by rollup-css-inline plugin
import karunaCssText from "./styles/karuna.css?inline";
// @ts-expect-error
import protoCssText from "./styles/proto.css?inline";
// @ts-expect-error
import bridgeCssText from "./styles/unstyled-daisy.css?inline";

interface DaisyToggleCtx {
	enabled: boolean;
	toggle: () => void;
}

const DaisyToggleContext = createContext<DaisyToggleCtx>({
	enabled: true,
	toggle: () => {},
});

export function useDaisyToggle() {
	return useContext(DaisyToggleContext);
}

function injectStyle(attr: string, css: string): HTMLStyleElement {
	const el = document.createElement("style");
	el.setAttribute(`data-${attr}`, "");
	el.textContent = css;
	document.head.appendChild(el);
	return el;
}

export function DaisyThemeProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const [enabled, setEnabled] = useState(true);

	// Inject all style tags once on mount, clean up on unmount
	useEffect(() => {
		document.documentElement.setAttribute("data-theme", "light");

		const karuna = injectStyle("karuna", karunaCssText);
		const bridge = injectStyle("bridge", bridgeCssText);
		const proto = injectStyle("proto", protoCssText);
		const daisy = injectStyle("daisy", daisyCssText);
		const mapped = injectStyle("daisy-mapped", daisyMappedText);

		return () => {
			document.documentElement.removeAttribute("data-theme");
			karuna.remove();
			bridge.remove();
			proto.remove();
			daisy.remove();
			mapped.remove();
		};
	}, []);

	// Toggle all injected styles on/off
	useEffect(() => {
		for (const attr of ["karuna", "bridge", "proto", "daisy", "daisy-mapped"]) {
			const el = document.querySelector(
				`style[data-${attr}]`,
			) as HTMLStyleElement | null;
			if (el) el.disabled = !enabled;
		}
		if (!enabled) {
			document.documentElement.removeAttribute("data-theme");
		} else {
			document.documentElement.setAttribute("data-theme", "light");
		}
	}, [enabled]);

	const ctx = useMemo(
		() => ({ enabled, toggle: () => setEnabled((v) => !v) }),
		[enabled],
	);

	return (
		<DaisyToggleContext.Provider value={ctx}>
			{children}
		</DaisyToggleContext.Provider>
	);
}
