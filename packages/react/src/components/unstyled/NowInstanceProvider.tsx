/**
 * Which ServiceNow instance the components in a subtree talk to, for a page
 * showing data from more than one. Everything outside a provider uses core's
 * module-level configuration (`configureInstance`).
 *
 *     configureInstance({ baseUrl: instanceA })    // the page's default
 *
 *     <NowList table="incident" />                 // → instance A
 *
 *     <NowInstanceProvider instance={{ baseUrl: instanceB, getAuthHeaders: authB }}>
 *       <NowList table="incident" />               // → instance B
 *     </NowInstanceProvider>
 *
 * Components read the nearest provider, so nesting switches instances for the
 * inner subtree. Options replace the configuration they shadow instead of
 * layering onto it, so name the auth alongside the `baseUrl` even when an outer
 * scope has some. Switching the instance a provider names refetches its
 * subtree.
 */

import type { InstanceOptions } from "@servicenow/core-components";
import {
	createContext,
	type ReactNode,
	useContext,
	useMemo,
	useRef,
} from "react";

/** The nearest provider's options; `undefined` means core's own configuration. */
const InstanceContext = createContext<InstanceOptions | undefined>(undefined);

/**
 * The instance the calling component should talk to, ready to pass to a core
 * call (`loadGlideForm(table, sysId, options, instance)`). Referentially
 * stable, so it's safe in a dependency list.
 *
 * Also for consumer code that needs to reach the same instance as the
 * components around it.
 */
export function useInstanceOptions(): InstanceOptions | undefined {
	return useContext(InstanceContext);
}

export type NowInstanceProviderProps = {
	/**
	 * Where this subtree's requests go and how they authenticate — the same
	 * options `configureInstance` takes. Safe to write inline: a fresh object,
	 * or a fresh `getAuthHeaders` closure, on every render refetches nothing.
	 */
	instance: InstanceOptions;
	children: ReactNode;
};

/** Point a subtree at a specific instance. */
export function NowInstanceProvider({
	instance,
	children,
}: NowInstanceProviderProps) {
	// Keeps the current options reachable, so the delegates below call the
	// newest hooks rather than the ones from the render that built `value`.
	const latest = useRef(instance);
	latest.current = instance;

	// What identifies the instance: the addressing options by value, the auth
	// hooks by presence only (an inline closure is a new function every render),
	// and `httpClient` by identity.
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
