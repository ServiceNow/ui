/**
 * Public API of now-schema-ui.
 *
 * Side-effect: importing this module registers the <now-schema-form> custom
 * element AND populates the default widget catalog. Most consumers just need:
 *
 *     import 'now-schema-ui'
 *     import 'now-schema-ui/style.css'
 *
 *     <now-schema-form schema={...} ui={...} data={...} />
 *
 * For Glide-backed forms, use the loader module:
 *
 *     import { loadGlideSchema, loadGlideRecord } from 'now-schema-ui/glide'
 */

import './components/form/element'
import { registerDefaultWidgets } from './widgets/index'

// Side-effect: bundle the default stylesheet alongside dist/index.js. tsup
// emits this as dist/index.css, which consumers pull via the `./style.css`
// subpath export. Removing this import means no CSS file is produced.
import './components/form/Form.css'

// Default widget catalog is registered on import. Consumers who want to
// override the registration (e.g. start with a different default set) can
// call `clearWidgets()` and re-register selectively before mounting.
registerDefaultWidgets()

/* ─── element ─── */
export { defineNowSchemaForm, NowSchemaFormElement } from './components/form/element'

/* ─── widgets — escape hatch + custom-renderer registration ─── */
export type { Tester, Widget, WidgetContext, WidgetEntry, UIOptions } from './widgets/types'
export {
    registerWidget,
    dispatchWidget,
    clearWidgets,
    matchType,
    matchFormat,
    matchUiWidget,
    matchKeyword,
} from './widgets/registry'
export { fieldWrapper, labelOf, hintOf } from './widgets/field-wrapper'
export { registerDefaultWidgets } from './widgets/index'

/* ─── lower-level building blocks for power users ─── */
export { FormStore } from './components/form/store'
export { renderForm, type UISchema, type UISchemaElement, type RenderContext } from './components/form/render'
