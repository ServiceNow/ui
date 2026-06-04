/**
 * Default widget catalog for the React adapter.
 *
 * Call `registerDefaultWidgets()` once on app start (or import
 * `@servicenow/now-schema-ui-react` which calls it for you). Calling it
 * twice does no harm, but each call appends — clear before re-registering
 * if you want a pristine catalog.
 */

import { registerWidget, setFallbackWidget } from '../registry'
import { stringTester, stringWidget } from './String'
import { booleanTester, booleanWidget } from './Boolean'
import { numberTester, numberWidget } from './Number'
import { selectTester, selectWidget } from './Select'
import { dateTester, dateWidget } from './Date'
import { datetimeTester, datetimeWidget } from './DateTime'
import { emailTester, emailWidget } from './Email'
import { urlTester, urlWidget } from './Url'
import { passwordTester, passwordWidget } from './Password'
import { textareaTester, textareaWidget } from './Textarea'
import { radioTester, radioWidget } from './Radio'
import { referenceTester, referenceWidget } from './Reference'
import { fallbackWidget } from './Fallback'

export function registerDefaultWidgets(): void {
    registerWidget({ tester: stringTester, widget: stringWidget })
    registerWidget({ tester: booleanTester, widget: booleanWidget })
    registerWidget({ tester: numberTester, widget: numberWidget })
    registerWidget({ tester: selectTester, widget: selectWidget })
    registerWidget({ tester: dateTester, widget: dateWidget })
    registerWidget({ tester: datetimeTester, widget: datetimeWidget })
    registerWidget({ tester: emailTester, widget: emailWidget })
    registerWidget({ tester: urlTester, widget: urlWidget })
    registerWidget({ tester: passwordTester, widget: passwordWidget })
    registerWidget({ tester: textareaTester, widget: textareaWidget })
    registerWidget({ tester: radioTester, widget: radioWidget })
    registerWidget({ tester: referenceTester, widget: referenceWidget })
    setFallbackWidget(fallbackWidget)
}
