/**
 * Configure which ServiceNow instance a subtree of components talks to.
 *
 *     <NowList table="incident" />                 // uses defaults
 *
 *     <NowInstanceProvider instance={{ baseUrl: instanceB, getAuthHeaders: authB }}>
 *       <NowList table="incident" />               // uses instanceB
 *     </NowInstanceProvider>
 */

import { createStableInstance, type InstanceOptions } from "@servicenow/ui-sdk";
import { createContext, type ReactNode, useContext, useState } from "react";

/** Instance configuration from the nearest provider. */
const InstanceContext = createContext<InstanceOptions | undefined>(undefined);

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
	 * removed. Set `baseUrl` (`""` for same origin); without it every request
	 * throws a `TypeError`.
	 */
	instance: InstanceOptions;
	children: ReactNode;
};

/** Point a subtree at a specific instance. */
export function NowInstanceProvider({
	instance,
	children,
}: NowInstanceProviderProps) {
	// One holder per provider: the SDK keeps the value's identity stable and
	// delegates its auth hooks to the latest prop (see `createStableInstance`).
	const [stable] = useState(createStableInstance);
	const value = stable.resolve(instance);

	return (
		<InstanceContext.Provider value={value}>
			{children}
		</InstanceContext.Provider>
	);
}
