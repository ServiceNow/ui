# Progress

A horizontal bar showing how far along something is.

```ts
import { Progress } from "@servicenow/react-components/Progress";
```

## When to use

- For a determinate task where you know the total — an upload, an import, a
  multi-step wizard.
- As a meter for a quantity against a limit — SLA elapsed, storage used.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Progress.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Progress.example.tsx -->
```tsx
import { Progress } from "@servicenow/react-components/Progress";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
			<div>
				<label htmlFor="upload">Uploading attachment</label>
				<Progress id="upload" value={62} aria-label="Uploading attachment" />
			</div>

			<Progress value={100} tone="positive" aria-label="Import complete" />
			<Progress value={88} tone="caution" aria-label="Storage used" />
			<Progress value={97} tone="negative" aria-label="SLA elapsed" />

			{/* `value={null}` is the indeterminate state — total unknown. */}
			<Progress value={null} aria-label="Working" />
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Progress.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Progress.props.generated.md -->
Also accepts every prop of the Radix `Progress.Root` primitive (from `@radix-ui/react-progress`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `tone` | `ProgressTone` | No | `"accent"` | Semantic color of the fill. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Progress.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Progress.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `ProgressTone` | `'accent' \| 'positive' \| 'caution' \| 'negative'` | Semantic color of the filled portion of the bar. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Value handling

`value` and `max` come from Radix, with a couple of behaviours added here:

- `value` defaults to `0` and `max` to `100`.
- `value` is clamped to `0…max`, so an out-of-range number can't overflow the bar.
- `value={null}` is the indeterminate state — "working, total unknown". The fill
  sits at zero and the ARIA value is omitted, so it announces as busy rather than
  as 0%.

```tsx
<Progress value={bytesSent} max={bytesTotal} aria-label="Uploading" />
<Progress value={null} aria-label="Working" />
```

## Accessibility

- The bar has `role="progressbar"` but no built-in name. Give it `aria-label`, or
  point `aria-labelledby` at a visible label.
- The percentage is announced from `value`/`max`, so you don't need to put it in
  the label — and shouldn't, since a label that changes on every tick is noisy.
- `tone` is decoration. A user who can't distinguish the colours gets the same
  information from the value; don't encode "over budget" in colour alone.
- For an indeterminate wait longer than a moment, say what's happening in text
  beside the bar. "Working" with no bar is more useful than an animated bar with no
  words.
