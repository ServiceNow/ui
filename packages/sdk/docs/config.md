# Glide Config

Source: `src/glide/config.ts`

Where instance requests go, and how they are authenticated.

The calls in `glide/api.ts` use instance-relative paths (`/api/now/graphql`,
…), which reach the instance as-is from a ServiceNow UI page. Anywhere else,
supply the base URL and auth via `<NowInstanceProvider>` (React) or by
passing `instance` options directly to core functions:

```ts
loadGlideForm('incident', sysId, {
  instance: {
    baseUrl: 'https://dev12345.service-now.com',
    // ...
  },
})
```

## Functions

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/config.functions.generated.md) -->
<!-- The below content is automatically added from ./generated/config.functions.generated.md -->
_`config` exports no functions._
<!-- The below content is automatically added from ./generated/config.functions.generated.md -->
<!-- MARKDOWN-AUTO-DOCS:END -->

## Types

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/config.types.generated.md) -->
<!-- The below content is automatically added from ./generated/config.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `HttpMethod` | `'GET' \| 'POST' \| 'PUT' \| 'DELETE' \| 'PATCH'` |  |
| `InstanceOptions` | `Partial<InstanceConfig>` | Instance configuration as a caller supplies it — every key optional. |

### `SnHttpClient`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `request` | `(url: string, method: HttpMethod, options: SnHttpRequestOptions) => Promise<any>` | Yes | - |  |

### `SnHttpRequestOptions`

Per-request options handed to the client.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `headers` | `Record<string, unknown>` | No | - |  |
| `params` | `Record<string, unknown>` | No | - |  |
| `data` | `unknown` | No | - |  |
| `withCredentials` | `boolean` | No | - | Send cookies cross-origin — `fetch`'s `credentials: 'include'`. |

### `InstanceRequest`

The request an auth hook is being asked to authenticate.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `path` | `string` | Yes | - | Instance-relative path, e.g. `/api/now/graphql`. |
| `url` | `string` | Yes | - | Where the request is actually going — `path` resolved against `baseUrl`. |
| `method` | `HttpMethod` | Yes | - |  |

### `InstanceConfig`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `baseUrl` | `string` | Yes | - | Prepended to every instance-relative path — an origin (`https://dev12345.service-now.com`) for a remote instance, or a relative prefix (`/sn-proxy`) for a proxy on the page's own origin. Trailing slashes are trimmed. Defaults to `""`, i.e. the page's own origin. |
| `getAuthHeaders` | `(request: InstanceRequest) => Record<string, string> \| undefined \| Promise<Record<string, string> \| undefined>` | No | - | Auth headers for one request, e.g. an `Authorization` bearer token. Called and awaited once per request, so a refreshed token takes effect on the next call. Wins over `getUserToken` on a collision; a header set at the call site wins over both. |
| `getUserToken` | `() => string \| undefined \| Promise<string \| undefined>` | No | - | The platform CSRF token, sent as `X-UserToken`. Set it where there's a session with the instance but no `window.g_ck` to read. Left unset, no `X-UserToken` header is added: the default transport reads `window.g_ck` and manages the token itself, including its refresh on a 401. |
| `withCredentials` | `boolean` | No | - | Send cookies cross-origin (`credentials: 'include'`), for an instance that authenticates by session cookie. Left unset, the transport keeps `fetch`'s `same-origin` default — a cross-origin `baseUrl` does not imply this, and a credentialed request fails against `Access-Control-Allow-Origin: *`. |
| `httpClient` | `SnHttpClient` | No | - | Transport for requests made with this configuration. Only needed when two instances can't share one client — separate cookie jars, say, or separate interceptor stacks. |

### `RequestOptions`

Instance configuration for a request.

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `instance` | `InstanceOptions` | No | - | Target a specific ServiceNow instance for this one call — base URL, auth, and/or HTTP client (see `InstanceConfig`). Every function that accepts `RequestOptions` accepts this. Omit it to use the default instance (same-origin, `window.g_ck`), or set it once app-wide via `<NowInstanceProvider>` instead of passing it to every call. |
<!-- The below content is automatically added from ./generated/config.types.generated.md -->
<!-- MARKDOWN-AUTO-DOCS:END -->
