# Progress

A horizontal bar showing how far along something is.

Wraps Radix `Progress.Root` and renders `<div role="progressbar">`.

```ts
import { Progress } from "@servicenow/ui-react/Progress";
```

## When to use

- For a determinate task where you know the total: an upload, an import, a multi-step wizard.
- For a quantity against a limit: SLA elapsed, storage used.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/Progress.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/Progress.example.tsx -->
```tsx
import { Button } from "@servicenow/ui-react/Button";
import { Progress } from "@servicenow/ui-react/Progress";
import { useEffect, useState } from "react";

export default function Example() {
	// Stands in for a real upload: starts on click and stops at 100%, so
	// nothing on the page updates unless the user asked for it.
	const [uploaded, setUploaded] = useState(0);
	const [started, setStarted] = useState(false);
	const uploading = started && uploaded < 100;
	useEffect(() => {
		if (!uploading) return;
		const id = setInterval(() => setUploaded((v) => Math.min(v + 7, 100)), 800);
		return () => clearInterval(id);
	}, [uploading]);

	function startUpload() {
		setUploaded(0);
		setStarted(true);
	}

	return (
		<div style={{ display: "grid", gap: 16, width: "100%", maxWidth: 480 }}>
			<div>
				{/* The name stays fixed; the changing percentage sits outside it. */}
				<div style={{ display: "flex", justifyContent: "space-between" }}>
					<span id="upload-label">Attachment upload</span>
					<span>{uploaded}%</span>
				</div>
				<Progress value={uploaded} aria-labelledby="upload-label" />
				<Button
					size="sm"
					variant="secondary"
					onClick={startUpload}
					style={{ marginTop: 8 }}
				>
					{uploaded === 100 ? "Upload again" : "Upload attachment"}
				</Button>
			</div>

			<Progress value={100} tone="positive" aria-label="Import complete" />
			<Progress value={88} tone="caution" aria-label="Storage used" />
			<Progress value={97} tone="negative" aria-label="SLA elapsed" />

			{/* `value={null}` is the indeterminate state, total unknown. */}
			<Progress value={null} aria-label="Working" />
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- PROPS-EXPLORER attrs="value:number=60 aria-label:text='Upload progress'" width="20rem" -->

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Progress.props.generated.md) -->
<!-- The below content is automatically added from ./generated/Progress.props.generated.md -->
Also accepts every prop of the Radix `Progress.Root` primitive (from `@radix-ui/react-progress`).

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `tone` | `ProgressTone` | No | `"accent"` | Semantic color of the fill. |
| `asChild` | `boolean` | No | - |  |
| `value` | `number \| null` | No | - |  |
| `max` | `number` | No | - |  |
| `getValueLabel` | `(value: number, max: number) => string` | No | - |  |

Standard HTML attributes (`className`, `style`, `aria-*`, event handlers, …) are also accepted and forwarded to the rendered element; they're not listed here.
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/Progress.types.generated.md) -->
<!-- The below content is automatically added from ./generated/Progress.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `ProgressTone` | `'accent' \| 'positive' \| 'caution' \| 'negative'` | Semantic color of the filled portion of the bar. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Rendering

`className`, `ref` (an `HTMLDivElement`) and rest props go on the root `<div class="ds-progress">`. The fill is a child `<div class="ds-progress__indicator">`. `Progress` moves it with an inline `transform: translateX(-N%)`.

`tone` adds `ds-progress--{tone}` to the root for `positive`, `caution` and `negative`. The default `accent` adds no modifier class.

## Value handling

| Input | Result |
| --- | --- |
| `value` omitted or `undefined` | `0`. The bar is empty and `aria-valuenow="0"`. |
| `value` below `0` or above `max` | Clamped to `0` or `max` before it reaches Radix. |
| `value={null}` | Indeterminate. The fill sits at zero, `aria-valuenow` and `aria-valuetext` are omitted, and `data-state="indeterminate"`. |
| `max` omitted | `100`. |

`data-state` is `loading` below `max` and `complete` at `max`. `aria-valuetext` is the rounded percentage (`"62%"`).

```tsx
<Progress value={bytesSent} max={bytesTotal} aria-label="Uploading" />
<Progress value={null} aria-label="Working" />
```

## Accessibility

- The root has `role="progressbar"` and no name. Set `aria-label`, or point `aria-labelledby` at a visible label. A `<label htmlFor>` does not work, because a `<div>` is not a labelable element.
- Screen readers announce the value from `aria-valuenow` and `aria-valuetext`. Leave the percentage out of the label. A label that changes on every tick is noisy.
- `tone` is decoration. Say "over budget" in text, not in color alone.
- With `value={null}`, assistive technology reports an indeterminate progress bar. `Progress` has no indeterminate animation. The bar looks empty. For waits longer than a moment, add text beside it that says what is happening.

## Caveats

- `max` must be greater than `0`. Radix logs a console error and uses `100` for ARIA. `Progress` still divides by your `max` to size the fill, so the bar breaks. Pass a positive `max`.
