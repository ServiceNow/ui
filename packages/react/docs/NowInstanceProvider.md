# NowInstanceProvider

Sets which ServiceNow instance, auth and transport the components and hooks in a
subtree use. The provider is a React context provider: it renders only its
children and adds no DOM.

```ts
import { NowInstanceProvider } from "@servicenow/ui-react";
```

## When to use

- To connect to an instance on a different origin than the page.
- To use token auth (an `Authorization` header) instead of the page's session.
- To show data from more than one instance on one page.
- To supply a custom HTTP client for a subtree.

Without a provider, every request goes to the page's own origin through the
default transport, which sends `window.g_ck` (the session's CSRF token) as
`X-UserToken`. That is correct inside a ServiceNow UI page. To read the active
configuration in your own code, use [`useInstanceOptions`](./useInstanceOptions.md).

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
| `instance` | `InstanceOptions` | Yes | - | Instance configuration for this subtree. It replaces any outer provider's configuration. An inline object and inline auth closures are safe: consumers refetch only when `baseUrl` or `withCredentials` changes value, `httpClient` changes identity, or an auth hook is added or removed. Set `baseUrl` (`""` for same origin); without it every request throws a `TypeError`. |
| `children` | `React.ReactNode` | Yes | - |  |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/NowInstanceProvider.types.generated.md) -->
<!-- The below content is automatically added from ./generated/NowInstanceProvider.types.generated.md -->
_`NowInstanceProvider` exports no additional types._
<!-- MARKDOWN-AUTO-DOCS:END -->

## Instance options

The `instance` prop takes an `InstanceOptions` object from `@servicenow/ui-sdk`.
The type marks every field optional, but set `baseUrl` (see
[Caveats](#caveats)).

| Field | Type | Behavior |
| --- | --- | --- |
| `baseUrl` | `string` | Prepended to every instance-relative path. Use an origin (`https://dev12345.service-now.com`), a same-origin prefix (`/sn-proxy`), or `""` for the page's origin. Trailing slashes are trimmed. An absolute request URL passes through unchanged. |
| `getAuthHeaders` | `(request: InstanceRequest) => Record<string, string> \| undefined \| Promise<…>` | Called and awaited once per request with `{ path, url, method }`. Return headers such as `Authorization`. |
| `getUserToken` | `() => string \| undefined \| Promise<string \| undefined>` | Called and awaited once per request. A non-empty result is sent as `X-UserToken`. When unset, the provider adds no `X-UserToken`; the default transport sends `window.g_ck` itself. |
| `withCredentials` | `boolean` | `true` sends cookies cross-origin (`credentials: "include"`), for session-cookie auth against another origin. When unset, `fetch` keeps its `same-origin` default. |
| `httpClient` | `SnHttpClient` | Transport for this subtree's requests. It receives the resolved URL and headers. Use it for a separate cookie jar or interceptor stack. |

## Header precedence

Each request builds its headers in this order, and a later source wins on a name
collision:

1. `X-UserToken` from `getUserToken`.
2. The headers `getAuthHeaders` returns.
3. Headers the core call sets itself.

Both hooks run for every request, including requests sent through a custom
`httpClient`.

## Nested providers

The nearest provider wins, and its `instance` replaces the outer one completely.
An inner provider inherits no fields, so an outer `getAuthHeaders` never reaches a
different instance:

```tsx
<NowInstanceProvider instance={{ baseUrl: A, getAuthHeaders: authA }}>
	{/* Requests here: baseUrl A, with authA. */}
	<NowInstanceProvider instance={{ baseUrl: B }}>
		{/* Requests here: baseUrl B, no auth hooks. */}
	</NowInstanceProvider>
</NowInstanceProvider>
```

If the inner subtree needs the same auth, pass it again.

## Re-renders and refetching

The provider memoizes its context value. Consumers such as
[`useGlideList`](./useGlideList.md) refetch only when that value changes:

| Field | Compared by |
| --- | --- |
| `baseUrl`, `withCredentials` | value |
| `getAuthHeaders`, `getUserToken` | presence (set or unset) |
| `httpClient` | identity: memoize it, or every render refetches |

A new inline object or new closures on each render don't refetch. The context
value's auth hooks forward to the latest prop's hooks, so a rotated token takes
effect on the next request.

## Caveats

- If `instance` has no `baseUrl` key, every request throws a `TypeError`. The
  provider passes `baseUrl: undefined` through, and URL resolution calls
  `.replace` on it. Set `baseUrl: ""` for the page's own origin.
- In the published build, each subpath entry (`@servicenow/nui-react/NowForm`,
  `@servicenow/nui-react/hooks/useGlideList`, …) bundles its own copy of the
  provider's context. A provider imported from `@servicenow/nui-react` doesn't
  reach a component or hook imported from a subpath entry. Import the provider and
  every component and hook that must see it from one barrel: `@servicenow/nui-react`,
  or `@servicenow/nui-react/unstyled` for unstyled components.
- The default transport is one shared client, created on the first request that
  has no `httpClient`. Its built-in `X-UserToken` comes from that first request's
  `getUserToken`, or from `window.g_ck`, and every later default-transport
  request reuses it. If subtrees need different CSRF tokens, give each its own
  `httpClient`.

## Related

- [`useInstanceOptions`](./useInstanceOptions.md): read the active configuration.
- [NowForm](./NowForm.md), [NowList](./NowList.md) and every data hook
  (`useGlideForm`, `useGlideList`, `useGlideSubmit`, `useReferenceLookup`, …)
  read the nearest provider.
