<div align="center">

<h1>ServiceNow UI</h1>

<p><strong>Schema-driven forms, lists, and components for ServiceNow apps. React today, other frameworks planned.</strong></p>

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![npm](https://img.shields.io/npm/v/@servicenow/ui-react.svg)](https://www.npmjs.com/package/@servicenow/ui-react)
[![TypeScript](https://img.shields.io/badge/types-TypeScript-3178c6.svg)](https://www.typescriptlang.org)

[Documentation](https://servicenow.github.io/ui/docs) ·
[Playground](https://servicenow.github.io/ui/playground) ·
[Examples](#examples)

</div>

---

ServiceNow UI is an open-source component library for building
[ServiceNow](https://www.servicenow.com) apps with the SDK. It is an option for
teams that have standardized on React, the first supported framework. It does
not replace Lux or any other UI framework on the ServiceNow AI Platform. Its
framework-neutral core reads ServiceNow schemas and data, and each client
framework gets its own adapter package built on the same components and
concepts.

Point a `<NowForm>` at a table and a `sys_id`, and it loads the form layout from
your instance, fetches the record, and renders the fields. When the user saves,
the write goes through the platform, so business rules, data policies, and ACLs
still decide what is stored. If the platform rejects a write or keeps only part
of it, the form shows the failure and your code can read the status. You can
also pass in your own [JSON Schema](https://json-schema.org) and data.

- **Shared concepts, many frameworks.** Every adapter offers the same
  components, such as `<NowForm>`, `<NowField>`, and `<NowList>`, with props
  and hooks that follow its framework's conventions. React is supported today,
  and more frameworks are planned.
- **Framework-neutral core.** Schema walkers, widget resolution, and Glide
  data loading live in `@servicenow/ui-sdk`. The adapters reuse the core, so
  they behave the same.
- **Built on Radix.** The base components (buttons, dialogs, menus, selects,
  and more) are built on
  [Radix primitives](https://www.radix-ui.com/primitives). They're accessible by default.
- **Table mode or your own schema.** Let one component handle the layout,
  data, validation, and save, or drive it with any JSON Schema data source.
- **Runs anywhere.** Use it inside a ServiceNow UI page, or host it in a
  standalone app that calls one or more instances.

## Frameworks

| Framework | Package | Status |
| --- | --- | --- |
| [React](https://react.dev) | [`@servicenow/ui-react`](./packages/react) | Available. [Get started](https://servicenow.github.io/ui/docs/react/getting-started). |
| Any other framework | [`@servicenow/ui-sdk`](./packages/sdk) | Use the core directly to build your own adapter. |

## How this differs from Lux

Lux and this library solve different parts of the build for different teams.

- **Choose this library** if you build with the SDK, have standardized on
  React, and want a published component library for record forms and lists.
- **Stay on Lux** if you are building on it. Nothing about your approach
  changes.

This library also works outside the instance. A standalone React app can pass an
instance URL and auth headers, and one page can show data from two instances.

## Current scope

Forms and lists cover the core cases. Related lists, UI policies, and the activity
stream are not included yet.

## Getting started

Follow the
[React getting started guide](https://servicenow.github.io/ui/docs/react/getting-started)
on the documentation site. It covers installation, setup, and your first
form. Guides for other frameworks come with their adapters when they ship.

## Architecture

```
@servicenow/ui-sdk        framework-neutral core: schemas, widgets, Glide data
        │
        ├── @servicenow/ui-react   React adapter + Radix components
        ├── @servicenow/ui-ink     Ink terminal adapter (in development; not published)
        └── (planned)              Vue, Svelte …
```

To add a framework, write a new adapter package on top of `@servicenow/ui-sdk`.
Model its components on the ones in the existing adapters.

## Documentation

The [documentation site](https://servicenow.github.io/ui/docs)
has guides, an API reference for every component and hook, and live examples,
organized by framework. The
[playground](https://servicenow.github.io/ui/playground) lets
you edit components in the browser.

For coding agents, see
[Build with AI](https://servicenow.github.io/ui/docs/react/ai-development). The
site also publishes [`llms.txt`](https://servicenow.github.io/ui/llms.txt) and
[`llms-full.txt`](https://servicenow.github.io/ui/llms-full.txt).

## Examples

| Example | Framework | What it shows |
| --- | --- | --- |
| [`list-form-app`](./examples/react/list-form-app/) | React | `<NowList>` and `<NowForm>` side by side in a [now-sdk](https://servicenow.github.io/sdk) app. |
| [`incident-manager-app`](./examples/react/incident-manager-app/) | React | An incident workflow built with table-mode forms. |
| [`user-profile-app`](./examples/react/user-profile-app/) | React | A user profile editor in a now-sdk app. |
| [`component-showcase-app`](./examples/react/component-showcase-app/) | React | The base components in a now-sdk app. |

## Contributing

We're not accepting outside contributions yet. Core team members can find
setup and development instructions in [`CONTRIBUTING.md`](./CONTRIBUTING.md).

## License

[MIT](./LICENSE) © ServiceNow, Inc.
