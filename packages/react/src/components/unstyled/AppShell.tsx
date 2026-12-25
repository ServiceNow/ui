import { HamburgerMenuIcon } from "@radix-ui/react-icons";
import React from "react";
import { flushSync } from "react-dom";
import { cx } from "../../lib/cx";

type AppShellContextValue = {
	sidebarId: string;
	sidebarOpen: boolean;
	openSidebar: () => void;
	closeSidebar: (options?: { restoreFocus?: boolean }) => void;
	sidebarRef: React.RefObject<HTMLDivElement | null>;
	menuButtonRef: React.RefObject<HTMLButtonElement | null>;
};

// Each entry point bundles its own copy, so the context lives on a global symbol.
const CONTEXT_KEY = Symbol.for("@servicenow/ui-react/AppShellContext");
const contexts = globalThis as Record<
	symbol,
	React.Context<AppShellContextValue | null>
>;
contexts[CONTEXT_KEY] ??= React.createContext<AppShellContextValue | null>(
	null,
);
const AppShellContext = contexts[CONTEXT_KEY];

function useAppShell(part: string): AppShellContextValue {
	const context = React.useContext(AppShellContext);
	if (!context) throw new Error(`<${part}> must be inside <AppShell>.`);
	return context;
}

function isHidden(element: HTMLElement): boolean {
	// jsdom does not implement checkVisibility.
	return element.checkVisibility?.() === false;
}

function moveFocusOffHiddenControl(
	blurred: EventTarget,
	sidebar: HTMLElement | null,
	menuButton: HTMLElement | null,
) {
	if (!(blurred instanceof HTMLElement) || !isHidden(blurred)) return;
	if (sidebar?.contains(blurred)) menuButton?.focus();
	else if (blurred === menuButton) sidebar?.focus();
}

export function AppShell({
	className,
	children,
	...rest
}: React.HTMLAttributes<HTMLDivElement>) {
	const sidebarId = React.useId();
	const [sidebarOpen, setSidebarOpen] = React.useState(false);
	const sidebarRef = React.useRef<HTMLDivElement>(null);
	const menuButtonRef = React.useRef<HTMLButtonElement>(null);

	const context = React.useMemo<AppShellContextValue>(
		() => ({
			sidebarId,
			sidebarOpen,
			openSidebar: () => {
				flushSync(() => setSidebarOpen(true));
				sidebarRef.current?.focus();
			},
			closeSidebar: ({ restoreFocus = false } = {}) => {
				setSidebarOpen(false);
				if (restoreFocus && sidebarOpen) menuButtonRef.current?.focus();
			},
			sidebarRef,
			menuButtonRef,
		}),
		[sidebarId, sidebarOpen],
	);

	return (
		<AppShellContext.Provider value={context}>
			<div className={cx("ds-app-shell", className)} {...rest}>
				<div
					className="ds-app-shell__frame"
					data-sidebar-open={sidebarOpen || undefined}
					onBlur={(event) => {
						if (event.relatedTarget) return;
						moveFocusOffHiddenControl(
							event.target,
							sidebarRef.current,
							menuButtonRef.current,
						);
					}}
					onKeyDown={(event) => {
						if (event.key === "Escape" && !event.defaultPrevented) {
							context.closeSidebar({ restoreFocus: true });
						}
					}}
				>
					{children}
					<div
						className="ds-app-shell__scrim"
						aria-hidden
						onClick={() => context.closeSidebar({ restoreFocus: true })}
					/>
				</div>
			</div>
		</AppShellContext.Provider>
	);
}

export function AppShellSidebar({
	className,
	...rest
}: Omit<React.HTMLAttributes<HTMLDivElement>, "id">) {
	const { sidebarId, sidebarRef } = useAppShell("AppShellSidebar");
	return (
		<div
			tabIndex={-1}
			className={cx("ds-app-shell__sidebar", className)}
			{...rest}
			ref={sidebarRef}
			id={sidebarId}
		/>
	);
}

export function AppShellTitle({
	className,
	...rest
}: React.HTMLAttributes<HTMLDivElement>) {
	return <div className={cx("ds-app-shell__title", className)} {...rest} />;
}

export function AppShellNav({
	className,
	children,
	...rest
}: React.HTMLAttributes<HTMLElement>) {
	return (
		<nav className={cx("ds-app-shell__nav", className)} {...rest}>
			<ul className="ds-app-shell__nav-list">{children}</ul>
		</nav>
	);
}

export interface AppShellNavItemProps
	extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
	/** Mark the item as the current page; it renders `aria-current="page"`. */
	active?: boolean;
	/** Decorative icon before the label. */
	icon?: React.ReactNode;
}

export function AppShellNavItem({
	active = false,
	icon,
	className,
	children,
	onClick,
	...rest
}: AppShellNavItemProps) {
	const { closeSidebar, sidebarRef } = useAppShell("AppShellNavItem");
	return (
		<li className="ds-app-shell__nav-item">
			<a
				aria-current={active ? "page" : undefined}
				className={cx("ds-app-shell__nav-link", className)}
				onClick={(event) => {
					onClick?.(event);
					closeSidebar({
						restoreFocus: sidebarRef.current?.contains(document.activeElement),
					});
				}}
				{...rest}
			>
				{icon ? (
					<span className="ds-app-shell__nav-icon" aria-hidden>
						{icon}
					</span>
				) : null}
				{children}
			</a>
		</li>
	);
}

export function AppShellTopBar({
	className,
	...rest
}: React.HTMLAttributes<HTMLElement>) {
	return (
		<header className={cx("ds-app-shell__top-bar", className)} {...rest} />
	);
}

export function AppShellMenuButton({
	className,
	children,
	"aria-label": ariaLabel = "Menu",
	...rest
}: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type" | "onClick">) {
	const { sidebarId, sidebarOpen, openSidebar, closeSidebar, menuButtonRef } =
		useAppShell("AppShellMenuButton");
	return (
		<button
			ref={menuButtonRef}
			type="button"
			aria-label={ariaLabel}
			aria-controls={sidebarId}
			aria-expanded={sidebarOpen}
			className={cx("ds-app-shell__menu-button", className)}
			onClick={() => (sidebarOpen ? closeSidebar() : openSidebar())}
			{...rest}
		>
			{children ?? <HamburgerMenuIcon aria-hidden />}
		</button>
	);
}

export function AppShellContent({
	className,
	...rest
}: React.HTMLAttributes<HTMLElement>) {
	return <main className={cx("ds-app-shell__content", className)} {...rest} />;
}
