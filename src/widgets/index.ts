/**
 * Default widget catalog.
 *
 * Calling `registerDefaultWidgets()` populates the registry with the
 * package's built-in widgets. Consumers can call `registerWidget(...)`
 * later to add custom ones — higher rank wins.
 *
 * Phases 1 + 2 ship: string, boolean, select, number, date, datetime,
 * email, url, password (opt-in), textarea (opt-in), radio (opt-in),
 * fallback. Phase 4 adds: reference.
 */

import { registerWidget, setFallbackWidget } from './registry'
import { booleanTester, booleanWidget } from './boolean'
import { dateTester, dateWidget } from './date'
import { datetimeTester, datetimeWidget } from './datetime'
import { emailTester, emailWidget } from './email'
import { fallbackWidget } from './fallback'
import { numberTester, numberWidget } from './number'
import { passwordTester, passwordWidget } from './password'
import { radioTester, radioWidget } from './radio'
import { referenceTester, referenceWidget } from './reference'
import { selectTester, selectWidget } from './select'
import { stringTester, stringWidget } from './string'
import { textareaTester, textareaWidget } from './textarea'
import { urlTester, urlWidget } from './url'

export function registerDefaultWidgets(): void {
    // Generic fallbacks (low rank).
    registerWidget({ tester: stringTester, widget: stringWidget })

    // Type-specific defaults (rank 5).
    registerWidget({ tester: booleanTester, widget: booleanWidget })
    registerWidget({ tester: numberTester, widget: numberWidget })
    registerWidget({ tester: selectTester, widget: selectWidget })

    // Format-specific (rank 10).
    registerWidget({ tester: dateTester, widget: dateWidget })
    registerWidget({ tester: datetimeTester, widget: datetimeWidget })
    registerWidget({ tester: emailTester, widget: emailWidget })
    registerWidget({ tester: urlTester, widget: urlWidget })

    // UI Schema opt-ins (rank 20).
    registerWidget({ tester: passwordTester, widget: passwordWidget })
    registerWidget({ tester: textareaTester, widget: textareaWidget })
    registerWidget({ tester: radioTester, widget: radioWidget })

    // Glide-specific extension keyword (rank 50).
    registerWidget({ tester: referenceTester, widget: referenceWidget })

    setFallbackWidget(fallbackWidget)
}

// Re-export the public surface for consumers.
export type { Tester, Widget, WidgetContext, WidgetEntry, UIOptions } from './types'
export { registerWidget, dispatchWidget, clearWidgets } from './registry'
export { fieldWrapper, labelOf, hintOf } from './field-wrapper'
