import * as UiReact from "@servicenow/ui-react";
import * as Cx from "@servicenow/ui-react/cx";
import * as Icons from "@servicenow/ui-react/icons";
import * as Unstyled from "@servicenow/ui-react/unstyled";
import * as UiSdk from "@servicenow/ui-sdk";
import * as React from "react";
import * as JsxRuntime from "react/jsx-runtime";
import * as ReactDOM from "react-dom";
import { PlaygroundError } from "./runtime";

type Module = Record<string, unknown>;

// Keys probed by runtimes and devtools, not real imports.
const PROBED = new Set(["then", "toJSON", "$$typeof"]);

/** A module that throws on a missing named import instead of yielding
 * `undefined`, which React would report only as "Element type is invalid". */
function strict(specifier: string, module: object): Module {
	return new Proxy(module as Module, {
		get(target, key) {
			if (typeof key === "symbol" || key in target) {
				return Reflect.get(target, key);
			}
			if (key === "__esModule") return true;
			if (PROBED.has(key)) return undefined;
			throw new PlaygroundError(`"${key}" isn't exported by "${specifier}".`);
		},
	});
}

const withDefault = (module: object) => ({
	...module,
	default: (module as Module).default ?? module,
});

const exact: Record<string, Module> = {
	react: withDefault(React),
	"react/jsx-runtime": JsxRuntime,
	"react-dom": withDefault(ReactDOM),
	"@servicenow/ui-sdk": strict("@servicenow/ui-sdk", UiSdk),
	"@servicenow/ui-react": strict("@servicenow/ui-react", UiReact),
	"@servicenow/ui-react/cx": strict("@servicenow/ui-react/cx", Cx),
	"@servicenow/ui-react/icons": strict("@servicenow/ui-react/icons", Icons),
	"@servicenow/ui-react/tokens.css": {},
	// ui-react/icons re-exports this package.
	"@radix-ui/react-icons": strict("@radix-ui/react-icons", Icons),
};

/**
 * What a bare import resolves to. A deep entry such as
 * `@servicenow/ui-react/NowList` or `.../hooks/useGlideList` maps to the
 * barrel that re-exports it, so subpath entries share one copy of each
 * context here, unlike separate bundles in an app.
 */
export function resolveExternal(specifier: string): unknown {
	if (Object.hasOwn(exact, specifier)) return exact[specifier];
	if (specifier.startsWith("@servicenow/ui-react/unstyled")) {
		return strict(specifier, Unstyled);
	}
	if (specifier.startsWith("@servicenow/ui-react/")) {
		return strict(specifier, UiReact);
	}
	return undefined;
}

export const completionNames = [
	...new Set([...Object.keys(UiReact), ...Object.keys(Icons)]),
].filter((name) => /^[A-Za-z]/.test(name));
