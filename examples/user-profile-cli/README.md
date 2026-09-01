# instance-cli

Terminal demo of [`@servicenow/ink-components`](../../packages/ink) — the
Ink front end for schema-driven ServiceNow forms. Browse a table with
`<NowList>`, open a row, and edit it in `<NowForm>`.

## Run

```bash
pnpm install                              # workspace deps
pnpm build                                # core + ink, then this CLI
pnpm --filter user-profile-cli start      # launch

# or install the bin globally:
pnpm --filter user-profile-cli link --global
instance-cli
```

On launch it connects to your instance via **now-sdk's stored credentials**
(added with `now-sdk auth`), lists the table's records, and opens a row into
the form — fetching schema + record over GraphQL and saving via the Glide
record API.

### Flags

```bash
instance-cli --table incident      # any table (default: sys_user)
instance-cli --sys-id <sys_id>     # deep-link straight into a record
instance-cli --alias dev           # a named now-sdk credential
instance-cli --offline             # skip the instance (read-only sample)
```

## Keys

**List**

| Key | Action |
|---|---|
| ↑ / ↓ | Move the row cursor |
| ← / → | Previous / next page |
| Enter | Open the highlighted record |
| `s` | Sort mode — ← / → pick a column, Enter toggles asc/desc, Esc exits |
| `p` | Page-size mode — ← / → adjust, Enter applies, Esc cancels |
| Esc / `q` | Quit |

**Form** — *navigate* to highlight a field (`❯`), Enter to *edit* (`✎`), Esc
to stop editing.

| Key | Action |
|---|---|
| ↑ / ↓ | Move the highlight (the view scrolls to follow) |
| Tab / Shift+Tab | Step through fields, tabs, and the Save button |
| ← / → | Move between columns / switch tabs / change a select·radio·boolean |
| Enter | Edit the field — or, on `[ Save ]`, submit |
| **Ctrl+S** | Save from anywhere (same as the Save button) |
| (type) | Edit the active text field; on a reference, search the instance |
| Esc | Stop editing — or, when not editing, back to the list |

A status line at the top shows dirty / saving / saved state. After a save the
form re-fetches, so server-recalculated fields show their new values.

**Reference fields** are an interactive typeahead in table mode: Enter to open,
type to search (a leading `*` means "contains"), ↑/↓ to choose, Enter to select.
In `--offline` mode they render read-only.

## Connection

The browser gets auth for free (session cookie + `window.g_ck`); a Node CLI
doesn't, so [`src/connect.ts`](./src/connect.ts) reads now-sdk's stored
credentials, logs in for a cookie jar + `X-UserToken`, and returns instance
options — a base URL, auth headers, and a `fetch` client — for
`<InstanceProvider instance={...}>`. From there `<NowForm table sysId>`
works exactly as in the browser. `--offline` feeds a bundled sample instead
(see [`src/sample.ts`](./src/sample.ts)).
