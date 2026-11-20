# `@servicenow/nui-ink`

[Ink](https://github.com/vadimdemedes/ink) (terminal) components for schema-driven ServiceNow table
forms and lists, built on [`@servicenow/nui-core`](../core/README.md).

## Install

```bash
npm install @servicenow/nui-ink ink react
```

Requires Node 22 or later.

## Use

```tsx
import { InstanceProvider, NowForm, NowList } from "@servicenow/nui-ink";

<InstanceProvider instance={{ httpClient }}>
	<NowList table="sys_user" />
	<NowForm table="sys_user" sysId={sysId} />
</InstanceProvider>;
```

The form fetches the schema and the record, and saves on submit. See
[`examples/user-profile-cli`](../../examples/user-profile-cli) for a complete CLI.
