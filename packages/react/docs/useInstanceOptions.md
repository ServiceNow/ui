# useInstanceOptions

Read the instance configuration from the nearest `NowInstanceProvider`.

```ts
import { useInstanceOptions } from "@servicenow/nui-react";
```

## When to use

- To inspect the current instance configuration in a custom component.
- To conditionally render based on which instance is active.
- To log or debug instance settings.

Most components and hooks don't need this — they already read from the provider
automatically. Use this hook when you're building something that needs to behave
differently depending on the instance configuration.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/useInstanceOptions.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/useInstanceOptions.example.tsx -->
```tsx
import { fetchRecordList } from "@servicenow/nui-core";
import { NowInstanceProvider, useInstanceOptions } from "@servicenow/nui-react";
import { useEffect, useState } from "react";

/**
 * Custom hook that fetches incidents from whichever instance is active.
 * Demonstrates passing instance options from the provider to a core API.
 */
function useIncidentCount() {
	const instance = useInstanceOptions();
	const [count, setCount] = useState<number | null>(null);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		let cancelled = false;
		setCount(null);
		setError(null);

		// Pass the instance from the provider to the core API call
		fetchRecordList({
			table: "incident",
			query: "active=true",
			fields: ["sys_id"],
			limit: 1,
			instance,
		})
			.then((result) => {
				if (!cancelled) setCount(result.total);
			})
			.catch((e: unknown) => {
				if (!cancelled) setError(e instanceof Error ? e.message : String(e));
			});

		return () => {
			cancelled = true;
		};
	}, [instance]);

	return { count, error };
}

function IncidentCounter({ label }: { label: string }) {
	const { count, error } = useIncidentCount();

	return (
		<div
			style={{
				padding: 12,
				border: "1px solid var(--ds-border-subtle)",
				borderRadius: 12,
			}}
		>
			<h4>{label}</h4>
			{error ? (
				<p style={{ color: "red" }}>Error: {error}</p>
			) : count === null ? (
				<p>Loading...</p>
			) : (
				<p>
					<strong>{count}</strong> active incidents
				</p>
			)}
		</div>
	);
}

export default function Example() {
	const devInstance = {
		baseUrl: "https://dev12345.service-now.com",
		getAuthHeaders: async () => ({
			Authorization: "Bearer dev-token",
		}),
	};

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
			<IncidentCounter label="Production Instance" />

			<NowInstanceProvider instance={devInstance}>
				<IncidentCounter label="Development Instance" />
			</NowInstanceProvider>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Return value

Returns `InstanceOptions | undefined`:

- `undefined` when no `NowInstanceProvider` is present (components use built-in defaults).
- An `InstanceOptions` object when inside a provider.

The returned value is **referentially stable** — it doesn't change identity on every
render. Safe to use in dependency arrays.

## Instance options shape

See [NowInstanceProvider](./NowInstanceProvider.md#instance-options) for the full
`InstanceOptions` type definition.

## Related

- [NowInstanceProvider](./NowInstanceProvider.md) — The provider that supplies the config.
- All hooks (`useGlideForm`, `useGlideList`, etc.) call this internally.
