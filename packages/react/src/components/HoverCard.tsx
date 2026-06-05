import React from 'react'
import * as RadixHoverCard from '@radix-ui/react-hover-card'
import { cx } from '../lib/cx'

export const HoverCard = RadixHoverCard.Root
export const HoverCardTrigger = RadixHoverCard.Trigger

export interface HoverCardContentProps
    extends React.ComponentPropsWithoutRef<typeof RadixHoverCard.Content> {
    arrow?: boolean
}

export const HoverCardContent = React.forwardRef<HTMLDivElement, HoverCardContentProps>(
    function HoverCardContent(
        { className, children, sideOffset = 6, arrow = true, ...rest },
        ref,
    ) {
        return (
            <RadixHoverCard.Portal>
                <RadixHoverCard.Content
                    ref={ref}
                    sideOffset={sideOffset}
                    className={cx('ds-panel', 'ds-hovercard-content', className)}
                    {...rest}
                >
                    {children}
                    {arrow ? <RadixHoverCard.Arrow className="ds-popper-arrow" /> : null}
                </RadixHoverCard.Content>
            </RadixHoverCard.Portal>
        )
    },
)
