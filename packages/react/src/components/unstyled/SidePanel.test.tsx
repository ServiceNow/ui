import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
	SidePanel,
	SidePanelBody,
	SidePanelClose,
	SidePanelEmpty,
	SidePanelHeader,
	SidePanelTitle,
} from "./SidePanel";

describe("SidePanel", () => {
	it("renders a labelled complementary landmark", () => {
		render(
			<SidePanel aria-labelledby="title">
				<SidePanelHeader>
					<SidePanelTitle id="title">Desk A-101</SidePanelTitle>
				</SidePanelHeader>
				<SidePanelBody>Quiet zone</SidePanelBody>
			</SidePanel>,
		);

		const panel = screen.getByRole("complementary", { name: "Desk A-101" });
		expect(panel).toHaveClass("ds-side-panel");
		expect(
			screen.getByRole("heading", { level: 2, name: "Desk A-101" }),
		).toHaveClass("ds-side-panel__title");
	});

	it("leaves the rest of the page interactive", async () => {
		const onPageClick = vi.fn();
		render(
			<>
				<button type="button" onClick={onPageClick}>
					Desk A-102
				</button>
				<SidePanel aria-label="Desk details">
					<SidePanelBody>Quiet zone</SidePanelBody>
				</SidePanel>
			</>,
		);

		await userEvent.click(screen.getByRole("button", { name: "Desk A-102" }));

		expect(onPageClick).toHaveBeenCalledOnce();
		expect(screen.getByRole("complementary")).not.toHaveAttribute("aria-modal");
	});

	it("renders a close button labelled Close that calls onClick", async () => {
		const onClose = vi.fn();
		render(<SidePanelClose onClick={onClose} />);

		const close = screen.getByRole("button", { name: "Close" });
		expect(close).toHaveAttribute("type", "button");
		await userEvent.click(close);

		expect(onClose).toHaveBeenCalledOnce();
	});

	it("lets the close button label be renamed", () => {
		render(<SidePanelClose aria-label="Close desk details" />);
		expect(
			screen.getByRole("button", { name: "Close desk details" }),
		).toBeInTheDocument();
	});

	it("renders the empty state's title, description and a hidden icon", () => {
		render(
			<SidePanelEmpty
				icon={<svg data-testid="icon" />}
				title="Select a desk to see its details"
			>
				<p>Pick a desk on the floor plan.</p>
			</SidePanelEmpty>,
		);

		expect(
			screen.getByText("Select a desk to see its details"),
		).toBeInTheDocument();
		expect(
			screen.getByText("Pick a desk on the floor plan."),
		).toBeInTheDocument();
		expect(screen.getByTestId("icon").parentElement).toHaveAttribute(
			"aria-hidden",
			"true",
		);
	});
});
