# Localization (/ui/pr-preview/pr-257/docs/react/localization)

<Callout type="warn">
The library has no way to pass in translated strings. This page covers what works today and what doesn't.
</Callout>

## What comes from the instance [#what-comes-from-the-instance]

In table mode, [NowForm](/ui/pr-preview/pr-257/docs/react/components/now-form) and
[NowList](/ui/pr-preview/pr-257/docs/react/components/now-list) read field labels, choice labels, and
reference display values from the instance. The instance serves them in the
signed-in user's language, so that text needs no work from you.

## What you can rename [#what-you-can-rename]

Any text you pass in is yours to translate:

- **Form actions.** Every action takes a `label`, and a confirm dialog takes a
  title and its own button labels. See
  [NowFormActions](/ui/pr-preview/pr-257/docs/react/components/now-form/now-form-actions).
- **Field labels.** `<NowField label>` overrides one field, and the `ui` schema
  sets labels in schema mode. See
  [NowField](/ui/pr-preview/pr-257/docs/react/components/now-form/now-field).
- **Everything in base components.** Button text, dialog titles, menu items, and
  tooltips are your `children` and props.

```tsx
<NowForm
	table="incident"
	sysId={sysId}
	actions={{
		submit: { label: t("Save") },
		delete: { label: t("Delete") },
		cancel: { label: t("Cancel") },
	}}
/>
```

## What's English-only [#whats-english-only]

These strings are fixed in the components today. The table lists the main
ones, not every string:

| Component | Visible text | Screen-reader text |
| --- | --- | --- |
| NowForm | – | "Loading…" |
| NowList | "Showing 1-20 of 84", "Edit columns", "Available", "Selected", "Loading fields…", "Operator" | "Loading…", "N of M records", "First page", "Previous page", "Next page", "Last page", "Cell actions", column picker and filter labels |
| Typeahead | "Searching…" | "Clear", "Clear search" |
| Dialog | – | "Close" |

The form's default action labels ("Save", "Create", "Delete", "Cancel") are
English too, unless you set `label` as shown above.

## Not covered yet [#not-covered-yet]

- **Right-to-left layouts.** Some components use direction-aware CSS, but none
  have been tested in an RTL page.
- **Dates and numbers.** The library doesn't format them itself.