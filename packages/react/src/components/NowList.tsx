import "../tokens.css";
import "./NowList.css";
import "./NowListFilters.css";
import "./NowListColumnSelector.css";

import {
	type NowListProps,
	NowList as UnstyledNowList,
} from "./unstyled/NowList";

export * from "./unstyled/NowList";

// The styled CSS animates the filter row open/closed, so `keepFilterRowMounted`
// defaults to `true` here (the unstyled build, which has no CSS to hide the
// row, defaults it to `false`). This local export takes precedence over the
// `NowList` from `export *` above.
export function NowList(props: NowListProps) {
	return (
		<UnstyledNowList
			{...props}
			keepFilterRowMounted={props.keepFilterRowMounted ?? true}
		/>
	);
}
