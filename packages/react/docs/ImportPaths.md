# Import paths

Which entry each export comes from, and which exports must come from the same entry.

Every page shows the import it needs. The paths follow one scheme:

| What | Path | Example |
| --- | --- | --- |
| A styled component | `@servicenow/ui-react/<Component>` | `@servicenow/ui-react/Button` |
| The same component, unstyled | `@servicenow/ui-react/unstyled/<Component>` | `@servicenow/ui-react/unstyled/Button` |
| A data hook | `@servicenow/ui-react/hooks/<hook>` | `@servicenow/ui-react/hooks/useGlideForm` |
| A utility | `@servicenow/ui-react/<utility>` | `@servicenow/ui-react/cx`, `@servicenow/ui-react/icons` |
| Anything, from the barrel | `@servicenow/ui-react` | `NowInstanceProvider`, `useInstanceOptions`, the `ReactWidget` type |
| The design tokens only | `@servicenow/ui-react/tokens.css` | |

`@servicenow/ui-react/unstyled` is the unstyled barrel. `NowInstanceProvider` and
`useInstanceOptions` have no subpath of their own; import them from a barrel.

The build bundles each entry on its own. Entries don't share React contexts.
Three groups of exports talk through context:

- `NowInstanceProvider`, and the `NowForm`, `NowList`, and hooks under it.
- `NowForm`, and the `FieldWrapper`, `Input`, `ReadOnlyValue`, `Select`, `Textarea`,
  `Typeahead`, and `useFieldA11y` inside a custom widget.
- `NowForm` or `NowFormProvider`, and the `NowFormActions`, `FormMessages`,
  `useFormActions`, and `useFormDirty` that read its state.

If you mix entries within a group, the consumer doesn't see the provider. A
`NowForm` from `@servicenow/ui-react/NowForm` ignores a `NowInstanceProvider`
from `@servicenow/ui-react`. Import every member of a group from one entry:

- The root barrel, `@servicenow/ui-react`, exports every member of every group.
- `@servicenow/ui-react/NowForm` exports the whole third group: `NowForm`,
  `NowFormProvider`, `NowFormActions`, `FormMessages`, `useFormActions`, and
  `useFormDirty`. It doesn't export `NowInstanceProvider` or the widget parts, so
  an app that also uses either imports `NowForm` from the root barrel.

`@servicenow/ui-react` is the complete barrel. `@servicenow/ui-react/unstyled`
lacks `useGlideActions`, `useGlideDelete`, `UnknownFieldError`, `displayStringOf`,
`isDisplayMode`, `isEditable`, and `resolveInstanceUrl`. It also lacks the
`InstanceConfig`, `InstanceOptions`, `InstanceRequest`, `SnHttpClient`, and
`NowListColumnsChangeEvent` types, and the option and result types of
`useGlideActions` and `useGlideDelete`.

The styled barrel imports every component's CSS, whichever
components you use. A component's subpath imports only its own CSS.
