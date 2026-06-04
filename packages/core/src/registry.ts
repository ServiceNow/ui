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

import type { JSONSchema7 } from 'json-schema'
import type { Tester, UIOptions } from './context'

export type WidgetEntry<W> = {
    tester: Tester
    widget: W
}

export class WidgetRegistry<W> {
    private entries: WidgetEntry<W>[] = []
    private fallback: W | null = null

    register(entry: WidgetEntry<W>): void {
        this.entries.push(entry)
    }

    setFallback(widget: W): void {
        this.fallback = widget
    }

    dispatch(schema: JSONSchema7, ui?: UIOptions): W {
        let best: { rank: number; widget: W } | null = null
        for (const { tester, widget } of this.entries) {
            const rank = tester(schema, ui)
            if (typeof rank === 'number' && rank > 0) {
                if (!best || rank > best.rank) best = { rank, widget }
            }
        }
        if (best) return best.widget
        if (this.fallback) return this.fallback
        throw new Error(
            '[now-schema-ui] No widget matched and no fallback registered. ' +
                'Register at least one default widget catalog.'
        )
    }

    clear(): void {
        this.entries.length = 0
        this.fallback = null
    }
}

/* ─── helpers for building testers ─── */

export const matchType = (t: string): Tester => (schema) =>
    schema?.type === t ? 5 : false

export const matchFormat = (f: string): Tester => (schema) =>
    typeof schema?.format === 'string' && schema.format === f ? 10 : false

export const matchUiWidget = (name: string): Tester => (_schema, ui) =>
    ui?.['ui:widget'] === name ? 20 : false

export const matchKeyword = (k: string): Tester => (schema) =>
    schema && k in (schema as Record<string, unknown>) ? 50 : false
