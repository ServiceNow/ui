# `expense-claim-app`

A now-sdk app built to demonstrate what
[`@servicenow/react-components`](../../packages/react/) does when the **server**
rejects or rewrites a save — business rules, ACLs, and the cases the library
documents as unreachable.

Unlike the other examples, this one ships its own table (`x_1234_expense_claim`),
a role, ACLs, business rules, and demo rows, so every case can be triggered on a
fresh install without touching a platform table.

> **Installing this app puts live business rules and ACLs on its own table, and
> creates a role.** Nothing on a platform table is modified. Install on a
> development instance.

## The page

One UI page, `x_1234_expense_claims.do`, with a single `?sys_id=` query param:

| URL | View |
|---|---|
| `x_1234_expense_claims.do` | `<NowList>` of all claims |
| `…?sys_id=<sys_id>` | `<NowForm>` for that claim |
| `…?sys_id=-1` | `<NowForm>` for a new claim |

Clicking a row pushes the param; **All claims** clears it. Navigation goes
through `pushState`, so browser Back and Forward work and any view can be linked
to directly.

Both views are table mode, so the whole read and write path is the library's —
there's no hand-rolled persistence in this app. The header carries a live
**Show server detail** switch, which is the `showServerDetail` prop.

## The table

Field types are chosen to cover what the form has to render *and* what the write
path has to reconcile:

| Field | Type | Why it's here |
|---|---|---|
| `number` | String, auto-numbered from EXP0001009 | Read-only display field. Seed rows set it explicitly (EXP0001001–EXP0001008) — `Record` applies no platform defaults, so auto-number never fires for demo data |
| `employee` | Reference → `sys_user` | References echo as `{link, value}` on write |
| `category`, `status` | Choice | Renders as a dropdown; badges in the list |
| `amount` | Float (scale 2) | The server stores `1.5` for a submitted `"1.50"` |
| `reimbursable` | Float, read-only | Derived by a rule — must not read as discarded input |
| `spent_on` | Date | The date widget submits `2026-08-19` |
| `submitted_at` | Date/time | The widget submits `2026-08-19T10:30`; the server stores `:00` seconds |
| `approved` | Boolean | Coerced to a JS boolean in form data |
| `receipt_url` | URL | |
| `justification` | Multi-line text | Also the field the demo markers live in |
| `review_notes` | Journal input | Writes succeed but the column reads back empty |

## Cases

Most rules are armed by the **Justification** starting with a marker, so an
ordinary claim is untouched and one case can't interfere with another. Rules and
their markers are documented per-case in
[`claim-rules.now.ts`](./src/fluent/business-rules/claim-rules.now.ts).

**Reported by the form:**

| Marker | Case |
|---|---|
| `BLOCK` | A rule aborts the save — the reason is shown and edits are kept |
| `NODELETE` | A rule aborts the delete — the record stays |
| `REWRITE` | HTTP 200, but a rule replaced what you typed — reported as a partial save |
| *(none)* | `reimbursable` is recalculated every save and deliberately **not** reported |
| *(none)* | An ACL denial, via impersonation — see below |

**Documented limits, staged so you can show they don't surface:**

| Marker | Limit |
|---|---|
| `FIELDERR` | A rule's per-field `setError`. The abort is reported; the field message can't be — the write API reads `getError()` before `update()` runs |
| `SESSIONMSG` | `gs.addInfoMessage` on a successful save. Real, but no endpoint drains it |
| `ASYNC` | An async rule writes after the response was sent. No push channel |
| *(none)* | A query rule hides `training` claims from non-reviewers — the list simply comes back smaller |

## Security

Read, write, and create are open to any authenticated user. Two rules require
`x_1234_expense.reviewer`, and they surface differently:

| Rule | How it surfaces |
|---|---|
| **delete** | Refused server-side → `kind: 'acl'` and the friendly message |
| **`amount` over 1000** | That one field renders **read-only**, not an error |

`adminOverrides` is left on, so an admin passes; demo by impersonating a user
**without** the role, which makes the denial genuine rather than staged.

**Why write isn't role-gated, and why the amount rule can't refuse a save.** Both
follow from one thing: the platform decides field writability at form-load time and
reports it in the layout, so an ACL whose decision depends only on data present at
load surfaces as read-only rather than as an error — the same evaluation grays the
field before anything can be submitted. A blanket write-denying ACL therefore grays
the *whole* form (correct, but it demos nothing), and the `amount` script ACL, which
is evaluated against the **stored** value, cannot refuse a submit that raises the
amount past the limit. Measured: saving 5000 on a 420 claim as a non-reviewer
succeeds, and the field is read-only on the next load.

A save-time `kind: 'acl'` needs a decision the form could not have pre-computed:
a different operation (delete), or record state that changed after the form was
loaded — the stale-form case.

## Run

From the workspace root:

```bash
pnpm install
pnpm build
pnpm --filter expense-claim-app dev
```

## Deploy

```bash
pnpm --filter expense-claim-app build
pnpm --filter expense-claim-app deploy
```

Then open `x_1234_expense_claims.do`.

The scope is `x_1234_expense`, matching the `1234` vendor prefix of the instance
this was built against. On an instance with a different prefix, change `scope` in
`now.config.json` and the `x_1234_` prefixes in `src/fluent/` to match.

Demo rows install as demo data and set `employee` to the stock System
Administrator sys_id. Who the employee is doesn't matter to any case; reassign one
in the form if you want to show the reference picker.

## Typecheck

```bash
pnpm --filter expense-claim-app typecheck
```

The app-level [`tsconfig.json`](./tsconfig.json) covers all of `src/` and the root
`pnpm typecheck` picks it up. It sits alongside the two configs the SDK scaffolds
under `src/` (`client`, `server`), which cover different targets for the build —
`now.config.json` points the build at `src/server/tsconfig.json`, and neither
includes the Fluent `*.now.ts` files.
