import { FieldWrapper } from '../components/FieldWrapper'
import type { ReactWidget } from '../widget-types'

export const fallbackWidget: ReactWidget = (ctx) => {
    const v = ctx.displayValue ?? ctx.value
    const display = v == null || v === '' ? '—' : String(v)
    return (
        <FieldWrapper ctx={ctx} modifier="fallback">
            <div className="now-schema-form__fallback">{display}</div>
        </FieldWrapper>
    )
}
