import React from 'react'
import * as RadixPopover from '@radix-ui/react-popover'
import { cx } from '../lib/cx'

export const Popover = RadixPopover.Root
export const PopoverTrigger = RadixPopover.Trigger
export const PopoverClose = RadixPopover.Close
export const PopoverAnchor = RadixPopover.Anchor

export interface PopoverContentProps
    extends React.ComponentPropsWithoutRef<typeof RadixPopover.Content> {
    arrow?: boolean
}

export const PopoverContent = React.forwardRef<HTMLDivElement, PopoverContentProps>(
    function PopoverContent(
        { className, children, sideOffset = 6, arrow = true, ...rest },
        ref,
    ) {
        return (
            <RadixPopover.Portal>
                <RadixPopover.Content
                    ref={ref}
                    sideOffset={sideOffset}
                    className={cx('ds-panel', 'ds-popover-content', className)}
                    {...rest}
                >
                    {children}
                    {arrow ? <RadixPopover.Arrow className="ds-popper-arrow" /> : null}
                </RadixPopover.Content>
            </RadixPopover.Portal>
        )
    },
)
