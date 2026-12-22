<div align="center">

<h1>@servicenow/ui-react</h1>

<p><strong>React forms, lists, and components for ServiceNow apps.</strong></p>

[Documentation](https://servicenow.github.io/ui/docs) ·
[Playground](https://servicenow.github.io/ui/playground)

</div>

---

`@servicenow/ui-react` is the React adapter for [ServiceNow UI](https://github.com/ServiceNow/ui), an open-source component library for building [ServiceNow](https://www.servicenow.com) apps with the SDK. It is an option for teams that have standardized on React, the first supported framework. It does not replace Lux or any other UI framework on the ServiceNow AI Platform. It requires React 19.2 or later and is built on [`@servicenow/ui-sdk`](https://www.npmjs.com/package/@servicenow/ui-sdk).

## Install

```bash
npm install @servicenow/ui-react
```

## Documentation

The [documentation site](https://servicenow.github.io/ui/docs) has the getting started guide, an API reference for every component and hook, and live examples. The Markdown sources are in [`docs/`](./docs/README.md).

New to the library? Start with the [quick start for apps](./docs/QuickStart.md). It
covers the imports, the components that most pages need, and the checks to do before
you finish. Coding agents can read [`AGENTS.md`](./AGENTS.md), which ships in the
package with the docs.

## How this differs from Lux

Lux and this library solve different parts of the build for different teams.

- **Choose this library** if you build with the SDK, have standardized on
  React, and want a published component library for record forms and lists.
- **Stay on Lux** if you are building on it. Nothing about your approach
  changes.

This library also works outside the instance. A standalone React app can pass an
instance URL and auth headers, and one page can show data from two instances.

## License

[MIT](https://github.com/ServiceNow/ui/blob/master/LICENSE) © ServiceNow, Inc.
