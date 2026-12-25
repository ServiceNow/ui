# Third-party libraries (/ui/pr-preview/pr-336/docs/react/third-party-libraries)

## Render components in a map popup [#render-components-in-a-map-popup]

A map library creates its popup's DOM node itself, outside your React tree. Render into
that node with `createPortal`. The portal keeps the React context, so
`NowInstanceProvider` and your other providers still apply.

```tsx
import { Button } from "@servicenow/ui-react/Button";
import type { Popup } from "leaflet";
import { useLayoutEffect } from "react";
import { createPortal } from "react-dom";

function SitePopup({
	popup,
	popupElement,
}: {
	popup: Popup;
	popupElement: HTMLElement;
}) {
	useLayoutEffect(() => {
		popup.update();
	}, [popup]);

	return createPortal(
		<div style={{ display: "grid", gap: 8 }}>
			<strong>Building 4</strong>
			<Button size="sm">Book a desk</Button>
		</div>,
		popupElement,
	);
}
```

Get `popupElement` from the library. In Leaflet, create a `<div>`, pass it to
`popup.setContent()`, and keep the popup and the `<div>` in state.

Leaflet measures the popup when it opens. A popup that's already open measured an empty
`<div>`, so its content overflows. `popup.update()` measures it again. If the content
changes size, call it again. Each call moves the `<div>` in the DOM. An element inside the
`<div>` then loses focus.

The popup is inside the map's container. Set `data-theme` and `data-density` on
`<html>`, as [Styling](/ui/pr-preview/pr-336/docs/react/styling#dark-mode-and-density) describes, so that the popup
and the overlays it opens get them.

## Third-party CSS overrides the components [#third-party-css-overrides-the-components]

All library CSS is in the cascade layer `ui`. CSS outside any layer wins over layered
CSS, whatever its specificity. A map library's stylesheet, such as `leaflet.css`, is
usually unlayered. Its rules win over the components' rules on any element that both
match. For example, `.leaflet-container a` recolors a `NavigationMenuLink` inside the
popup.

To give the components priority, import the library's stylesheet into a layer that you
declare before `ui`:

```css
@layer vendor, ui;
@import url("leaflet/dist/leaflet.css") layer(vendor);
```

- Load this stylesheet before any component. A layer keeps the position of its first
  declaration. If a component's CSS loads first, `vendor` lands above `ui` and still
  wins. Import the stylesheet on the first line of your entry file.
- Do the import in CSS, not in JavaScript. An `import "leaflet/dist/leaflet.css"` in
  JavaScript can't put the stylesheet in a layer.
- Check that your bundler keeps the `layer()` when it inlines the import.
- Your own unlayered CSS still wins over both layers. Write map-specific fixes there.
- If your app uses more layers, add `vendor` to the order that
  [Styling](/ui/pr-preview/pr-336/docs/react/styling#with-tailwind-or-other-cascade-layers) shows, before `ui`.

## Anchor a Popover to a marker [#anchor-a-popover-to-a-marker]

A marker has a position on the map, but often no element that you can wrap in
`PopoverAnchor`. Give `PopoverAnchor` a `virtualRef` that returns the marker's position
in viewport coordinates. Set `updatePositionStrategy="always"` on `PopoverContent`, so
the panel follows the marker when the map pans or zooms. See
[Anchoring to a point that isn't an element](/ui/pr-preview/pr-336/docs/react/components/popover#anchoring-to-a-point-that-isnt-an-element).

In Leaflet, convert the marker's position like this:

```ts
import type { Map, Marker } from "leaflet";

function markerViewportPoint(map: Map, marker: Marker) {
	const point = map.latLngToContainerPoint(marker.getLatLng());
	const container = map.getContainer().getBoundingClientRect();
	return { x: container.left + point.x, y: container.top + point.y };
}
```

## Third-party popovers inside a Dialog [#third-party-popovers-inside-a-dialog]

A date picker, combobox, or map popup from a library that isn't built on Radix usually
renders its popover in a portal on `<body>`. Inside a modal [Dialog](/ui/pr-preview/pr-336/docs/react/components/dialog), that
popover is outside the dialog:

- The dialog sets `pointer-events: none` on `<body>`. You can't click the popover.
- The dialog traps focus. You can't move focus into the popover.
- The dialog closes on Escape before the popover can handle the key. Calling
  `stopPropagation()` in the popover doesn't stop it.

Until [#124](https://github.com/ServiceNow/ui/issues/124) is fixed, use this
workaround:

1. Put an empty element inside `DialogContent`, and tell the library to render its
   popover into that element. Libraries name this option differently, for example
   `container`, `portalContainer`, `appendTo`, or `getPopupContainer`.
2. In `onEscapeKeyDown` on `DialogContent`, call `event.preventDefault()` while the
   popover is open. The first Escape then closes only the popover.

```tsx
import { Dialog, DialogContent, DialogTitle } from "@servicenow/ui-react/Dialog";
import { useState } from "react";
import { DatePicker } from "some-date-picker";

function BookDeskDialog({
	open,
	onOpenChange,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const [popoverHost, setPopoverHost] = useState<HTMLDivElement | null>(null);
	const [pickerOpen, setPickerOpen] = useState(false);

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				onEscapeKeyDown={(event) => {
					if (pickerOpen) event.preventDefault();
				}}
			>
				<DialogTitle>Book a desk</DialogTitle>
				<DatePicker
					open={pickerOpen}
					onOpenChange={setPickerOpen}
					container={popoverHost}
				/>
				<div ref={setPopoverHost} />
			</DialogContent>
		</Dialog>
	);
}
```

<Callout type="warn">
`DialogContent` has a `transform` and `overflow: auto`. A popover rendered inside it
is positioned relative to the dialog, and the dialog's edge cuts it off. Make sure
that the popover opens in the correct position and is fully visible, at the
smallest window size that you support.
</Callout>

Components from this library, such as [Select](/ui/pr-preview/pr-336/docs/react/components/select),
[Popover](/ui/pr-preview/pr-336/docs/react/components/popover), and [Typeahead](/ui/pr-preview/pr-336/docs/react/components/typeahead), already work inside a
Dialog. They don't need this workaround.