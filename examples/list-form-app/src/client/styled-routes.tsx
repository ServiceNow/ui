/**
 * Styled routes using proto CSS (via component imports).
 *
 * The page bodies are shared with the DaisyUI tree via createRoutePages (see
 * routes.tsx); this module just supplies the styled component set.
 */

import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogTitle,
} from "@servicenow/react-components/AlertDialog";
import { Button } from "@servicenow/react-components/Button";
import {
	NowForm,
	NowFormActions,
	NowFormActionsProvider,
	NowFormDirtyProvider,
	useFormDirty,
} from "@servicenow/react-components/NowForm";
import { NowList } from "@servicenow/react-components/NowList";
import { createRoutePages } from "./routes";

export const { ListPage, RecordPage, NewRecordPage } = createRoutePages({
	ui: {
		Button,
		NowList,
		NowForm,
		NowFormActions,
		NowFormActionsProvider,
		NowFormDirtyProvider,
		AlertDialog,
		AlertDialogContent,
		AlertDialogTitle,
		AlertDialogDescription,
		AlertDialogFooter,
		AlertDialogCancel,
		AlertDialogAction,
		useFormDirty,
	},
});
