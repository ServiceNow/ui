import { useEffect, useState } from "react";

/** A flag that turns itself off `ms` after it's turned on. */
export function useResetAfter(ms: number) {
	const [on, setOn] = useState(false);

	useEffect(() => {
		if (!on) return;
		const timer = setTimeout(() => setOn(false), ms);
		return () => clearTimeout(timer);
	}, [on, ms]);

	return [on, setOn] as const;
}
