# cx

Join class names, dropping the falsy ones.

```ts
import { cx } from "@servicenow/react-components/cx";
```

```ts
function cx(...values: ClassValue[]): string;
```

## When to use

- To build a `className` from conditions, in a custom widget or a component that
  wraps one of ours.

It's exported because every component here uses it, so an app that extends them
doesn't need to add `clsx` for the same few lines.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/cx.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/cx.example.tsx -->
```tsx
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
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/cx.types.generated.md) -->
<!-- The below content is automatically added from ./generated/cx.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `ClassValue` | `string \| number \| false \| null \| undefined \| ClassValue[]` | Anything `cx` accepts: a class string, a number, a nested array, or a falsy value to skip — which is what makes `cond && "class"` work inline. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Behaviour

```ts
cx("a", "b");                       // "a b"
cx("a", false && "b", null, "c");   // "a c"
cx(["a", ["b", "c"]]);              // "a b c"
cx("  a  b  ");                     // "a b"   — whitespace normalized
cx("a", "a");                       // "a a"   — no deduplication
```

Falsy values are skipped, which is what makes `cond && "class"` the idiom. Arrays
flatten to any depth. Multi-class strings are safe — the tokens are split and
rejoined.

Put the caller's `className` last, so a consumer can always add to what the
component set:

```tsx
className={cx("ds-badge", `ds-badge--${tone}`, className)}
```

## What it deliberately isn't

This is the hundred-byte subset of `clsx` the components actually need:

- **No conditional-object syntax.** `cx({ active: isActive })` does not work — the
  object stringifies. Write `isActive && "active"`.
- **No deduplication.** Duplicates are harmless in a `class` attribute.
- **No Tailwind conflict resolution.** It won't drop `p-2` because `p-4` came later;
  that's `tailwind-merge`'s job.

If you need any of those, reach for the real library — this one won't grow into it.
