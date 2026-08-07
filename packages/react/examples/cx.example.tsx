import { cx } from "@servicenow/react-components/cx";

type RowProps = {
	selected?: boolean;
	density?: "compact" | "comfortable";
	className?: string;
	children: React.ReactNode;
};

export default function Example({
	selected,
	density,
	className,
	children,
}: RowProps) {
	return (
		<div
			// Falsy values drop out, so `cond && "class"` is the idiom. The
			// caller's `className` goes last, giving it the final word.
			className={cx(
				"app-row",
				selected && "app-row--selected",
				density && `app-row--${density}`,
				className,
			)}
		>
			{children}
		</div>
	);
}
