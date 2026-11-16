/**
 * Shared `availableImports` base for every `makeLiveEditStory` call in this
 * package.
 *
 * The live editor resolves imports against a hand-built module map (see
 * `evalModule.js` in storybook-addon-code-editor): `import { X } from "mod"`
 * really destructures `X` off whatever object a story passes as
 * `availableImports["mod"]` — not real module resolution. A hand-picked
 * subset (e.g. `{ NowForm, NowField }`) leaves any OTHER import
 * silently resolving to `undefined` (a missing object key, not a
 * module-resolution error) and React throws "Element type is invalid" with
 * no indication why. Spreading each package's full export surface instead
 * means any component or helper can be imported.
 *
 * ## Subpath specifiers
 *
 * A specifier missing from the map entirely is worse still: `evalModule`'s
 * `require` throws `TypeError: Failed to resolve module specifier "…"`. That
 * is what a reader hits pasting a docs example into the editor, because the
 * files in `examples/` import deep entry points the way a consumer would —
 * `@servicenow/nui-react/Accordion`,
 * `@servicenow/nui-react/hooks/useGlideForm` — not the barrel. Those
 * keys are globbed off `src` below rather than listed, keyed the same way
 * `examples/tsconfig.json` maps them, so adding an entry point doesn't mean
 * remembering to edit this file too.
 */
import * as RadixIcons from "@radix-ui/react-icons";
import * as CoreComponents from "@servicenow/nui-core";
import React, { useState } from "react";
import * as ReactComponents from "../index";
import * as cx from "../lib/cx";
import * as registry from "../registry";
import * as Unstyled from "../unstyled";
import * as widgets from "../widgets";

type ModuleMap = Record<string, Record<string, unknown>>;

const componentModules = import.meta.glob(
	[
		"../components/*.tsx",
		"../components/unstyled/*.tsx",
		"!../components/*.stories.tsx",
		"!../components/**/*.test.tsx",
	],
	{ eager: true },
);

const hookModules = import.meta.glob(
	["../hooks/*.ts", "!../hooks/index.ts", "!../hooks/*.test.ts"],
	{ eager: true },
);

/**
 * Re-keys globbed modules by the public specifier they're published under —
 * e.g. `../components/unstyled/Accordion.tsx` with a `../components/` prefix
 * becomes `@servicenow/nui-react/unstyled/Accordion`.
 */
function bySpecifier(
	modules: Record<string, unknown>,
	prefix: string,
): ModuleMap {
	return Object.fromEntries(
		Object.entries(modules).map(([path, module]) => [
			`@servicenow/nui-react/${path.slice(prefix.length).replace(/\.tsx?$/, "")}`,
			module as Record<string, unknown>,
		]),
	);
}

const subpathImports: ModuleMap = {
	...bySpecifier(componentModules, "../components/"),
	...bySpecifier(hookModules, "../"),
	"@servicenow/nui-react/cx": { ...cx },
	"@servicenow/nui-react/icons": { ...RadixIcons },
	"@servicenow/nui-react/registry": { ...registry },
	"@servicenow/nui-react/unstyled": { ...Unstyled },
	"@servicenow/nui-react/widgets": { ...widgets },
};

export function baseAvailableImports(): ModuleMap {
	return {
		// Spread React's own named exports onto the mock too: a demo that
		// doesn't import a default `React` binding gets `import * as React
		// from "react"` auto-prepended by the live editor — under a namespace
		// import, `React` resolves to this object itself (not `.default`), so
		// `.createElement` etc. need to exist at the top level, not just
		// nested under `default`.
		react: { ...React, __esModule: true, default: React, useState },
		"@servicenow/nui-react": { ...ReactComponents },
		"@servicenow/nui-core": { ...CoreComponents },
		// The examples import icons via `@servicenow/nui-react/icons` (above);
		// this keeps code that imports the underlying package directly working.
		// The whole set, for the reason above — a missing key is a silent
		// `undefined`, and pasted code can reach for any icon.
		"@radix-ui/react-icons": { ...RadixIcons },
		...subpathImports,
	};
}
