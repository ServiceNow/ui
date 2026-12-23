/**
 * React-flavored widget contract.
 *
 * A widget is a function from WidgetContext → ReactNode. It need not
 * be a React component (with a stable identity): a plain function is
 * enough, which lets adapters inline tiny widgets without ceremony.
 */

import type { WidgetContext } from "@servicenow/ui-sdk";
import type { ReactNode } from "react";

export type ReactWidget = (ctx: WidgetContext) => ReactNode;
