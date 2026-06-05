import React from 'react'
import * as RadixProgress from '@radix-ui/react-progress'
import { cx } from '../lib/cx'

export type ProgressTone = 'accent' | 'positive' | 'caution' | 'negative'

export interface ProgressProps extends React.ComponentPropsWithoutRef<typeof RadixProgress.Root> {
    tone?: ProgressTone
}

export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(function Progress(
    { className, value = 0, max = 100, tone = 'accent', ...rest },
    ref,
) {
    const clampedValue = value === null ? null : Math.min(Math.max(value, 0), max)
    const pct = clampedValue === null ? 0 : (clampedValue / max) * 100
    return (
        <RadixProgress.Root
            ref={ref}
            value={clampedValue}
            max={max}
            className={cx('ds-progress', tone !== 'accent' && `ds-progress--${tone}`, className)}
            {...rest}
        >
            <RadixProgress.Indicator
                className="ds-progress__indicator"
                style={{ transform: `translateX(-${100 - pct}%)` }}
            />
        </RadixProgress.Root>
    )
})
