import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";
import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
	NavigationMenuViewport,
} from "./NavigationMenu";

function BasicNav() {
	return (
		<NavigationMenu data-testid="root">
			<NavigationMenuList data-testid="list">
				<NavigationMenuItem>
					<NavigationMenuTrigger data-testid="trigger">
						Products
					</NavigationMenuTrigger>
					<NavigationMenuContent data-testid="content">
						Overview
					</NavigationMenuContent>
				</NavigationMenuItem>
				{/* Link as a direct nav item (not inside Content) so it always renders */}
				<NavigationMenuItem>
					<NavigationMenuLink href="#" data-testid="link">
						Home
					</NavigationMenuLink>
				</NavigationMenuItem>
			</NavigationMenuList>
			<NavigationMenuViewport className="ds-nav-viewport" />
		</NavigationMenu>
	);
}

describe("NavigationMenu", () => {
	describe("base class", () => {
		it("applies ds-nav-root", () => {
			render(<BasicNav />);
			expect(screen.getByTestId("root")).toHaveClass("ds-nav-root");
		});
	});

	describe("className", () => {
		it("merges custom className", () => {
			render(
				<NavigationMenu data-testid="root" className="extra">
					<NavigationMenuList>
						<NavigationMenuItem>
							<NavigationMenuLink href="#">Link</NavigationMenuLink>
						</NavigationMenuItem>
					</NavigationMenuList>
				</NavigationMenu>,
			);
			expect(screen.getByTestId("root")).toHaveClass("ds-nav-root", "extra");
		});
	});

	describe("ref", () => {
		it("forwards ref to the root nav element", () => {
			const ref = React.createRef<HTMLElement>();
			render(
				<NavigationMenu ref={ref} data-testid="root">
					<NavigationMenuList>
						<NavigationMenuItem>
							<NavigationMenuLink href="#">Link</NavigationMenuLink>
						</NavigationMenuItem>
					</NavigationMenuList>
				</NavigationMenu>,
			);
			expect(ref.current).toBe(screen.getByTestId("root"));
		});
	});
});

describe("NavigationMenuList", () => {
	it("applies ds-nav-list", () => {
		render(<BasicNav />);
		expect(screen.getByTestId("list")).toHaveClass("ds-nav-list");
	});

	it("merges className", () => {
		render(
			<NavigationMenu>
				<NavigationMenuList data-testid="list" className="extra">
					<NavigationMenuItem>
						<NavigationMenuLink href="#">Link</NavigationMenuLink>
					</NavigationMenuItem>
				</NavigationMenuList>
			</NavigationMenu>,
		);
		expect(screen.getByTestId("list")).toHaveClass("ds-nav-list", "extra");
	});
});

describe("NavigationMenuTrigger", () => {
	it("applies ds-nav-trigger", () => {
		render(<BasicNav />);
		expect(screen.getByTestId("trigger")).toHaveClass("ds-nav-trigger");
	});

	it("renders children and a caret icon", () => {
		render(<BasicNav />);
		const trigger = screen.getByTestId("trigger");
		expect(trigger).toHaveTextContent("Products");
		expect(trigger.querySelector(".ds-nav-trigger__caret")).toBeInTheDocument();
	});

	it("merges className", () => {
		render(
			<NavigationMenu>
				<NavigationMenuList>
					<NavigationMenuItem>
						<NavigationMenuTrigger data-testid="trigger" className="extra">
							Item
						</NavigationMenuTrigger>
					</NavigationMenuItem>
				</NavigationMenuList>
			</NavigationMenu>,
		);
		expect(screen.getByTestId("trigger")).toHaveClass(
			"ds-nav-trigger",
			"extra",
		);
	});

	it("forwards ref to the trigger button", () => {
		const ref = React.createRef<HTMLButtonElement>();
		render(
			<NavigationMenu>
				<NavigationMenuList>
					<NavigationMenuItem>
						<NavigationMenuTrigger ref={ref} data-testid="trigger">
							Item
						</NavigationMenuTrigger>
					</NavigationMenuItem>
				</NavigationMenuList>
			</NavigationMenu>,
		);
		expect(ref.current).toBeInstanceOf(HTMLButtonElement);
		expect(ref.current).toBe(screen.getByTestId("trigger"));
	});
});

describe("NavigationMenuLink", () => {
	it("applies ds-nav-link", () => {
		render(<BasicNav />);
		expect(screen.getByTestId("link")).toHaveClass("ds-nav-link");
	});

	it("merges className", () => {
		render(
			<NavigationMenu>
				<NavigationMenuList>
					<NavigationMenuItem>
						<NavigationMenuLink href="#" data-testid="link" className="extra">
							Link
						</NavigationMenuLink>
					</NavigationMenuItem>
				</NavigationMenuList>
			</NavigationMenu>,
		);
		expect(screen.getByTestId("link")).toHaveClass("ds-nav-link", "extra");
	});

	it("forwards ref", () => {
		const ref = React.createRef<HTMLAnchorElement>();
		render(
			<NavigationMenu>
				<NavigationMenuList>
					<NavigationMenuItem>
						<NavigationMenuLink href="#" ref={ref} data-testid="link">
							Link
						</NavigationMenuLink>
					</NavigationMenuItem>
				</NavigationMenuList>
			</NavigationMenu>,
		);
		expect(ref.current).toBeInstanceOf(HTMLAnchorElement);
		expect(ref.current).toBe(screen.getByTestId("link"));
	});
});

describe("NavigationMenuViewport", () => {
	// Radix renders the viewport inside its own managed DOM layer — its element
	// is present in the document only after active content causes it to show.
	// We verify the component mounts without error rather than querying by class.
	it("mounts without error inside a NavigationMenu", () => {
		expect(() => render(<BasicNav />)).not.toThrow();
	});

	it("accepts a custom className without error", () => {
		expect(() =>
			render(
				<NavigationMenu>
					<NavigationMenuList>
						<NavigationMenuItem>
							<NavigationMenuLink href="#">Link</NavigationMenuLink>
						</NavigationMenuItem>
					</NavigationMenuList>
					<NavigationMenuViewport className="extra" />
				</NavigationMenu>,
			),
		).not.toThrow();
	});
});
