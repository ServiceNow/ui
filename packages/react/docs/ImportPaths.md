# Import paths

Which entry each export comes from, and which exports must come from the same entry.

Every page shows the import it needs. The paths follow one scheme:

| What | Path | Example |
| --- | --- | --- |
| A styled component | `@servicenow/nui-react/<Component>` | `@servicenow/nui-react/Button` |
| The same component, unstyled | `@servicenow/nui-react/unstyled/<Component>` | `@servicenow/nui-react/unstyled/Button` |
| A data hook | `@servicenow/nui-react/hooks/<hook>` | `@servicenow/nui-react/hooks/useGlideForm` |
| A utility | `@servicenow/nui-react/<utility>` | `@servicenow/nui-react/cx`, `@servicenow/nui-react/icons` |
| Anything, from the barrel | `@servicenow/nui-react` | `NowInstanceProvider`, `useInstanceOptions`, the `ReactWidget` type |
| The design tokens only | `@servicenow/nui-react/tokens.css` | |

`@servicenow/nui-react/unstyled` is the unstyled barrel. `NowInstanceProvider` and
`useInstanceOptions` have no subpath of their own; import them from a barrel.

The build bundles each entry on its own. Entries don't share React contexts.
Three groups of exports talk through context:

- `NowInstanceProvider`, and the `NowForm`, `NowList`, and hooks under it.
- `NowForm`, and the `FieldWrapper`, `Input`, `ReadOnlyValue`, `Select`, `Textarea`,
  `Typeahead`, and `useFieldA11y` inside a custom widget.
- `NowForm` or `NowFormProvider`, and the `NowFormActions`, `FormMessages`,
  `useFormActions`, and `useFormDirty` that read its state.

If you mix entries within a group, the consumer doesn't see the provider. A
`NowForm` from `@servicenow/nui-react/NowForm` ignores a `NowInstanceProvider`
from `@servicenow/nui-react`. Import every member of a group from the root barrel,
`@servicenow/nui-react`.

`@servicenow/nui-react` is the complete barrel. `@servicenow/nui-react/unstyled`
lacks `useGlideActions`, `useGlideDelete`, `UnknownFieldError`, `displayStringOf`,
`isDisplayMode`, `isEditable`, and `resolveInstanceUrl`. It also lacks the
`InstanceConfig`, `InstanceOptions`, `InstanceRequest`, `SnHttpClient`, and
`NowListColumnsChangeEvent` types, and the option and result types of
`useGlideActions` and `useGlideDelete`.

The styled barrel imports every component's CSS, whichever
components you use. A component's subpath imports only its own CSS.
