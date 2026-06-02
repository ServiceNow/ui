/**
 * Widget registry. A simple, tester-based dispatcher.
 *
 * On dispatch:
 *   1. iterate all registered widgets
 *   2. ask each tester whether it matches (returning a numeric rank if so)
 *   3. pick the highest-ranking match
 *   4. fall through to the fallback if nothing matches
 *
 * Defaults are registered by the package; consumers can extend at runtime
 * via `registerWidget(...)`. Higher-rank custom registrations win, so a
 * consumer plugging in a Shoelace input at rank 100 beats the rank-1
 * native input default with no further changes.
 */

import type { JSONSchema7 } from 'json-schema'
import type { Tester, UIOptions, Widget, WidgetEntry } from './types'

const entries: WidgetEntry[] = []

let fallback: Widget | null = null

export function registerWidget(entry: WidgetEntry): void {
    entries.push(entry)
}

export function setFallbackWidget(widget: Widget): void {
    fallback = widget
}

export function dispatchWidget(schema: JSONSchema7, ui?: UIOptions): Widget {
    let best: { rank: number; widget: Widget } | null = null
    for (const { tester, widget } of entries) {
        const rank = tester(schema, ui)
        if (typeof rank === 'number' && rank > 0) {
            if (!best || rank > best.rank) best = { rank, widget }
        }
    }
    if (best) return best.widget
    if (fallback) return fallback
    throw new Error(
        '[now-schema-ui] No widget matched and no fallback registered. ' +
            'Register at least one default widget catalog.'
    )
}

/** Mostly for tests / hot-reload scenarios. Not exposed publicly. */
export function clearWidgets(): void {
    entries.length = 0
    fallback = null
}

/** Helpful for building testers. */
export const matchType = (t: string): Tester => (schema) =>
    schema?.type === t ? 5 : false

export const matchFormat = (f: string): Tester => (schema) =>
    typeof schema?.format === 'string' && schema.format === f ? 10 : false

export const matchUiWidget = (name: string): Tester => (_schema, ui) =>
    ui?.['ui:widget'] === name ? 20 : false

export const matchKeyword = (k: string): Tester => (schema) =>
    schema && k in (schema as Record<string, unknown>) ? 50 : false
