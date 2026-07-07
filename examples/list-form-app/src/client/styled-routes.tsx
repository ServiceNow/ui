/**
 * Styled routes using proto CSS (via component imports).
 *
 * Lazy-loaded from app.tsx so the CSS side effects from
 * @servicenow/react-components are only pulled in when
 * these routes are visited — keeping them isolated from
 * the DaisyUI-themed routes. The page bodies are shared with the DaisyUI tree
 * via createRoutePages (see routes.tsx); this module just supplies the styled
 * component set.
 */

import { Button } from "@servicenow/react-components/Button";
import { NowList } from "@servicenow/react-components/NowList";
import {
	NowFormActions,
	NowFormActionsProvider,
	NowSchemaForm,
} from "@servicenow/react-components/NowSchemaForm";
import { createRoutePages } from "./routes";

export const { ListPage, RecordPage, NewRecordPage } = createRoutePages({
	ui: {
		Button,
		NowList,
		NowSchemaForm,
		NowFormActions,
		NowFormActionsProvider,
	},
});
