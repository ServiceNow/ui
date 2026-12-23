# cx

Join class names, dropping the falsy ones.

```ts
import { cx } from "@servicenow/ui-react/cx";
```

```ts
function cx(...values: ClassValue[]): string;
```

## When to use

- To build a `className` from conditions in a custom widget, or in a component that wraps one from this package.
- Instead of adding `clsx` to your app. The components use `cx` internally, so it is already installed.

If you need object syntax or Tailwind conflict resolution, use `clsx` or `tailwind-merge`.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/cx.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/cx.example.tsx -->
```tsx
import { cx } from "@servicenow/ui-react/cx";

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

## Behavior

| Input | Result |
| --- | --- |
| `cx("a", "b")` | `"a b"` |
| `cx("a", false && "b", null, undefined, 0, "c")` | `"a c"`. `cx` skips `false`, `null`, `undefined`, `0` and `""`. |
| `cx(["a", ["b", "c"]])` | `"a b c"`. Arrays flatten to any depth. |
| `cx("  a  b  ")` | `"a b"`. `cx` splits each string on whitespace and rejoins the parts. |
| `cx("a", 42)` | `"a 42"`. Truthy numbers become tokens. |
| `cx("a", "a")` | `"a a"`. `cx` keeps duplicates. |
| `cx()` | `""` |

Put the caller's `className` last so a consumer can add to what the component set:

```tsx
className={cx("ds-badge", `ds-badge--${tone}`, className)}
```

## Limits

`cx` is the small subset of `clsx` the components need.

- **No object syntax.** `ClassValue` excludes objects, so `cx({ active: isActive })` is a type error. At runtime the object stringifies to `"[object Object]"` tokens. Write `isActive && "active"`.
- **No deduplication.** Duplicate classes are harmless in a `class` attribute.
- **No Tailwind conflict resolution.** `cx("p-2", "p-4")` keeps both. `tailwind-merge` handles that.
