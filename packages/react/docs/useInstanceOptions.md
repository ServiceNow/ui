# useInstanceOptions

Returns the instance configuration from the nearest
[`NowInstanceProvider`](./NowInstanceProvider.md), or `undefined` without one.
Pass the result as `instance` to a `@servicenow/nui-core` call so your own
requests go where the surrounding components' requests go.

```ts
import { useInstanceOptions } from "@servicenow/ui-react";
```

```ts
function useInstanceOptions(): InstanceOptions | undefined;
```

## When to use

- In a custom hook or component that calls a core API directly (`loadGlideList`,
  `runDataLookup`, …), to target the same instance as the subtree.
- To branch on which instance is active, for example by its `baseUrl`.

The package's components and data hooks already call `useInstanceOptions`, so
they need nothing extra when imported from the same barrel as the provider.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/useInstanceOptions.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/useInstanceOptions.example.tsx -->
```tsx
import { NowInstanceProvider, useInstanceOptions } from "@servicenow/ui-react";
import { loadGlideList } from "@servicenow/ui-sdk";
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

		loadGlideList("incident", {
			query: "active=true",
			fields: ["sys_id"],
			limit: 1,
			instance,
		})
			.then((result) => {
				if (cancelled) return;
				if (result.total === undefined) setError("No count returned.");
				else setCount(result.total);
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

| Situation | Returns |
| --- | --- |
| No `NowInstanceProvider` above the caller | `undefined`. Core calls then use their defaults: same origin, `window.g_ck`. |
| Inside one or more providers | The nearest provider's configuration. Outer providers contribute nothing. |

Passing `undefined` as `instance` to a core call is valid, so you don't need to
branch on it.

## What the object contains

The hook returns the provider's memoized copy of its `instance` prop, not the prop
object itself:

- `baseUrl` is always a key, even when the prop left it out (its value is then
  `undefined`).
- `withCredentials` and `httpClient` are present only when the prop set them.
- `getAuthHeaders` and `getUserToken` are present only when the prop set them.
  They are wrapper functions that call the latest prop's hooks, so they never
  equal the functions you passed in.

See [NowInstanceProvider](./NowInstanceProvider.md#instance-options) for each
field's behavior.

## Identity and dependency lists

The returned object keeps its identity across re-renders. It changes only when
`baseUrl` or `withCredentials` changes value, `httpClient` changes identity, or an
auth hook is added or removed. Put it in a dependency list, as the example does,
and the effect re-runs only for a real instance change.

## Caveats

- In the published build, each subpath entry bundles its own copy of the
  provider's context. `useInstanceOptions` from `@servicenow/nui-react` reads only
  a provider imported from `@servicenow/nui-react`. Import both from the same
  entry.

## Related

- [NowInstanceProvider](./NowInstanceProvider.md): the provider that supplies the
  configuration.
