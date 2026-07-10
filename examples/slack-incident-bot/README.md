# slack-incident-bot

Slack bot demo of [`@servicenow/slack-components`](../../packages/slack) —
list, create, and edit incidents without leaving Slack. The Slack mirror of
`user-profile-cli` (Ink) and the browser example apps.

`/incidents` posts the open incident list (newest-updated first) with a
**➕ New Incident** button, a **🔄 Refresh** button, and a **View / Edit**
button on each row. The New/Edit buttons open a schema-driven modal (built
by `buildSchemaView`) — the row button pre-fills it from that record's
current values. Submitting either creates or saves the incident in
ServiceNow (`insertRecord` / `updateRecord`) and posts a confirmation back to
the channel via the interaction's `response_url`. Refresh re-fetches the
list and replaces the message in place (also via `response_url`, since
`chat.update` can't target an ephemeral message).

## Set up a Slack app

1. Create an app at [api.slack.com/apps](https://api.slack.com/apps) →
   "From scratch".
2. **Socket Mode** — under _Settings → Socket Mode_, turn it on. This lets
   the bot run locally with no public URL/ngrok tunnel.
3. **App-Level Token** — under _Settings → Basic Information → App-Level
   Tokens_, generate one with the `connections:write` scope. This is your
   `SLACK_APP_TOKEN` (`xapp-...`) and add it to a .env file in this project
   ```txt
   SLACK_APP_TOKEN=xapp...
   ```
4. **Bot Token Scopes** — under _Features → OAuth & Permissions_, add:
   - `commands` (slash commands)
   - `chat:write`
5. **Slash Command** — under _Features → Slash Commands_, create `/incidents`
   (Socket Mode doesn't use the Request URL field, but Slack still requires
   one to be filled in — any placeholder works).
6. **Interactivity** — under _Features → Interactivity & Shortcuts_, turn it
   on (Socket Mode again means no Request URL is actually hit).
7. Install the app to your workspace _Install App → Select Instance_ , then copy the **Bot User OAuth Token**
   from _OAuth & Permissions_ — this is your `SLACK_BOT_TOKEN` (`xoxb-...`).
   Add it to your `.env` file
   ```txt
   SLACK_BOT_TOKEN=xoxb-...
   ```

## Set up ServiceNow

Add an instance credential with now-sdk, same as `user-profile-cli`:

```bash
now-sdk auth --add <your-instance>
```

`caller_id` is mandatory on a stock incident form but is a reference field,
which the Slack widget catalog doesn't support yet — so it's left out of the
modal. Optionally set `SN_DEFAULT_CALLER_SYS_ID` to a `sys_user` `sys_id` to
have every incident this bot creates use it as the caller (editing an
existing incident leaves its caller untouched). Left unset, `caller_id` is
simply omitted from the create request — fine for a demo, but your instance
may reject the insert if it strictly enforces the field as mandatory.

## Run

```bash
pnpm install
pnpm build     # core + slack-components, then this app

export SLACK_BOT_TOKEN=xoxb-...
export SLACK_APP_TOKEN=xapp-...
# export SN_DEFAULT_CALLER_SYS_ID=<sys_user sys_id>   # optional — see above
# export SN_ALIAS=dev   # optional — a specific now-sdk credential alias

pnpm --filter slack-incident-bot start
```

For a dev loop that rebuilds and restarts on save, run these in two
terminals:

```bash
pnpm --filter slack-incident-bot dev          # tsup --watch
pnpm --filter slack-incident-bot start:watch  # node --watch, restarts on rebuild
```

Then in Slack: `/incidents` in any channel the bot is in.

## Files

| File                   | What it does                                                                                             |
| ---------------------- | -------------------------------------------------------------------------------------------------------- |
| `src/app.ts`           | Entry point — Bolt `App` in Socket Mode, slash command + button listeners, `registerNowSchemaForm` wiring |
| `src/incidentForm.ts`  | Schema derived from ServiceNow's incident form layout via `loadGlideForm` (narrowed to a Slack-widget-friendly subset); registers "New Incident" (`insertRecord`) and "Edit Incident" (`updateRecord`) |
| `src/listIncidents.ts` | Fetches active incidents via `loadGlideList` and renders them as Block Kit blocks with a per-row edit button |
| `src/connect.ts`       | now-sdk credential → `setHttpClient` wiring (same approach as `user-profile-cli`)                        |
