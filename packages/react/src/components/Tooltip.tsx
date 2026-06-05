import React from 'react'
import * as RadixTooltip from '@radix-ui/react-tooltip'
import { cx } from '../lib/cx'

export const TooltipProvider = RadixTooltip.Provider
export const Tooltip = RadixTooltip.Root
export const TooltipTrigger = RadixTooltip.Trigger

export interface TooltipContentProps
    extends React.ComponentPropsWithoutRef<typeof RadixTooltip.Content> {
    arrow?: boolean
}

export const TooltipContent = React.forwardRef<HTMLDivElement, TooltipContentProps>(
    function TooltipContent(
        { className, children, sideOffset = 6, arrow = true, ...rest },
        ref,
    ) {
        return (
            <RadixTooltip.Portal>
                <RadixTooltip.Content
                    ref={ref}
                    sideOffset={sideOffset}
                    className={cx('ds-panel', 'ds-tooltip-content', className)}
                    {...rest}
                >
                    {children}
                    {arrow ? <RadixTooltip.Arrow className="ds-tooltip-arrow" /> : null}
                </RadixTooltip.Content>
            </RadixTooltip.Portal>
        )
    },
)
