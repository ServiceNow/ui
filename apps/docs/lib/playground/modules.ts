import * as NuiCore from "@servicenow/nui-core";
import * as NuiReact from "@servicenow/nui-react";
import * as Cx from "@servicenow/nui-react/cx";
import * as Icons from "@servicenow/nui-react/icons";
import * as Unstyled from "@servicenow/nui-react/unstyled";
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
	"@servicenow/nui-core": strict("@servicenow/nui-core", NuiCore),
	"@servicenow/nui-react": strict("@servicenow/nui-react", NuiReact),
	"@servicenow/nui-react/cx": strict("@servicenow/nui-react/cx", Cx),
	"@servicenow/nui-react/icons": strict("@servicenow/nui-react/icons", Icons),
	"@servicenow/nui-react/tokens.css": {},
	// nui-react/icons re-exports this package.
	"@radix-ui/react-icons": strict("@radix-ui/react-icons", Icons),
};

/**
 * What a bare import resolves to. A deep entry such as
 * `@servicenow/nui-react/NowList` or `.../hooks/useGlideList` maps to the
 * barrel that re-exports it, so subpath entries share one copy of each
 * context here, unlike separate bundles in an app.
 */
export function resolveExternal(specifier: string): unknown {
	if (Object.hasOwn(exact, specifier)) return exact[specifier];
	if (specifier.startsWith("@servicenow/nui-react/unstyled")) {
		return strict(specifier, Unstyled);
	}
	if (specifier.startsWith("@servicenow/nui-react/")) {
		return strict(specifier, NuiReact);
	}
	return undefined;
}

export const completionNames = [
	...new Set([...Object.keys(NuiReact), ...Object.keys(Icons)]),
].filter((name) => /^[A-Za-z]/.test(name));
