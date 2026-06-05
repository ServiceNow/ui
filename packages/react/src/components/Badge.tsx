import React from 'react'
import { cx } from '../lib/cx'

export type BadgeTone = 'neutral' | 'accent' | 'positive' | 'negative' | 'caution' | 'outline'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    tone?: BadgeTone
    dot?: boolean
}

export function Badge({ tone = 'neutral', dot = false, className, children, ...rest }: BadgeProps) {
    return (
        <span className={cx('ds-badge', `ds-badge--${tone}`, className)} {...rest}>
            {dot ? <span className="ds-badge__dot" aria-hidden /> : null}
            {children}
        </span>
    )
}
