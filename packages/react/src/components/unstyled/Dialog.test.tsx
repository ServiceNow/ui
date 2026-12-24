import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import {
	Dialog,
	DialogBody,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "./Dialog";

function OpenDialog({
	hideCloseButton,
	children,
}: {
	hideCloseButton?: boolean;
	children?: React.ReactNode;
} = {}) {
	return (
		<Dialog open>
			<DialogContent
				hideCloseButton={hideCloseButton}
				aria-describedby={undefined}
			>
				<DialogTitle>Dialog</DialogTitle>
				{children}
			</DialogContent>
		</Dialog>
	);
}

describe("DialogContent", () => {
	describe("classes", () => {
		it("applies ds-panel and ds-dialog-content", () => {
			render(<OpenDialog />);
			expect(screen.getByRole("dialog")).toHaveClass(
				"ds-panel",
				"ds-dialog-content",
			);
		});

		it("merges custom className", () => {
			render(
				<Dialog open>
					<DialogContent className="extra" aria-describedby={undefined}>
						<DialogTitle>Dialog</DialogTitle>
					</DialogContent>
				</Dialog>,
			);
			expect(screen.getByRole("dialog")).toHaveClass(
				"ds-dialog-content",
				"extra",
			);
		});
	});

	describe("size", () => {
		it("defaults to md", () => {
			render(<OpenDialog />);
			expect(screen.getByRole("dialog")).toHaveClass("ds-dialog-content--md");
		});

		it.each([
			"sm",
			"md",
			"lg",
			"xl",
		] as const)("applies %s size class", (size) => {
			render(
				<Dialog open>
					<DialogContent size={size} aria-describedby={undefined}>
						<DialogTitle>Dialog</DialogTitle>
					</DialogContent>
				</Dialog>,
			);
			expect(screen.getByRole("dialog")).toHaveClass(
				`ds-dialog-content--${size}`,
			);
		});
	});

	describe("placement", () => {
		it("is centered by default", () => {
			render(<OpenDialog />);
			expect(screen.getByRole("dialog")).not.toHaveClass(
				"ds-dialog-content--end",
			);
		});

		it("docks as a side sheet at the end, keeping its size", () => {
			render(
				<Dialog open>
					<DialogContent placement="end" size="lg" aria-describedby={undefined}>
						<DialogTitle>Dialog</DialogTitle>
					</DialogContent>
				</Dialog>,
			);
			expect(screen.getByRole("dialog")).toHaveClass(
				"ds-dialog-content--end",
				"ds-dialog-content--lg",
			);
		});
	});

	describe("hideCloseButton", () => {
		it("renders a close button by default", () => {
			render(<OpenDialog />);
			expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
		});

		it("renders close button when hideCloseButton is false", () => {
			render(<OpenDialog hideCloseButton={false} />);
			expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
		});

		it("hides close button when hideCloseButton is true", () => {
			render(<OpenDialog hideCloseButton />);
			expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
		});
	});

	describe("interaction", () => {
		it("opens dialog when trigger is clicked", async () => {
			render(
				<Dialog>
					<DialogTrigger>Open</DialogTrigger>
					<DialogContent aria-describedby={undefined}>
						<DialogTitle>My Dialog</DialogTitle>
					</DialogContent>
				</Dialog>,
			);
			expect(screen.queryByRole("dialog")).toBeNull();
			await userEvent.click(screen.getByRole("button", { name: "Open" }));
			expect(screen.getByRole("dialog")).toBeInTheDocument();
		});
	});

	describe("ref", () => {
		it("forwards ref to the dialog content element", () => {
			const ref = React.createRef<HTMLDivElement>();
			render(
				<Dialog open>
					<DialogContent ref={ref} aria-describedby={undefined}>
						<DialogTitle>Dialog</DialogTitle>
					</DialogContent>
				</Dialog>,
			);
			expect(ref.current).toBeInstanceOf(HTMLDivElement);
			expect(ref.current).toBe(screen.getByRole("dialog"));
		});
	});
});

describe("DialogTitle", () => {
	it("applies ds-dialog-title", () => {
		render(
			<Dialog open>
				<DialogContent aria-describedby={undefined}>
					<DialogTitle data-testid="title">My Title</DialogTitle>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByTestId("title")).toHaveClass("ds-dialog-title");
	});

	it("merges className", () => {
		render(
			<Dialog open>
				<DialogContent aria-describedby={undefined}>
					<DialogTitle data-testid="title" className="extra">
						Title
					</DialogTitle>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByTestId("title")).toHaveClass("ds-dialog-title", "extra");
	});
});

describe("DialogDescription", () => {
	it("applies ds-dialog-description", () => {
		render(
			<Dialog open>
				<DialogContent>
					<DialogTitle>Title</DialogTitle>
					<DialogDescription data-testid="desc">Description</DialogDescription>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByTestId("desc")).toHaveClass("ds-dialog-description");
	});
});

describe("DialogHeader", () => {
	it("applies ds-dialog-header and merges className", () => {
		render(
			<Dialog open>
				<DialogContent aria-describedby={undefined}>
					<DialogHeader data-testid="header" className="extra">
						<DialogTitle>Title</DialogTitle>
					</DialogHeader>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByTestId("header")).toHaveClass(
			"ds-dialog-header",
			"extra",
		);
	});
});

describe("DialogBody", () => {
	it("applies ds-dialog-body and merges className", () => {
		render(
			<OpenDialog>
				<DialogBody data-testid="body" className="extra">
					Content
				</DialogBody>
			</OpenDialog>,
		);
		expect(screen.getByTestId("body")).toHaveClass("ds-dialog-body", "extra");
	});
});

describe("DialogFooter", () => {
	it("applies ds-dialog-footer", () => {
		render(
			<Dialog open>
				<DialogContent aria-describedby={undefined}>
					<DialogTitle>Title</DialogTitle>
					<DialogFooter data-testid="footer">Actions</DialogFooter>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByTestId("footer")).toHaveClass("ds-dialog-footer");
	});

	it("merges className", () => {
		render(
			<Dialog open>
				<DialogContent aria-describedby={undefined}>
					<DialogTitle>Title</DialogTitle>
					<DialogFooter data-testid="footer" className="extra">
						Actions
					</DialogFooter>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByTestId("footer")).toHaveClass(
			"ds-dialog-footer",
			"extra",
		);
	});
});

describe("DialogClose", () => {
	it("closes the dialog when clicked", async () => {
		render(
			<Dialog>
				<DialogTrigger>Open</DialogTrigger>
				<DialogContent hideCloseButton aria-describedby={undefined}>
					<DialogTitle>Title</DialogTitle>
					<DialogClose>Close me</DialogClose>
				</DialogContent>
			</Dialog>,
		);
		await userEvent.click(screen.getByRole("button", { name: "Open" }));
		expect(screen.getByRole("dialog")).toBeInTheDocument();
		await userEvent.click(screen.getByRole("button", { name: "Close me" }));
		expect(screen.queryByRole("dialog")).toBeNull();
	});
});

function StateOpenedDialog({
	onCloseAutoFocus,
}: {
	onCloseAutoFocus?: (event: Event) => void;
}) {
	const [open, setOpen] = React.useState(false);
	return (
		<>
			<button type="button" onClick={() => setOpen(true)}>
				Open
			</button>
			<Dialog open={open} onOpenChange={setOpen}>
				<DialogContent
					aria-describedby={undefined}
					onCloseAutoFocus={onCloseAutoFocus}
				>
					<DialogTitle>Title</DialogTitle>
				</DialogContent>
			</Dialog>
		</>
	);
}

describe("focus after close", () => {
	it("returns focus to the trigger", async () => {
		const user = userEvent.setup();
		render(
			<Dialog>
				<DialogTrigger>Open</DialogTrigger>
				<DialogContent aria-describedby={undefined}>
					<DialogTitle>Title</DialogTitle>
				</DialogContent>
			</Dialog>,
		);
		await user.click(screen.getByRole("button", { name: "Open" }));
		await user.keyboard("{Escape}");
		await waitFor(() =>
			expect(screen.getByRole("button", { name: "Open" })).toHaveFocus(),
		);
	});

	it("returns focus to the element that opened a dialog from state", async () => {
		const user = userEvent.setup();
		render(<StateOpenedDialog />);
		await user.click(screen.getByRole("button", { name: "Open" }));
		expect(screen.getByRole("dialog")).toBeInTheDocument();
		await user.keyboard("{Escape}");
		await waitFor(() =>
			expect(screen.getByRole("button", { name: "Open" })).toHaveFocus(),
		);
	});

	it("leaves focus to onCloseAutoFocus when it prevents the default", async () => {
		const user = userEvent.setup();
		const onCloseAutoFocus = vi.fn((event: Event) => event.preventDefault());
		render(<StateOpenedDialog onCloseAutoFocus={onCloseAutoFocus} />);
		await user.click(screen.getByRole("button", { name: "Open" }));
		await user.keyboard("{Escape}");
		await waitFor(() => expect(onCloseAutoFocus).toHaveBeenCalledOnce());
		expect(screen.getByRole("button", { name: "Open" })).not.toHaveFocus();
	});

	it("leaves focus alone after a click outside a non-modal dialog", async () => {
		const user = userEvent.setup();
		function NonModalDialog() {
			const [open, setOpen] = React.useState(false);
			return (
				<>
					<button type="button" onClick={() => setOpen(true)}>
						Open
					</button>
					<p>Page text</p>
					<Dialog open={open} onOpenChange={setOpen} modal={false}>
						<DialogContent aria-describedby={undefined}>
							<DialogTitle>Title</DialogTitle>
						</DialogContent>
					</Dialog>
				</>
			);
		}
		render(<NonModalDialog />);
		await user.click(screen.getByRole("button", { name: "Open" }));
		await user.click(screen.getByText("Page text"));
		await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(screen.getByRole("button", { name: "Open" })).not.toHaveFocus();
	});

	it("returns focus to the opener in StrictMode", async () => {
		const user = userEvent.setup();
		render(<StateOpenedDialog />, { reactStrictMode: true });
		await user.click(screen.getByRole("button", { name: "Open" }));
		await user.keyboard("{Escape}");
		await waitFor(() =>
			expect(screen.getByRole("button", { name: "Open" })).toHaveFocus(),
		);
	});

	it("returns focus to the opener after an overlay click", async () => {
		const user = userEvent.setup();
		render(<StateOpenedDialog />);
		await user.click(screen.getByRole("button", { name: "Open" }));
		const overlay = document.querySelector<HTMLElement>(".ds-overlay");
		expect(overlay).not.toBeNull();
		await user.click(overlay as HTMLElement);
		await waitFor(() =>
			expect(screen.getByRole("button", { name: "Open" })).toHaveFocus(),
		);
	});
});
