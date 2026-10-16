import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, expect, it } from "vitest";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./Tabs";

function BasicTabs({ defaultValue = "tab1" }: { defaultValue?: string } = {}) {
	return (
		<Tabs defaultValue={defaultValue} data-testid="tabs">
			<TabsList data-testid="list">
				<TabsTrigger value="tab1" data-testid="trigger1">
					Tab 1
				</TabsTrigger>
				<TabsTrigger value="tab2" data-testid="trigger2">
					Tab 2
				</TabsTrigger>
			</TabsList>
			<TabsContent value="tab1" data-testid="content1">
				Content 1
			</TabsContent>
			<TabsContent value="tab2" data-testid="content2">
				Content 2
			</TabsContent>
		</Tabs>
	);
}

describe("Tabs", () => {
	describe("base class", () => {
		it("always applies ds-tabs to root", () => {
			render(<BasicTabs />);
			expect(screen.getByTestId("tabs")).toHaveClass("ds-tabs");
		});
	});

	describe("className", () => {
		it("merges custom className on root", () => {
			render(
				<Tabs defaultValue="tab1" data-testid="tabs" className="extra">
					<TabsContent value="tab1">Content</TabsContent>
				</Tabs>,
			);
			expect(screen.getByTestId("tabs")).toHaveClass("ds-tabs", "extra");
		});
	});

	describe("ref", () => {
		it("forwards ref to the root div", () => {
			const ref = React.createRef<HTMLDivElement>();
			render(
				<Tabs defaultValue="tab1" ref={ref} data-testid="tabs">
					<TabsContent value="tab1">Content</TabsContent>
				</Tabs>,
			);
			expect(ref.current).toBeInstanceOf(HTMLDivElement);
			expect(ref.current).toBe(screen.getByTestId("tabs"));
		});
	});
});

describe("TabsList", () => {
	describe("base class", () => {
		it("always applies ds-tabs-list", () => {
			render(<BasicTabs />);
			expect(screen.getByTestId("list")).toHaveClass("ds-tabs-list");
		});
	});

	describe("size", () => {
		it("defaults to md", () => {
			render(<BasicTabs />);
			expect(screen.getByTestId("list")).toHaveClass("ds-tabs-list--md");
		});

		it.each([
			"xs",
			"sm",
			"md",
			"lg",
		] as const)("applies %s size class", (size) => {
			render(
				<Tabs defaultValue="tab1">
					<TabsList data-testid="list" size={size}>
						<TabsTrigger value="tab1">Tab 1</TabsTrigger>
					</TabsList>
				</Tabs>,
			);
			expect(screen.getByTestId("list")).toHaveClass(`ds-tabs-list--${size}`);
		});
	});

	describe("className", () => {
		it("merges custom className", () => {
			render(
				<Tabs defaultValue="tab1">
					<TabsList data-testid="list" className="extra">
						<TabsTrigger value="tab1">Tab 1</TabsTrigger>
					</TabsList>
					<TabsContent value="tab1">Content</TabsContent>
				</Tabs>,
			);
			expect(screen.getByTestId("list")).toHaveClass("ds-tabs-list", "extra");
		});
	});

	describe("ref", () => {
		it("forwards ref to the list element", () => {
			const ref = React.createRef<HTMLDivElement>();
			render(
				<Tabs defaultValue="tab1">
					<TabsList ref={ref} data-testid="list">
						<TabsTrigger value="tab1">Tab 1</TabsTrigger>
					</TabsList>
					<TabsContent value="tab1">Content</TabsContent>
				</Tabs>,
			);
			expect(ref.current).toBeInstanceOf(HTMLDivElement);
			expect(ref.current).toBe(screen.getByTestId("list"));
		});
	});
});

describe("TabsTrigger", () => {
	describe("base class", () => {
		it("always applies ds-tabs-trigger", () => {
			render(<BasicTabs />);
			expect(screen.getByTestId("trigger1")).toHaveClass("ds-tabs-trigger");
		});
	});

	describe("active state", () => {
		it("marks active trigger with data-state=active", () => {
			render(<BasicTabs defaultValue="tab1" />);
			expect(screen.getByTestId("trigger1")).toHaveAttribute(
				"data-state",
				"active",
			);
			expect(screen.getByTestId("trigger2")).toHaveAttribute(
				"data-state",
				"inactive",
			);
		});

		it("switches active trigger on click", async () => {
			render(<BasicTabs />);
			await userEvent.click(screen.getByTestId("trigger2"));
			expect(screen.getByTestId("trigger2")).toHaveAttribute(
				"data-state",
				"active",
			);
			expect(screen.getByTestId("trigger1")).toHaveAttribute(
				"data-state",
				"inactive",
			);
		});
	});

	describe("className", () => {
		it("merges custom className", () => {
			render(
				<Tabs defaultValue="tab1">
					<TabsList>
						<TabsTrigger value="tab1" data-testid="trigger" className="extra">
							Tab 1
						</TabsTrigger>
					</TabsList>
					<TabsContent value="tab1">Content</TabsContent>
				</Tabs>,
			);
			expect(screen.getByTestId("trigger")).toHaveClass(
				"ds-tabs-trigger",
				"extra",
			);
		});
	});

	describe("ref", () => {
		it("forwards ref to the trigger button", () => {
			const ref = React.createRef<HTMLButtonElement>();
			render(
				<Tabs defaultValue="tab1">
					<TabsList>
						<TabsTrigger value="tab1" ref={ref} data-testid="trigger">
							Tab 1
						</TabsTrigger>
					</TabsList>
					<TabsContent value="tab1">Content</TabsContent>
				</Tabs>,
			);
			expect(ref.current).toBeInstanceOf(HTMLButtonElement);
			expect(ref.current).toBe(screen.getByTestId("trigger"));
		});
	});
});

describe("TabsContent", () => {
	describe("base class", () => {
		it("always applies ds-tabs-content", () => {
			render(<BasicTabs />);
			expect(screen.getByTestId("content1")).toHaveClass("ds-tabs-content");
		});
	});

	describe("active state", () => {
		it("shows active content and hides inactive content", () => {
			render(<BasicTabs defaultValue="tab1" />);
			expect(screen.getByTestId("content1")).toHaveAttribute(
				"data-state",
				"active",
			);
			expect(screen.getByTestId("content2")).toHaveAttribute(
				"data-state",
				"inactive",
			);
		});
	});

	describe("className", () => {
		it("merges custom className", () => {
			render(
				<Tabs defaultValue="tab1">
					<TabsContent value="tab1" data-testid="content" className="extra">
						Content
					</TabsContent>
				</Tabs>,
			);
			expect(screen.getByTestId("content")).toHaveClass(
				"ds-tabs-content",
				"extra",
			);
		});
	});

	describe("ref", () => {
		it("forwards ref to the content element", () => {
			const ref = React.createRef<HTMLDivElement>();
			render(
				<Tabs defaultValue="tab1">
					<TabsContent value="tab1" ref={ref} data-testid="content">
						Content
					</TabsContent>
				</Tabs>,
			);
			expect(ref.current).toBeInstanceOf(HTMLDivElement);
			expect(ref.current).toBe(screen.getByTestId("content"));
		});
	});
});
