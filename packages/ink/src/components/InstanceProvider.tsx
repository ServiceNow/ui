/**
 * Configure which ServiceNow instance a subtree of Ink components talks to.
 *
 *     <InstanceProvider instance={{ httpClient: makeFetchClient(...) }}>
 *       <NowForm table="sys_user" sysId={sysId} />
 *     </InstanceProvider>
 */

import { createStableInstance, type InstanceOptions } from "@servicenow/ui-sdk";
import { createContext, type ReactNode, useContext, useState } from "react";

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
