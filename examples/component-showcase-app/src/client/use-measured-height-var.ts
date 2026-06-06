import React from 'react'

/**
 * Measure an element's height with a ResizeObserver and publish it to a
 * CSS custom property on <html> (e.g. `--showcase-nav-height: 68px`).
 *
 * Used by sticky surfaces (the showcase jump-nav) so that downstream
 * consumers — `scroll-padding-top`, sticky `top` offsets — can stack
 * precisely without hard-coded heights.
 *
 * Runs in a layout effect so the variable is set before the first
 * paint, avoiding a flash of misaligned sticky positioning.
 */
export function useMeasuredHeightVar(
    ref: React.RefObject<HTMLElement | null>,
    cssVar: `--${string}`
) {
    React.useLayoutEffect(() => {
        const el = ref.current
        if (!el) return
        const update = () => {
            document.documentElement.style.setProperty(cssVar, `${el.offsetHeight}px`)
        }
        update()
        const ro = new ResizeObserver(update)
        ro.observe(el)
        return () => {
            ro.disconnect()
            document.documentElement.style.removeProperty(cssVar)
        }
    }, [ref, cssVar])
}
