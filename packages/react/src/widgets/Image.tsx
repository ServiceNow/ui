import {
	fetchAttachment,
	labelOf,
	type WidgetContext,
} from "@servicenow/ui-sdk";
import { useEffect, useState } from "react";
import { FieldWrapper } from "../components/unstyled/FieldWrapper";
import { useInstanceOptions } from "../components/unstyled/NowInstanceProvider";
import type { ReactWidget } from "../widget-types";

export const imageWidget: ReactWidget = (ctx) => <ImageField ctx={ctx} />;

function ImageField({ ctx }: { ctx: WidgetContext }) {
	const sysId = typeof ctx.value === "string" ? ctx.value : "";
	const src = useAttachmentUrl(sysId);
	return (
		<FieldWrapper ctx={ctx} modifier="image">
			{src ? (
				<img className="ds-form__image" src={src} alt={labelOf(ctx)} />
			) : (
				<div className="ds-form__fallback">—</div>
			)}
		</FieldWrapper>
	);
}

function useAttachmentUrl(sysId: string): string | undefined {
	const instance = useInstanceOptions();
	const [loaded, setLoaded] = useState<{ sysId: string; url: string }>();

	useEffect(() => {
		if (!sysId) return;
		let url: string | undefined;
		let cancelled = false;
		fetchAttachment(sysId, { instance }).then(
			(blob) => {
				if (cancelled) return;
				url = URL.createObjectURL(blob);
				setLoaded({ sysId, url });
			},
			() => {},
		);
		return () => {
			cancelled = true;
			if (url) URL.revokeObjectURL(url);
			setLoaded(undefined);
		};
	}, [sysId, instance]);

	return loaded?.sysId === sysId ? loaded.url : undefined;
}
