# How `<NowSchemaForm>` renders

What you write, what the form does with it, what the user sees.

```
  ┌─────────────────────┐         ┌──────────────────────────┐         ┌──────────────────────┐
  │ code                │         │ NowSchemaForm            │         │ page                 │
  ├─────────────────────┤         ├──────────────────────────┤         ├──────────────────────┤
  │ <NowSchemaForm      │         │ read schema + ui         │         │ Short description    │
  │   schema={schema}   │         │ collect children         │         │ ┌────────────────┐   │
  │   ui={ui}           │         │ pick fields              │         │ │ email is down  │   │
  │   data={data}       │         │                          │         │ └────────────────┘   │
  │   onChange={…}      │  ─────► │ for each field:          │  ─────► │                      │
  │   onSubmit={…}>     │         │   resolve UI hints       │         │ ☑ Active             │
  │                     │         │   pick a widget:         │         │                      │
  │   <NowSchemaField   │         │                          │         │ Priority             │
  │     name="priority" │         │     string   → input     │         │  ○ Critical          │
  │     widget="radio"  │         │     boolean  → checkbox  │         │  ● High              │
  │   />                │         │     number   → input     │         │  ○ Low               │
  │                     │         │     select   → select    │         │                      │
  │ </NowSchemaForm>    │         │     radio    → fieldset  │         │ Due date             │
  │                     │         │     date     → input     │         │ ┌────────────────┐   │
  │                     │         │     reference → display  │         │ │ 2026-06-15     │   │
  │                     │         │     fallback             │         │ └────────────────┘   │
  │                     │         │                          │         │                      │
  │                     │         │ or call render(ctx)      │         │  [ Save ]            │
  └─────────────────────┘         └──────────────────────────┘         └──────────────────────┘
            ▲                                                                       │
            │                                                                       │
            └── onChange(data) / onSubmit(data) ◄──── ctx.setValue / click ─────────┘
                                            (user edits / submits)
```
