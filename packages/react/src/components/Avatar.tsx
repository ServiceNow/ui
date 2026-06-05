import React from 'react'
import * as RadixAvatar from '@radix-ui/react-avatar'
import { cx } from '../lib/cx'

export type AvatarSize = 'sm' | 'md' | 'lg'

export interface AvatarProps extends React.ComponentPropsWithoutRef<typeof RadixAvatar.Root> {
    src?: string
    alt?: string
    fallback?: React.ReactNode
    size?: AvatarSize
}

export const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
    { className, src, alt, fallback, size = 'md', ...rest },
    ref,
) {
    return (
        <RadixAvatar.Root
            ref={ref}
            className={cx('ds-avatar', `ds-avatar--${size}`, className)}
            {...rest}
        >
            {src ? <RadixAvatar.Image className="ds-avatar__image" src={src} alt={alt ?? ''} /> : null}
            <RadixAvatar.Fallback className="ds-avatar__fallback" delayMs={src ? 200 : 0}>
                {fallback}
            </RadixAvatar.Fallback>
        </RadixAvatar.Root>
    )
})
