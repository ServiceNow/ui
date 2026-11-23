import * as RadixAvatar from "@radix-ui/react-avatar";
import React from "react";
import { cx } from "../../lib/cx";

/** Avatar diameter scale. */
export type AvatarSize = "sm" | "md" | "lg";

export interface AvatarProps
	extends React.ComponentPropsWithoutRef<typeof RadixAvatar.Root> {
	/** Image URL. Omit to render only the `fallback`. */
	src?: string;
	/**
	 * Alt text for the image. Set `""` (the default) when the adjacent text
	 * already names the person, so screen readers don't announce it twice.
	 * @default ""
	 */
	alt?: string;
	/**
	 * Shown until the image loads, and permanently if it fails or `src` is
	 * omitted. Typically initials or an icon. Appears after a 200 ms delay when
	 * `src` is set, and on the next tick otherwise.
	 */
	fallback?: React.ReactNode;
	/**
	 * Diameter scale.
	 * @default "md"
	 */
	size?: AvatarSize;
}

export const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(
	function Avatar(
		{ className, src, alt, fallback, size = "md", ...rest },
		ref,
	) {
		return (
			<RadixAvatar.Root
				ref={ref}
				className={cx("ds-avatar", `ds-avatar--${size}`, className)}
				{...rest}
			>
				{src ? (
					<RadixAvatar.Image
						className="ds-avatar__image"
						src={src}
						alt={alt ?? ""}
					/>
				) : null}
				<RadixAvatar.Fallback
					className="ds-avatar__fallback"
					delayMs={src ? 200 : 0}
				>
					{fallback}
				</RadixAvatar.Fallback>
			</RadixAvatar.Root>
		);
	},
);
