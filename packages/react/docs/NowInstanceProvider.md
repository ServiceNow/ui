# NowInstanceProvider

Configure which ServiceNow instance a subtree of components talks to.

```ts
import { NowInstanceProvider } from "@servicenow/ui-react";
```

## When to use

- To connect to a different ServiceNow instance than the default (same-origin).
- To manage multiple instances on one page.
- To override authentication or transport for a specific component tree.

By default, components connect to the same origin with session cookie authentication
(`window.g_ck`). Use `NowInstanceProvider` to point a subtree at a different instance,
use token authentication, or supply a custom HTTP client.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/NowInstanceProvider.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/NowInstanceProvider.example.tsx -->
```tsx
import { NowInstanceProvider, NowList } from "@servicenow/ui-react";

export default function Example() {
	// Example instance configuration for a different ServiceNow instance
	const instanceB = {
		baseUrl: "https://dev12345.service-now.com",
		getAuthHeaders: async () => ({
			Authorization: `Bearer ${await getToken()}`,
		}),
	};

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
			{/* Uses built-in defaults (same origin) */}
			<section>
				<h3>Production Instance</h3>
				<NowList
					table="incident"
					columns={[
						{ field: "number", label: "Number" },
						{ field: "short_description", label: "Description" },
					]}
					defaultLimit={5}
				/>
			</section>

			{/* Scoped to instanceB */}
			<NowInstanceProvider instance={instanceB}>
				<section>
					<h3>Development Instance</h3>
					<NowList
						table="incident"
						columns={[
							{ field: "number", label: "Number" },
							{ field: "short_description", label: "Description" },
						]}
						defaultLimit={5}
					/>
				</section>
			</NowInstanceProvider>
		</div>
	);
}

// Mock token retrieval for demonstration
async function getToken() {
	return "example-token-12345";
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Props

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowInstanceProvider.props.generated.md) -->
<!-- The below content is automatically added from ./generated/NowInstanceProvider.props.generated.md -->
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `instance` | `InstanceOptions` | Yes | - | Instance configuration for this subtree. Inline objects and closures are safe — identity changes don't trigger refetches. |
| `children` | `React.ReactNode` | Yes | - |  |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowInstanceProvider.types.generated.md) -->
<!-- The below content is automatically added from ./generated/NowInstanceProvider.types.generated.md -->
_`NowInstanceProvider` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Instance options

The `instance` prop accepts an `InstanceOptions` object from `@servicenow/ui-sdk`.
Every field is optional:

| Field | Type | Description |
| --- | --- | --- |
| `baseUrl` | `string` | Instance URL or path prefix. Defaults to same origin. |
| `getAuthHeaders` | `(request: InstanceRequest) => Record<string, string> \| undefined \| Promise<Record<string, string> \| undefined>` | Auth headers per request. Called for each request, so a rotating token stays fresh. Wins over `getUserToken` on a header-name collision. |
| `getUserToken` | `() => string \| undefined \| Promise<string \| undefined>` | CSRF token, sent as `X-UserToken`. No default: when unset, no `X-UserToken` header is added (the default transport handles `g_ck` itself). Runs alongside `getAuthHeaders`. |
| `withCredentials` | `boolean` | Send cookies cross-origin. Needed for session-cookie auth against a different origin. Defaults to `false`. |
| `httpClient` | `SnHttpClient` | Custom HTTP transport. For separate cookie jars or interceptor stacks. |

## Behavior

- **Providers replace, they don't merge.** An inner provider replaces the outer config
  entirely — it doesn't inherit any fields.
- **Most identity changes don't refetch.** `baseUrl` and `withCredentials` are compared
  by value and the auth hooks by presence, so inline values and closures are safe.
  `httpClient` is compared by identity — memoize it, or every render triggers new requests.
- **Auth hooks run per request.** `getAuthHeaders` and `getUserToken` are called for
  each request and awaited, so a rotating token function always sees the latest value.

## Related

- [NowForm](./NowForm.md), [NowList](./NowList.md) — Components that respect the provider.
- All hooks (`useGlideForm`, `useGlideList`, `useGlideSubmit`, etc.) read from the
  nearest provider automatically.
