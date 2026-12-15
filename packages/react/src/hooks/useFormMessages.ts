/**
 * The message service behind a form's notifications — one instance per
 * `<NowForm>`. A React binding over the SDK's framework-free
 * `createFormMessages`, which holds every form-level message and decides
 * which placement each one belongs to.
 *
 * Publishers push with `set` (start a batch) and `add` (contribute to it).
 * Renderers pull with `messagesFor`, naming the placement they offer, and register
 * that placement so the service knows what exists.
 */

import {
	type FormMessagesService as CoreFormMessagesService,
	createFormMessages,
	type FormMessageOptions,
} from "@servicenow/ui-sdk";
import {
	useEffect,
	useLayoutEffect,
	useMemo,
	useState,
	useSyncExternalStore,
} from "react";

export {
	type BucketOptions,
	EMPTY_STATE,
	FALLBACK,
	type FormMessageEvent,
	type FormMessageOptions,
	type MessageBucket,
	type MessageInput,
	type MessageLevel,
	type MessageOperation,
	type MessagePlacement,
	type MessagesState,
	type PublishedMessage,
	partition,
	publish,
	removeFrom,
	resolvePlacement,
	unclaimedMessages,
	wantedPlacement,
} from "@servicenow/ui-sdk";

/**
 * The service as React consumers see it. Its identity changes whenever what
 * `messagesFor` returns may have, so a renderer re-renders off context alone.
 */
export type FormMessagesService = Pick<
	CoreFormMessagesService,
	"set" | "add" | "remove" | "dismiss" | "messagesFor" | "register"
>;

// `useLayoutEffect` warns during server rendering; nothing here needs to run
// there.
const useIsomorphicLayoutEffect =
	typeof window === "undefined" ? useEffect : useLayoutEffect;

export function useFormMessages(
	options: FormMessageOptions = {},
): FormMessagesService {
	const [service] = useState(() => createFormMessages(options));

	// Every commit, so an inline `options={{ … }}` literal is picked up without
	// re-creating the service. A layout effect rather than a render-time
	// assignment: a placement change notifies subscribers, which must not
	// happen mid-render. Publishes run in effects and handlers, after this.
	useIsomorphicLayoutEffect(() => {
		service.setOptions(options);
	});

	const snapshot = useSyncExternalStore(
		service.subscribe,
		service.getState,
		service.getState,
	);

	// Once the commit has settled — every renderer has had its effect-time
	// chance to register — so a placement that is merely mounting isn't
	// reported as missing. The service warns once per message.
	useEffect(() => {
		void snapshot;
		service.warnUnclaimed();
	}, [service, snapshot]);

	return useMemo(() => {
		void snapshot;
		return {
			set: service.set,
			add: service.add,
			remove: service.remove,
			dismiss: service.dismiss,
			register: service.register,
			messagesFor: (placement) => service.messagesFor(placement),
		};
	}, [service, snapshot]);
}
