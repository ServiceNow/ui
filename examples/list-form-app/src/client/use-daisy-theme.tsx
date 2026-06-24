/**
 * DaisyUI theme manager.
 *
 * Owns all CSS injection (proto, daisy, daisy-mapped, karuna, token bridge)
 * for the DaisyUI route tree.
 *
 * Usage:
 *   import { DaisyThemeProvider } from "./use-daisy-theme";
 *
 *   // Wrap your tree:
 *   <DaisyThemeProvider> … </DaisyThemeProvider>
 */

import { useEffect } from "react";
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

	return <>{children}</>;
}
