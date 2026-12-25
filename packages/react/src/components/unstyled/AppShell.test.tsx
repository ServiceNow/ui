import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
	AppShell,
	AppShellContent,
	AppShellMenuButton,
	AppShellNav,
	AppShellNavItem,
	AppShellSidebar,
	AppShellTitle,
	AppShellTopBar,
} from "./AppShell";

function Shell({ onHomeClick }: { onHomeClick?: () => void }) {
	return (
		<AppShell>
			<AppShellSidebar>
				<AppShellTitle>Hot desking</AppShellTitle>
				<AppShellNav aria-label="Main">
					<AppShellNavItem href="#home" active onClick={onHomeClick}>
						Home
					</AppShellNavItem>
					<AppShellNavItem href="#bookings">My bookings</AppShellNavItem>
				</AppShellNav>
			</AppShellSidebar>
			<AppShellTopBar>
				<AppShellMenuButton />
			</AppShellTopBar>
			<AppShellContent>Page</AppShellContent>
		</AppShell>
	);
}

function frameOf(element: HTMLElement) {
	const frame = element.closest(".ds-app-shell__frame");
	expect(frame).not.toBeNull();
	return frame as HTMLElement;
}

describe("AppShell", () => {
	it("renders navigation, banner and main landmarks", () => {
		render(<Shell />);

		expect(screen.getByRole("navigation", { name: "Main" })).toBeVisible();
		expect(screen.getByRole("banner")).toBeVisible();
		expect(screen.getByRole("main")).toHaveTextContent("Page");
	});

	it("marks the active item as the current page", () => {
		render(<Shell />);

		expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
			"aria-current",
			"page",
		);
		expect(
			screen.getByRole("link", { name: "My bookings" }),
		).not.toHaveAttribute("aria-current");
	});

	it("opens the sidebar from the menu button and moves focus into it", async () => {
		render(<Shell />);
		const menu = screen.getByRole("button", { name: "Menu" });
		const sidebar = document.getElementById(
			menu.getAttribute("aria-controls") ?? "",
		);
		expect(sidebar).not.toBeNull();
		expect(menu).toHaveAttribute("aria-expanded", "false");

		await userEvent.click(menu);

		expect(menu).toHaveAttribute("aria-expanded", "true");
		expect(frameOf(menu)).toHaveAttribute("data-sidebar-open");
		expect(sidebar).toHaveFocus();
	});

	it("closes the sidebar on Escape and returns focus to the menu button", async () => {
		render(<Shell />);
		const menu = screen.getByRole("button", { name: "Menu" });
		await userEvent.click(menu);

		await userEvent.keyboard("{Escape}");

		expect(menu).toHaveAttribute("aria-expanded", "false");
		expect(frameOf(menu)).not.toHaveAttribute("data-sidebar-open");
		expect(menu).toHaveFocus();
	});

	it("closes the sidebar when the user picks a nav item", async () => {
		const onHomeClick = vi.fn();
		render(<Shell onHomeClick={onHomeClick} />);
		const menu = screen.getByRole("button", { name: "Menu" });
		await userEvent.click(menu);

		await userEvent.click(screen.getByRole("link", { name: "Home" }));

		expect(onHomeClick).toHaveBeenCalledOnce();
		expect(menu).toHaveAttribute("aria-expanded", "false");
	});

	it("returns focus to the menu button after the user picks a nav item", async () => {
		render(<Shell />);
		const menu = screen.getByRole("button", { name: "Menu" });
		await userEvent.click(menu);

		await userEvent.click(screen.getByRole("link", { name: "My bookings" }));

		expect(menu).toHaveFocus();
	});

	it("leaves focus on a nav item while the sidebar is not open", async () => {
		render(<Shell />);
		const link = screen.getByRole("link", { name: "My bookings" });

		await userEvent.click(link);

		expect(link).toHaveFocus();
	});

	it("leaves focus alone when a visible nav item loses focus to nothing", () => {
		render(<Shell />);
		const link = screen.getByRole("link", { name: "My bookings" });
		link.focus();

		link.blur();

		expect(document.body).toHaveFocus();
	});

	it("closes the sidebar on Escape after focus moves out of it", async () => {
		render(<Shell />);
		const menu = screen.getByRole("button", { name: "Menu" });
		await userEvent.click(menu);
		await userEvent.tab();
		await userEvent.tab();
		await userEvent.tab();
		expect(menu).toHaveFocus();

		await userEvent.keyboard("{Escape}");

		expect(menu).toHaveAttribute("aria-expanded", "false");
	});

	it("throws a clear error for a part outside AppShell", () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		expect(() => render(<AppShellMenuButton />)).toThrow(
			"<AppShellMenuButton> must be inside <AppShell>.",
		);
		vi.restoreAllMocks();
	});
});
