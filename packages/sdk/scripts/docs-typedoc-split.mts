#!/usr/bin/env tsx
/**
 * Runs the shared TypeDoc + category-split step — see
 * `runTypedocSplitByCategory` for details. Core is scanned from a single
 * barrel entry point (`src/index.ts`), so there's no per-file module
 * boundary to split on the way `packages/react` has — `@category` tags on
 * each export (see typedoc.json's `categorizeByGroup`) stand in for that,
 * and this map names the page each category lands on.
 */

import { runTypedocSplitByCategory } from "../../../scripts/docs-markdown-lib.mts";

runTypedocSplitByCategory({
	// Form API absorbs api.ts's form-record functions plus load.ts (a thin
	// wrapper over them), errors.ts + messages.ts (every write throws through
	// GlideWriteFailure and carries session messages), reference.ts's
	// network/live-value half (a reference field is a form field), and
	// types.ts's form-shaped response types.
	"Form API": "form-api",
	// List API absorbs api.ts's list/choice functions plus list.ts (a thin
	// wrapper over them), filters.ts (the column-filter model loadGlideList's
	// own options accept), and types.ts's list-shaped response types.
	"List API": "list-api",
	"Glide Config": "config",
	// Schema Helpers also carries reference.ts's pure schema-reading half
	// (getReferenceTarget/getReferenceExtension/getDependentField — no
	// network call, unlike lookupReferences) and the context functions:
	// every function here takes the WidgetContext/UIOptions types as
	// its subject.
	"Schema Helpers": "schema",
	// Validation Engine also carries the data-type rules, field validation
	// and the schema walker — all thin, single-purpose topics in the same
	// validation subsystem, better read as one page.
	"Validation Engine": "engine",
});
