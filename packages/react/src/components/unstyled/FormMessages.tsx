/**
 * Renders whichever of the nearest form's messages belong in one slot.
 *
 *     <form>
 *       <FormMessages offers="top" />
 *       …fields…
 *       <FormMessages offers="bottom" />
 *     </form>
 *     <FormMessages offers="toast" />
 *
 * Each mount registers its slot with the service, so a bucket whose preferred
 * slot isn't mounted falls back rather than losing its messages. Renders
 * nothing when there's no form bound, or when no message resolved here.
 */

import { useEffect } from "react";
import type { MessageSlot } from "../../hooks/useFormMessages";
import { useFormMessagesService } from "./FormMessagesContext";
import { NotificationMessage, NotificationStack } from "./NotificationMessage";

/** A slot a renderer can actually offer. `'hidden'` is an absence, not a place. */
export type OfferedSlot = Exclude<MessageSlot, "hidden">;

export type FormMessagesProps = {
	/** Which slot this renderer offers. One renderer per slot per form. */
	offers: OfferedSlot;
	/** Extra class on the stack element. */
	className?: string;
};

export function FormMessages({ offers, className }: FormMessagesProps) {
	const service = useFormMessagesService();

	// Depend on `register`, not the service: registering changes the service's
	// identity, so keying this on `service` would re-register forever.
	const register = service?.register;
	useEffect(() => register?.(offers), [register, offers]);

	const messages = service?.messagesFor(offers);
	if (!messages?.length) return null;

	// Only a floating card obstructs content, so only it offers a way out.
	const dismissable = offers === "toast";

	return (
		<NotificationStack
			placement={dismissable ? "toast" : "inline"}
			{...(className ? { className } : {})}
		>
			{messages.map((message) => (
				<NotificationMessage
					key={message.id}
					level={message.level}
					{...(message.detail ? { detail: message.detail } : {})}
					{...(dismissable
						? { onDismiss: () => service?.dismiss(message.id) }
						: {})}
				>
					{message.text}
				</NotificationMessage>
			))}
		</NotificationStack>
	);
}
