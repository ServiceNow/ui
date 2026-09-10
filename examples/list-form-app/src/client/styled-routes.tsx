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
} from "@servicenow/nui-react/AlertDialog";
import { Button } from "@servicenow/nui-react/Button";
import {
	NowForm,
	NowFormActions,
	NowFormProvider,
	useFormDirty,
} from "@servicenow/nui-react/NowForm";
import { NowList } from "@servicenow/nui-react/NowList";
import { createRoutePages } from "./routes";

export const { ListPage, RecordPage, NewRecordPage } = createRoutePages({
	ui: {
		Button,
		NowList,
		NowForm,
		NowFormActions,
		NowFormProvider,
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
