/**
 * Shared `availableImports` base for every `makeLiveEditStory` call in this
 * package.
 *
 * The live editor resolves imports against a hand-built module map (see
 * `evalModule.js` in storybook-addon-code-editor): `import { X } from "mod"`
 * really destructures `X` off whatever object a story passes as
 * `availableImports["mod"]` — not real module resolution. A hand-picked
 * subset (e.g. `{ NowSchemaForm, NowSchemaField }`) leaves any OTHER import
 * silently resolving to `undefined` (a missing object key, not a
 * module-resolution error) and React throws "Element type is invalid" with
 * no indication why. Spreading each package's full export surface instead
 * means any component or helper can be imported.
 */
import * as CoreComponents from "@servicenow/core-components";
import React, { useState } from "react";
import * as ReactComponents from "../index";

export function baseAvailableImports() {
	return {
		// Spread React's own named exports onto the mock too: a demo that
		// doesn't import a default `React` binding gets `import * as React
		// from "react"` auto-prepended by the live editor — under a namespace
		// import, `React` resolves to this object itself (not `.default`), so
		// `.createElement` etc. need to exist at the top level, not just
		// nested under `default`.
		react: { ...React, __esModule: true, default: React, useState },
		"@servicenow/react-components": { ...ReactComponents },
		"@servicenow/core-components": { ...CoreComponents },
	};
}
