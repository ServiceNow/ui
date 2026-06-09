/**
 * React-flavored widget contract.
 *
 * A widget is a function from WidgetContext → ReactNode. We don't require
 * it to be a React component (with a stable identity) — a plain function
 * is enough, which lets adapters inline tiny widgets without ceremony.
 */

import type { ReactNode } from "react";
import type { WidgetContext } from "@servicenow/now-schema-ui-core";

export type ReactWidget = (ctx: WidgetContext) => ReactNode;
