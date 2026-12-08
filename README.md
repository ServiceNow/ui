<div align="center">

<h1>ServiceNow UI</h1>

<p><strong>Schema-driven forms, lists, and components for ServiceNow apps, in any client framework.</strong></p>

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
![Status: pre-release](https://img.shields.io/badge/status-pre--release-orange.svg)
[![TypeScript](https://img.shields.io/badge/types-TypeScript-3178c6.svg)](https://www.typescriptlang.org)

[Documentation](https://fuzzy-adventure-4z48n3m.pages.github.io/docs) ·
[Playground](https://fuzzy-adventure-4z48n3m.pages.github.io/playground) ·
[Examples](#examples)

</div>

---

ServiceNow UI is a component library for building
[ServiceNow](https://www.servicenow.com) apps. Its
framework-neutral core reads ServiceNow schemas and data. Each client framework
gets its own adapter package built on the same components and concepts.

Point a `<NowForm>` at a table and a `sys_id`, and it loads the form layout,
fetches the record, and saves your edits. You can also pass in your own
[JSON Schema](https://json-schema.org) and data.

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
| [React](https://react.dev) | [`@servicenow/ui-react`](./packages/react) | Available. [Get started](https://fuzzy-adventure-4z48n3m.pages.github.io/docs/react/getting-started). |
| Any other framework | [`@servicenow/ui-sdk`](./packages/sdk) | Use the core directly to build your own adapter. |

## Getting started

Follow the
[React getting started guide](https://fuzzy-adventure-4z48n3m.pages.github.io/docs/react/getting-started)
on the documentation site. It covers installation, setup, and your first
form. Guides for other frameworks will be added as their adapters ship.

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

The [documentation site](https://fuzzy-adventure-4z48n3m.pages.github.io/docs)
has guides, an API reference for every component and hook, and live examples,
organized by framework. The
[playground](https://fuzzy-adventure-4z48n3m.pages.github.io/playground) lets
you edit components in the browser.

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
