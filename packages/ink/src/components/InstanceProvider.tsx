/**
 * Configure which ServiceNow instance a subtree of Ink components talks to.
 *
 *     <InstanceProvider instance={{ httpClient: makeFetchClient(...) }}>
 *       <NowForm table="sys_user" sysId={sysId} />
 *     </InstanceProvider>
 */

import type { InstanceOptions } from "@servicenow/core-components";
import {
	createContext,
	type ReactNode,
	useContext,
	useMemo,
	useRef,
} from "react";

/** Instance configuration from the nearest provider. */
const InstanceContext = createContext<InstanceOptions | undefined>(undefined);

/**
 * The instance configuration for the calling component. Returns `undefined`
 * when no provider is present. Referentially stable for dependency lists.
 */
export function useInstanceOptions(): InstanceOptions | undefined {
	return useContext(InstanceContext);
}

export type InstanceProviderProps = {
	/**
	 * Instance configuration for this subtree. Inline objects and closures
	 * are safe — identity changes don't trigger refetches.
	 */
	instance: InstanceOptions;
	children: ReactNode;
};

/** Point a subtree at a specific instance. */
export function InstanceProvider({
	instance,
	children,
}: InstanceProviderProps) {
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
