/**
 * Configure which ServiceNow instance a subtree of components talks to.
 *
 *     <NowList table="incident" />                 // uses defaults
 *
 *     <NowInstanceProvider instance={{ baseUrl: instanceB, getAuthHeaders: authB }}>
 *       <NowList table="incident" />               // uses instanceB
 *     </NowInstanceProvider>
 */

import type { InstanceOptions } from "@servicenow/ui-sdk";
import { type ReactNode, useContext, useMemo, useRef } from "react";
import { sharedContext } from "../../lib/shared";

/** Instance configuration from the nearest provider. */
const InstanceContext = sharedContext<InstanceOptions | undefined>(
	"Instance",
	undefined,
);

/**
 * The instance configuration from the nearest `<NowInstanceProvider>`, or
 * `undefined` when there is none. The object is the provider's memoized
 * copy, not the `instance` prop itself: its auth hooks delegate to the latest
 * prop's hooks. Its identity stays the same across re-renders until the
 * provider's instance changes, so it is safe in dependency lists.
 */
export function useInstanceOptions(): InstanceOptions | undefined {
	return useContext(InstanceContext);
}

export type NowInstanceProviderProps = {
	/**
	 * Instance configuration for this subtree. It replaces any outer
	 * provider's configuration. An inline object and inline auth closures are
	 * safe: consumers refetch only when `baseUrl` or `withCredentials` changes
	 * value, `httpClient` changes identity, or an auth hook is added or
	 * removed. Leave out `baseUrl` (or pass `""`) for same origin.
	 */
	instance: InstanceOptions;
	children: ReactNode;
};

/** Point a subtree at a specific instance. */
export function NowInstanceProvider({
	instance,
	children,
}: NowInstanceProviderProps) {
	// Keeps the current options reachable for the delegated closures below.
	const latest = useRef(instance);
	latest.current = instance;

	// Instance identity: addressing options by value, auth hooks by presence,
	// httpClient by identity.
	const { baseUrl, withCredentials, httpClient } = instance;
	const hasAuthHeaders = Boolean(instance.getAuthHeaders);
	const hasUserToken = Boolean(instance.getUserToken);

	const value = useMemo<InstanceOptions>(
		() => ({
			baseUrl,
			...(withCredentials === undefined ? {} : { withCredentials }),
			...(httpClient ? { httpClient } : {}),
			...(hasAuthHeaders
				? {
						getAuthHeaders: (request) =>
							latest.current.getAuthHeaders?.(request),
					}
				: {}),
			...(hasUserToken
				? { getUserToken: () => latest.current.getUserToken?.() }
				: {}),
		}),
		[baseUrl, withCredentials, httpClient, hasAuthHeaders, hasUserToken],
	);

	return (
		<InstanceContext.Provider value={value}>
			{children}
		</InstanceContext.Provider>
	);
}
