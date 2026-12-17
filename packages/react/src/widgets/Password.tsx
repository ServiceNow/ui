import {
	isDisabled,
	isReadOnly,
	placeholderOf,
	type WidgetContext,
} from "@servicenow/ui-sdk";
import { useState } from "react";
import { FieldWrapper } from "../components/unstyled/FieldWrapper";
import { Input } from "../components/unstyled/Input";
import type { ReactWidget } from "../widget-types";

function PasswordField({ ctx }: { ctx: WidgetContext }) {
	const [editing, setEditing] = useState(false);
	const readOnly = isReadOnly(ctx);
	const typed = (ctx.value as string | undefined) ?? "";
	const storedSecretMask =
		!typed && (readOnly || !editing) ? ctx.displayValue || "" : "";

	return (
		<FieldWrapper ctx={ctx}>
			<Input
				type="password"
				name={ctx.name}
				autoComplete="new-password"
				value={storedSecretMask || typed}
				onChange={(e) => ctx.setValue(e.target.value)}
				onFocus={() => setEditing(true)}
				onBlur={() => setEditing(false)}
				required={ctx.required || undefined}
				readOnly={readOnly || undefined}
				disabled={isDisabled(ctx) || undefined}
				placeholder={placeholderOf(ctx)}
			/>
		</FieldWrapper>
	);
}

export const passwordWidget: ReactWidget = (ctx) => <PasswordField ctx={ctx} />;
