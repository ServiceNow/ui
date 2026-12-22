import React from "react";

type AutoFocusHandler = (event: Event) => void;

interface AutoFocusHandlers {
	onOpenAutoFocus?: AutoFocusHandler;
	onCloseAutoFocus?: AutoFocusHandler;
}

function isFocusLost() {
	return (
		document.activeElement === null || document.activeElement === document.body
	);
}

export function useFocusReturnToOpener({
	onOpenAutoFocus,
	onCloseAutoFocus,
}: AutoFocusHandlers): Required<AutoFocusHandlers> {
	const openerRef = React.useRef<HTMLElement | null>(null);

	function handleOpenAutoFocus(event: Event) {
		const opener = document.activeElement;
		openerRef.current =
			opener instanceof HTMLElement && opener !== document.body ? opener : null;
		onOpenAutoFocus?.(event);
	}

	function handleCloseAutoFocus(event: Event) {
		const opener = openerRef.current;
		openerRef.current = null;
		onCloseAutoFocus?.(event);
		if (event.defaultPrevented || !opener?.isConnected || !isFocusLost()) {
			return;
		}
		opener.focus();
		if (document.activeElement === opener) event.preventDefault();
	}

	return {
		onOpenAutoFocus: handleOpenAutoFocus,
		onCloseAutoFocus: handleCloseAutoFocus,
	};
}
