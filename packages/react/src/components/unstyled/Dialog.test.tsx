import * as RadixDialog from "@radix-ui/react-dialog";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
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

describe("aria-describedby", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it("is not set when there is no DialogDescription", () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		render(
			<Dialog open>
				<DialogContent>
					<DialogTitle>Delete desk</DialogTitle>
					<p>This can't be undone.</p>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-describedby");
		expect(warn).not.toHaveBeenCalled();
	});

	it("points at the DialogDescription when there is one", () => {
		render(
			<Dialog open>
				<DialogContent>
					<DialogTitle>Delete desk</DialogTitle>
					<DialogDescription>This can't be undone.</DialogDescription>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByRole("dialog")).toHaveAccessibleDescription(
			"This can't be undone.",
		);
	});

	it("follows a DialogDescription that mounts and unmounts", () => {
		function ToggleDescription({ described }: { described: boolean }) {
			return (
				<Dialog open>
					<DialogContent>
						<DialogTitle>Delete desk</DialogTitle>
						{described ? (
							<DialogDescription>This can't be undone.</DialogDescription>
						) : null}
					</DialogContent>
				</Dialog>
			);
		}
		const { rerender } = render(<ToggleDescription described={false} />);
		expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-describedby");
		rerender(<ToggleDescription described />);
		expect(screen.getByRole("dialog")).toHaveAccessibleDescription(
			"This can't be undone.",
		);
		rerender(<ToggleDescription described={false} />);
		expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-describedby");
	});

	it("keeps an aria-describedby that the consumer passes", () => {
		render(
			<Dialog open>
				<DialogContent aria-describedby="own-description">
					<DialogTitle>Delete desk</DialogTitle>
					<p id="own-description">This can't be undone.</p>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByRole("dialog")).toHaveAccessibleDescription(
			"This can't be undone.",
		);
	});

	it("points at a DialogDescription from another copy of the module", async () => {
		vi.resetModules();
		const otherCopy = await import("./Dialog");
		expect(otherCopy.DialogDescription).not.toBe(DialogDescription);
		render(
			<Dialog open>
				<DialogContent>
					<DialogTitle>Delete desk</DialogTitle>
					<otherCopy.DialogDescription>
						This can't be undone.
					</otherCopy.DialogDescription>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByRole("dialog")).toHaveAccessibleDescription(
			"This can't be undone.",
		);
	});

	it("points at a DialogDescription outside DialogContent", () => {
		render(
			<Dialog open modal={false}>
				<DialogDescription>This can't be undone.</DialogDescription>
				<DialogContent>
					<DialogTitle>Delete desk</DialogTitle>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByRole("dialog")).toHaveAccessibleDescription(
			"This can't be undone.",
		);
	});

	it("is not set when a DialogDescription renders no element", () => {
		vi.spyOn(console, "warn").mockImplementation(() => {});
		function NoElement() {
			return null;
		}
		render(
			<Dialog open>
				<DialogContent>
					<DialogTitle>Delete desk</DialogTitle>
					<DialogDescription asChild>
						<NoElement />
					</DialogDescription>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-describedby");
	});

	it("keeps pointing at the DialogDescription when one with its own id unmounts", () => {
		function SecondDescription({ shown }: { shown: boolean }) {
			return (
				<Dialog open>
					<DialogContent>
						<DialogTitle>Delete desk</DialogTitle>
						<DialogDescription>This can't be undone.</DialogDescription>
						{shown ? (
							<DialogDescription id="note">Desk 4 is booked.</DialogDescription>
						) : null}
					</DialogContent>
				</Dialog>
			);
		}
		const { rerender } = render(<SecondDescription shown />);
		rerender(<SecondDescription shown={false} />);
		expect(screen.getByRole("dialog")).toHaveAccessibleDescription(
			"This can't be undone.",
		);
	});

	it("is not set when the only DialogDescription has its own id", () => {
		vi.spyOn(console, "warn").mockImplementation(() => {});
		render(
			<Dialog open>
				<DialogContent>
					<DialogTitle>Delete desk</DialogTitle>
					<DialogDescription id="note">Desk 4 is booked.</DialogDescription>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-describedby");
	});

	it("is not set when the DialogDescription child has its own id", () => {
		vi.spyOn(console, "warn").mockImplementation(() => {});
		render(
			<Dialog open>
				<DialogContent>
					<DialogTitle>Delete desk</DialogTitle>
					<DialogDescription asChild>
						<p id="note">Desk 4 is booked.</p>
					</DialogDescription>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-describedby");
	});

	it("points at a slotted DialogDescription child without its own id", () => {
		render(
			<Dialog open>
				<DialogContent>
					<DialogTitle>Delete desk</DialogTitle>
					<DialogDescription asChild>
						<div>This can't be undone.</div>
					</DialogDescription>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByRole("dialog")).toHaveAccessibleDescription(
			"This can't be undone.",
		);
	});

	it("follows a DialogDescription whose id changes without a remount", async () => {
		function ChangingId({ id }: { id?: string }) {
			return (
				<Dialog open>
					<DialogContent>
						<DialogTitle>Delete desk</DialogTitle>
						<DialogDescription asChild>
							<p {...(id ? { id } : {})}>This can't be undone.</p>
						</DialogDescription>
					</DialogContent>
				</Dialog>
			);
		}
		vi.spyOn(console, "warn").mockImplementation(() => {});
		const { rerender } = render(<ChangingId />);
		const description = screen.getByText("This can't be undone.");
		expect(screen.getByRole("dialog")).toHaveAccessibleDescription(
			"This can't be undone.",
		);
		rerender(<ChangingId id="note" />);
		await waitFor(() =>
			expect(screen.getByRole("dialog")).not.toHaveAttribute(
				"aria-describedby",
			),
		);
		rerender(<ChangingId />);
		await waitFor(() =>
			expect(screen.getByRole("dialog")).toHaveAccessibleDescription(
				"This can't be undone.",
			),
		);
		expect(screen.getByText("This can't be undone.")).toBe(description);
	});

	it("closes with an asChild DialogDescription that forwards a void ref callback", async () => {
		const Forwarding = React.forwardRef<HTMLParagraphElement, { id?: string }>(
			function Forwarding(props, forwardedRef) {
				return (
					<p
						{...props}
						ref={(node) => {
							if (typeof forwardedRef === "function") forwardedRef(node);
						}}
					>
						This can't be undone.
					</p>
				);
			},
		);
		const user = userEvent.setup();
		render(
			<Dialog defaultOpen>
				<DialogContent>
					<DialogTitle>Delete desk</DialogTitle>
					<DialogDescription asChild>
						<Forwarding />
					</DialogDescription>
				</DialogContent>
			</Dialog>,
		);
		await user.click(screen.getByRole("button", { name: "Close" }));
		expect(screen.queryByRole("dialog")).toBeNull();
	});

	it("opens without a warning when a DialogDescription outside DialogContent is already mounted", async () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		const user = userEvent.setup();
		render(
			<Dialog modal={false}>
				<DialogTrigger>Open</DialogTrigger>
				<DialogDescription>This can't be undone.</DialogDescription>
				<DialogContent>
					<DialogTitle>Delete desk</DialogTitle>
				</DialogContent>
			</Dialog>,
		);
		await user.click(screen.getByRole("button", { name: "Open" }));
		expect(screen.getByRole("dialog")).toHaveAccessibleDescription(
			"This can't be undone.",
		);
		expect(warn).not.toHaveBeenCalled();
	});

	it("points at a Radix Dialog.Description", () => {
		render(
			<Dialog open>
				<DialogContent>
					<DialogTitle>Delete desk</DialogTitle>
					<RadixDialog.Description>
						This can't be undone.
					</RadixDialog.Description>
				</DialogContent>
			</Dialog>,
		);
		expect(screen.getByRole("dialog")).toHaveAccessibleDescription(
			"This can't be undone.",
		);
	});

	const idWatches = (observe: { mock: { calls: unknown[][] } }) =>
		observe.mock.calls.filter(([, options]) =>
			(options as MutationObserverInit | undefined)?.attributeFilter?.includes(
				"id",
			),
		);

	it("watches the page only while the panel is open", async () => {
		const observe = vi.spyOn(MutationObserver.prototype, "observe");
		const disconnect = vi.spyOn(MutationObserver.prototype, "disconnect");
		const user = userEvent.setup();
		render(
			<Dialog>
				<DialogTrigger>Open</DialogTrigger>
				<DialogContent>
					<DialogTitle>Delete desk</DialogTitle>
					<DialogDescription>This can't be undone.</DialogDescription>
				</DialogContent>
			</Dialog>,
		);
		expect(idWatches(observe)).toHaveLength(0);
		await user.click(screen.getByRole("button", { name: "Open" }));
		expect(idWatches(observe)).toHaveLength(1);
		await user.keyboard("{Escape}");
		expect(screen.queryByRole("dialog")).toBeNull();
		expect(disconnect).toHaveBeenCalled();
	});

	it("does not watch the page when the consumer passes aria-describedby", () => {
		const observe = vi.spyOn(MutationObserver.prototype, "observe");
		render(
			<Dialog open>
				<DialogContent aria-describedby={undefined}>
					<DialogTitle>Delete desk</DialogTitle>
				</DialogContent>
			</Dialog>,
		);
		expect(idWatches(observe)).toHaveLength(0);
	});

	it("runs the cleanup that a DialogDescription ref callback returns", () => {
		const cleanup = vi.fn();
		const ref = vi.fn(() => cleanup);
		const { unmount } = render(
			<Dialog open>
				<DialogContent>
					<DialogTitle>Delete desk</DialogTitle>
					<DialogDescription ref={ref}>This can't be undone.</DialogDescription>
				</DialogContent>
			</Dialog>,
		);
		expect(ref).toHaveBeenCalledWith(expect.any(HTMLParagraphElement));
		unmount();
		expect(cleanup).toHaveBeenCalled();
	});
});
