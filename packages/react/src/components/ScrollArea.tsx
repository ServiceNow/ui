import React from 'react'
import * as RadixScrollArea from '@radix-ui/react-scroll-area'
import { cx } from '../lib/cx'

export interface ScrollAreaProps extends React.ComponentPropsWithoutRef<typeof RadixScrollArea.Root> {
    viewportClassName?: string
    style?: React.CSSProperties
}

export const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
    { className, viewportClassName, children, style, ...rest },
    ref,
) {
    return (
        <RadixScrollArea.Root
            ref={ref}
            className={cx('ds-scroll-root', className)}
            style={style}
            {...rest}
        >
            <RadixScrollArea.Viewport className={cx('ds-scroll-viewport', viewportClassName)}>
                {children}
            </RadixScrollArea.Viewport>
            <RadixScrollArea.Scrollbar className="ds-scrollbar" orientation="vertical">
                <RadixScrollArea.Thumb className="ds-scrollbar__thumb" />
            </RadixScrollArea.Scrollbar>
            <RadixScrollArea.Scrollbar className="ds-scrollbar" orientation="horizontal">
                <RadixScrollArea.Thumb className="ds-scrollbar__thumb" />
            </RadixScrollArea.Scrollbar>
            <RadixScrollArea.Corner className="ds-scroll-corner" />
        </RadixScrollArea.Root>
    )
})
