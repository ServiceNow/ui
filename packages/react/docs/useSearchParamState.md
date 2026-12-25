# useSearchParamState

Keeps one value in a query-string parameter, so a copied link and the Back
button restore the view. It works like `useState`, but the URL holds the value.

```ts
import { useSearchParamState } from "@servicenow/ui-react/hooks/useSearchParamState";
```

```ts
function useSearchParamState(
	key: string,
	defaultValue: string,
	options?: UseSearchParamStateOptions<string>,
): [string, SearchParamSetter<string>];

function useSearchParamState<T>(
	key: string,
	defaultValue: T,
	options: UseSearchParamStateOptions<T> & { parse: (raw: string) => T },
): [T, SearchParamSetter<T>];
```

## When to use

- To keep view state in the URL: the selected tab, date, floor, or filter.
- Instead of your own `URLSearchParams` and `history.replaceState` code.

Don't use it for form input or for data that changes on each keystroke. Each
change writes the URL.

## Basic usage

<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/useSearchParamState.example.tsx) -->
<!-- The below code snippet is automatically added from ../examples/useSearchParamState.example.tsx -->
```tsx
import { Button } from "@servicenow/ui-react/Button";
import { useSearchParamState } from "@servicenow/ui-react/hooks/useSearchParamState";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "@servicenow/ui-react/Tabs";

const parseFloor = (raw: string) => Number.parseInt(raw, 10) || 1;

export default function Example() {
	const [tab, setTab] = useSearchParamState("tab", "details");
	const [floor, setFloor] = useSearchParamState("floor", 1, {
		parse: parseFloor,
		history: "push",
	});

	return (
		<div style={{ display: "grid", gap: 16 }}>
			<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
				<Button
					size="sm"
					variant="secondary"
					disabled={floor <= 1}
					onClick={() => setFloor((current) => current - 1)}
				>
					Down
				</Button>
				<span>Floor {floor}</span>
				<Button
					size="sm"
					variant="secondary"
					onClick={() => setFloor((current) => current + 1)}
				>
					Up
				</Button>
			</div>

			<Tabs value={tab} onValueChange={setTab}>
				<TabsList>
					<TabsTrigger value="details">Details</TabsTrigger>
					<TabsTrigger value="bookings">Bookings</TabsTrigger>
				</TabsList>
				<TabsContent value="details">
					<p>Desks on floor {floor}.</p>
				</TabsContent>
				<TabsContent value="bookings">
					<p>Bookings on floor {floor}.</p>
				</TabsContent>
			</Tabs>
		</div>
	);
}
```
<!-- MARKDOWN-AUTO-DOCS:END -->

## Options

<!-- MARKDOWN-AUTO-DOCS:START (FILE:src=./generated/useSearchParamState.types.generated.md) -->
<!-- The below content is automatically added from ./generated/useSearchParamState.types.generated.md -->
| Type | Definition | Description |
| --- | --- | --- |
| `SearchParamSetter` | `(next: T \| (previous: T) => T) => void` | Takes a value, or an updater that gets the value the URL holds now. |

### `UseSearchParamStateOptions`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `parse` | `(raw: string) => T` | No | - | Turn the parameter text into a value. Without it, the value is the text. |
| `serialize` | `(value: T) => string` | No | `String` | Turn a value into the parameter text. |
| `history` | `'replace' \| 'push'` | No | `"replace"` | `"push"` adds a history entry for each change, so Back undoes it. |
<!-- MARKDOWN-AUTO-DOCS:END -->

## Behavior

| Situation | Result |
| --- | --- |
| The parameter is not in the URL | The hook returns `defaultValue`. |
| The parameter is in the URL | The hook returns `parse(raw)`. |
| You set a value | The hook writes `serialize(value)` to the parameter. It keeps all other parameters and the hash. |
| You set a value whose text equals the default's text | The hook removes the parameter. |
| You set the value that the URL already holds | The hook writes nothing and adds no history entry. |
| The user goes Back or Forward | The hook reads the URL again (`popstate`). |
| The server renders, or React hydrates | The hook returns `defaultValue`. After hydration, it reads the URL. |

The setter accepts a value or an updater function, like `useState`. An updater
gets the value that the URL holds at the time of the call. Two updaters in one
event both apply.

When one hook writes a parameter, each hook on the page that reads that parameter
re-renders. This also works when one component imports the hook from
`@servicenow/ui-react` and another from `@servicenow/ui-react/hooks/useSearchParamState`.

## Parse and serialize

The parameter is always text. For a type other than `string`, you must give
`parse`, or the call does not type-check. This includes a union of strings, such
as `"list" | "map"`. `serialize` defaults to `String(value)`, which is correct
for numbers and booleans.

Define `parse` and `serialize` outside the component. The hook recomputes the
value when their identity changes, and an object value then gets a new identity.

`parse` must accept any text, because a user can edit the URL. Return a fallback
for text that is not valid:

```ts
const parseFloor = (raw: string) => Number.parseInt(raw, 10) || 1;
```

## History

The default, `history: "replace"`, changes the current history entry. Back then
leaves the page. With `history: "push"`, each change adds an entry, so Back
returns to the previous value. Use `"push"` for a change that the user thinks of
as navigation, such as a new date or floor.

## Caveats

- The hook writes with the browser's `history` API. A client-side router that
  keeps its own location state does not see the change. With a router, use the
  router's own search-parameter hook.
- Each parameter holds one value. The hook reads the first value of a repeated
  parameter and writes one value.

## Related

- [Tabs](./Tabs.md): a controlled `Tabs` can take its `value` from this hook.
