import { act, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "./Tooltip";

function OpenTooltip({
	hideArrow,
	className,
	children = "Tip text",
}: {
	hideArrow?: boolean;
	className?: string;
	children?: React.ReactNode;
} = {}) {
	return (
		<TooltipProvider>
			<Tooltip open>
				<TooltipTrigger>Hover me</TooltipTrigger>
				<TooltipContent hideArrow={hideArrow} className={className}>
					{children}
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
}

describe("TooltipContent", () => {
	// Radix Tooltip renders a hidden <span role="tooltip"> for screen readers
	// separately from the visual content div. Use the class selector to target
	// the actual content element.
	function getContent() {
		return document.querySelector(".ds-tooltip-content") as HTMLElement;
	}

	describe("classes", () => {
		it("applies ds-panel and ds-tooltip-content", () => {
			render(<OpenTooltip />);
			expect(getContent()).toHaveClass("ds-panel", "ds-tooltip-content");
		});

		it("merges custom className", () => {
			render(<OpenTooltip className="extra" />);
			expect(getContent()).toHaveClass("ds-tooltip-content", "extra");
		});
	});

	describe("children", () => {
		it("renders tooltip content text", () => {
			render(<OpenTooltip>Save changes</OpenTooltip>);
			// Radix duplicates the text into a hidden a11y span; query the
			// visual content element directly to avoid multiple-match error.
			expect(getContent()).toHaveTextContent("Save changes");
		});
	});

	describe("arrow", () => {
		it("renders an arrow by default", () => {
			render(<OpenTooltip />);
			expect(
				getContent().querySelector(".ds-tooltip-arrow"),
			).toBeInTheDocument();
		});

		it("renders arrow when hideArrow is false", () => {
			render(<OpenTooltip hideArrow={false} />);
			expect(
				getContent().querySelector(".ds-tooltip-arrow"),
			).toBeInTheDocument();
		});

		it("hides arrow when hideArrow is set", () => {
			render(<OpenTooltip hideArrow />);
			expect(getContent().querySelector(".ds-tooltip-arrow")).toBeNull();
		});
	});

	describe("ref", () => {
		it("forwards ref to the tooltip content element", () => {
			const ref = React.createRef<HTMLDivElement>();
			render(
				<TooltipProvider>
					<Tooltip open>
						<TooltipTrigger>Hover me</TooltipTrigger>
						<TooltipContent ref={ref}>Tip</TooltipContent>
					</Tooltip>
				</TooltipProvider>,
			);
			expect(ref.current).toBeInstanceOf(HTMLDivElement);
			expect(ref.current).toBe(getContent());
		});
	});
});

describe("Tooltip without a TooltipProvider", () => {
	it("renders instead of throwing", () => {
		render(
			<Tooltip open>
				<TooltipTrigger>Hover me</TooltipTrigger>
				<TooltipContent>No provider</TooltipContent>
			</Tooltip>,
		);
		expect(screen.getByRole("tooltip")).toHaveTextContent("No provider");
	});
});

// Hover opens these, so they cover the provider check itself: a Tooltip that
// rendered its own provider under a TooltipProvider would use the default
// 700 ms delay and its own skip-delay window.
describe("Tooltip under a TooltipProvider, opened by hover", () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});
	afterEach(() => {
		vi.useRealTimers();
	});

	type TooltipModule = typeof import("./Tooltip");

	function renderPair(provider: TooltipModule, root: TooltipModule) {
		render(
			<provider.TooltipProvider
				delayDuration={100}
				skipDelayDuration={300}
				disableHoverableContent
			>
				<root.Tooltip>
					<root.TooltipTrigger>First</root.TooltipTrigger>
					<root.TooltipContent>First tip</root.TooltipContent>
				</root.Tooltip>
				<root.Tooltip>
					<root.TooltipTrigger>Second</root.TooltipTrigger>
					<root.TooltipContent>Second tip</root.TooltipContent>
				</root.Tooltip>
			</provider.TooltipProvider>,
		);
		return {
			first: screen.getByRole("button", { name: "First" }),
			second: screen.getByRole("button", { name: "Second" }),
		};
	}

	function advance(ms: number) {
		act(() => {
			vi.advanceTimersByTime(ms);
		});
	}

	function expectProviderTiming({
		first,
		second,
	}: {
		first: HTMLElement;
		second: HTMLElement;
	}) {
		// The provider's delayDuration, not the 700 ms default.
		fireEvent.pointerMove(first);
		advance(99);
		expect(first).toHaveAttribute("data-state", "closed");
		advance(1);
		expect(first).toHaveAttribute("data-state", "delayed-open");

		// Within the shared skipDelayDuration, the next tooltip opens at once.
		fireEvent.pointerLeave(first);
		expect(first).toHaveAttribute("data-state", "closed");
		fireEvent.pointerMove(second);
		expect(second).toHaveAttribute("data-state", "instant-open");
	}

	it("uses the provider's delayDuration and skipDelayDuration", async () => {
		const mod = await import("./Tooltip");
		expectProviderTiming(renderPair(mod, mod));
	});

	it("finds a provider from another copy of the module", async () => {
		const providerModule = await import("./Tooltip");
		vi.resetModules();
		const rootModule = await import("./Tooltip");
		expect(rootModule.Tooltip).not.toBe(providerModule.Tooltip);
		expectProviderTiming(renderPair(providerModule, rootModule));
	});
});
