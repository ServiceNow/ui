import { type EffectCallback, useEffect } from "react";

export function useMountEffect(effect: EffectCallback) {
	// biome-ignore lint/correctness/useExhaustiveDependencies: runs once, on mount.
	useEffect(effect, []);
}
