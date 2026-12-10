# `@servicenow/ui-ink`

[Ink](https://github.com/vadimdemedes/ink) (terminal) components for schema-driven ServiceNow table
forms and lists, built on [`@servicenow/ui-sdk`](../sdk/README.md).

## Install

This package isn't published to npm yet (it's `private` for now). Use it from this repository's
workspace, as [`examples/ink/user-profile-cli`](../../examples/ink/user-profile-cli/) does. Once it's
published, install it with:

```bash
npm install @servicenow/ui-ink ink react
```

Requires Node 22 or later.

## Use

```tsx
import { InstanceProvider, NowForm, NowList } from "@servicenow/ui-ink";

<InstanceProvider instance={{ httpClient }}>
	<NowList table="sys_user" />
	<NowForm table="sys_user" sysId={sysId} />
</InstanceProvider>;
```

The form fetches the schema and the record, and saves on submit. See
[`examples/ink/user-profile-cli`](../../examples/ink/user-profile-cli) for a complete CLI.
