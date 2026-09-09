/**
 * Library-agnostic widget registry.
 *
 * Parameterized over the adapter's widget type (`W`). Each adapter creates
 * its own instance:
 *
 *     // react/registry.ts
 *     const registry = new WidgetRegistry<ReactWidget>()
 *
 * On dispatch:
 *   1. iterate all registered widgets
 *   2. ask each tester whether it matches (returning a numeric rank if so)
 *   3. pick the highest-ranking match
 *   4. fall through to the fallback if nothing matches
 *
 * Higher-rank custom registrations win, so a consumer plugging in a Shoelace
 * input at rank 100 beats the rank-1 native default with no further changes.
 */

import type { JSONSchema7 } from "json-schema";
import type { Tester, UIOptions } from "./context";

/** @category Widget Registry */
export type WidgetEntry<W> = {
	tester: Tester;
	widget: W;
};

/** @category Widget Registry */
export class WidgetRegistry<W> {
	private entries: WidgetEntry<W>[] = [];
	private fallback: W | null = null;

	register(entry: WidgetEntry<W>): void {
		this.entries.push(entry);
	}

	setFallback(widget: W): void {
		this.fallback = widget;
	}

	dispatch(schema: JSONSchema7, ui?: UIOptions): W {
		let best: { rank: number; widget: W } | null = null;
		for (const { tester, widget } of this.entries) {
			const rank = tester(schema, ui);
			if (typeof rank === "number" && rank > 0) {
				if (!best || rank > best.rank) best = { rank, widget };
			}
		}
		if (best) return best.widget;
		if (this.fallback) return this.fallback;
		throw new Error(
			"[ui-components] No widget matched and no fallback registered. " +
				"Register at least one default widget catalog.",
		);
	}

	clear(): void {
		this.entries.length = 0;
		this.fallback = null;
	}
}

/* ─── helpers for building testers ─── */

/**
 * Build a {@link Tester} that matches a schema's JSON Schema `type` (e.g.
 * `"string"`, `"boolean"`). Ranks 5 — a type-specific default.
 *
 * @category Widget Registry
 */
export const matchType =
	(t: string): Tester =>
	(schema) =>
		schema?.type === t ? 5 : false;

/**
 * Build a {@link Tester} that matches a schema's `format` keyword (e.g.
 * `"date"`, `"email"`). Ranks 10 — a format-specific default.
 *
 * @category Widget Registry
 */
export const matchFormat =
	(f: string): Tester =>
	(schema) =>
		typeof schema?.format === "string" && schema.format === f ? 10 : false;

/**
 * Build a {@link Tester} that matches a field whose UI Schema explicitly
 * sets `ui:widget` to this name. Ranks 20 — high enough to override a
 * type/format default, but tied with every other explicit override (see
 * {@link Tester}'s rank ladder for what that means for registration order).
 *
 * @category Widget Registry
 */
export const matchUiWidget =
	(name: string): Tester =>
	(_schema, ui) =>
		ui?.["ui:widget"] === name ? 20 : false;

/**
 * Build a {@link Tester} that matches a schema carrying this custom
 * keyword, regardless of its value (e.g. `x-snc-reference`). Ranks 50 —
 * a custom-keyword marker, above every default and explicit `ui:widget`.
 *
 * @category Widget Registry
 */
export const matchKeyword =
	(k: string): Tester =>
	(schema) =>
		schema && k in (schema as Record<string, unknown>) ? 50 : false;
