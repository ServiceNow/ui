/**
 * Ink adapter's widget registry. A single module-level instance of the
 * generic core WidgetRegistry, parameterized over `InkWidget`, plus thin
 * functional wrappers so the public API mirrors the React adapter's
 * `registerWidget({ tester, widget })`.
 */

import type { JSONSchema7 } from 'json-schema'
import type { UIOptions } from '@servicenow/now-schema-ui-core'
import { WidgetRegistry, type WidgetEntry } from '@servicenow/now-schema-ui-core'
import type { InkWidget } from './widget-types'

const registry = new WidgetRegistry<InkWidget>()

export function registerWidget(entry: WidgetEntry<InkWidget>): void {
    registry.register(entry)
}

export function setFallbackWidget(widget: InkWidget): void {
    registry.setFallback(widget)
}

export function dispatchWidget(schema: JSONSchema7, ui?: UIOptions): InkWidget {
    return registry.dispatch(schema, ui)
}

export function clearWidgets(): void {
    registry.clear()
}
