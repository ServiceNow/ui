# Import paths (/ui/pr-preview/pr-330/docs/react/import-paths)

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

You can mix entries. A provider from one entry reaches the components and hooks
from any other, styled or unstyled. For example, a `NowList` from
`@servicenow/ui-react/NowList` uses the `NowInstanceProvider` from
`@servicenow/ui-react`.

`@servicenow/ui-react` is the complete barrel. `@servicenow/ui-react/unstyled`
lacks `useGlideActions`, `useGlideDelete`, `UnknownFieldError`, `displayStringOf`,
`isDisplayMode`, `isEditable`, and `resolveInstanceUrl`. It also lacks the
`InstanceConfig`, `InstanceOptions`, `InstanceRequest`, `SnHttpClient`, and
`NowListColumnsChangeEvent` types, and the option and result types of
`useGlideActions` and `useGlideDelete`.

The styled barrel imports every component's CSS, whichever
components you use. A component's subpath imports only its own CSS.