import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, expect, it } from "vitest";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogBody,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "./AlertDialog";

function OpenAlertDialog({ children }: { children?: React.ReactNode } = {}) {
	return (
		<AlertDialog open>
			<AlertDialogContent>
				<AlertDialogTitle>Are you sure?</AlertDialogTitle>
				<AlertDialogDescription>
					This action cannot be undone.
				</AlertDialogDescription>
				{children}
			</AlertDialogContent>
		</AlertDialog>
	);
}

describe("AlertDialogContent", () => {
	describe("classes", () => {
		it("applies ds-panel and ds-dialog-content", () => {
			render(<OpenAlertDialog />);
			expect(screen.getByRole("alertdialog")).toHaveClass(
				"ds-panel",
				"ds-dialog-content",
			);
		});

		it("merges custom className", () => {
			render(
				<AlertDialog open>
					<AlertDialogContent className="extra">
						<AlertDialogTitle>Title</AlertDialogTitle>
						<AlertDialogDescription>Description</AlertDialogDescription>
					</AlertDialogContent>
				</AlertDialog>,
			);
			expect(screen.getByRole("alertdialog")).toHaveClass(
				"ds-dialog-content",
				"extra",
			);
		});
	});

	describe("interaction", () => {
		it("opens when trigger is clicked", async () => {
			render(
				<AlertDialog>
					<AlertDialogTrigger>Delete</AlertDialogTrigger>
					<AlertDialogContent>
						<AlertDialogTitle>Confirm Delete</AlertDialogTitle>
						<AlertDialogDescription>Description</AlertDialogDescription>
					</AlertDialogContent>
				</AlertDialog>,
			);
			expect(screen.queryByRole("alertdialog")).toBeNull();
			await userEvent.click(screen.getByRole("button", { name: "Delete" }));
			expect(screen.getByRole("alertdialog")).toBeInTheDocument();
		});

		it("closes when Cancel is clicked", async () => {
			render(
				<AlertDialog>
					<AlertDialogTrigger>Open</AlertDialogTrigger>
					<AlertDialogContent>
						<AlertDialogTitle>Title</AlertDialogTitle>
						<AlertDialogDescription>Description</AlertDialogDescription>
						<AlertDialogFooter>
							<AlertDialogCancel>Cancel</AlertDialogCancel>
						</AlertDialogFooter>
					</AlertDialogContent>
				</AlertDialog>,
			);
			await userEvent.click(screen.getByRole("button", { name: "Open" }));
			expect(screen.getByRole("alertdialog")).toBeInTheDocument();
			await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
			expect(screen.queryByRole("alertdialog")).toBeNull();
		});
	});

	describe("ref", () => {
		it("forwards ref to the alertdialog content element", () => {
			const ref = React.createRef<HTMLDivElement>();
			render(
				<AlertDialog open>
					<AlertDialogContent ref={ref}>
						<AlertDialogTitle>Title</AlertDialogTitle>
						<AlertDialogDescription>Description</AlertDialogDescription>
					</AlertDialogContent>
				</AlertDialog>,
			);
			expect(ref.current).toBeInstanceOf(HTMLDivElement);
			expect(ref.current).toBe(screen.getByRole("alertdialog"));
		});
	});
});

describe("AlertDialogTitle", () => {
	it("applies ds-dialog-title", () => {
		render(<OpenAlertDialog />);
		expect(screen.getByText("Are you sure?")).toHaveClass("ds-dialog-title");
	});

	it("merges className", () => {
		render(
			<AlertDialog open>
				<AlertDialogContent>
					<AlertDialogTitle className="extra">Title</AlertDialogTitle>
					<AlertDialogDescription>Description</AlertDialogDescription>
				</AlertDialogContent>
			</AlertDialog>,
		);
		expect(screen.getByText("Title")).toHaveClass("ds-dialog-title", "extra");
	});
});

describe("AlertDialogDescription", () => {
	it("applies ds-dialog-description", () => {
		render(
			<AlertDialog open>
				<AlertDialogContent>
					<AlertDialogTitle>Are you sure?</AlertDialogTitle>
					<AlertDialogDescription data-testid="desc">
						This cannot be undone.
					</AlertDialogDescription>
				</AlertDialogContent>
			</AlertDialog>,
		);
		expect(screen.getByTestId("desc")).toHaveClass("ds-dialog-description");
	});
});

describe("AlertDialogHeader", () => {
	it("applies ds-dialog-header and merges className", () => {
		render(
			<OpenAlertDialog>
				<AlertDialogHeader data-testid="header" className="extra" />
			</OpenAlertDialog>,
		);
		expect(screen.getByTestId("header")).toHaveClass(
			"ds-dialog-header",
			"extra",
		);
	});
});

describe("AlertDialogBody", () => {
	it("applies ds-dialog-body and merges className", () => {
		render(
			<OpenAlertDialog>
				<AlertDialogBody data-testid="body" className="extra">
					Content
				</AlertDialogBody>
			</OpenAlertDialog>,
		);
		expect(screen.getByTestId("body")).toHaveClass("ds-dialog-body", "extra");
	});
});

describe("AlertDialogFooter", () => {
	it("applies ds-dialog-footer", () => {
		render(
			<OpenAlertDialog>
				<AlertDialogFooter data-testid="footer">Actions</AlertDialogFooter>
			</OpenAlertDialog>,
		);
		expect(screen.getByTestId("footer")).toHaveClass("ds-dialog-footer");
	});

	it("merges className", () => {
		render(
			<OpenAlertDialog>
				<AlertDialogFooter data-testid="footer" className="extra">
					Actions
				</AlertDialogFooter>
			</OpenAlertDialog>,
		);
		expect(screen.getByTestId("footer")).toHaveClass(
			"ds-dialog-footer",
			"extra",
		);
	});
});

describe("AlertDialogAction", () => {
	it("renders as a button", () => {
		render(
			<OpenAlertDialog>
				<AlertDialogAction>Confirm</AlertDialogAction>
			</OpenAlertDialog>,
		);
		expect(screen.getByRole("button", { name: "Confirm" })).toBeInTheDocument();
	});
});

describe("focus after close", () => {
	it("returns focus to the element that opened an alert dialog from state", async () => {
		const user = userEvent.setup();
		function StateOpenedAlertDialog() {
			const [open, setOpen] = React.useState(false);
			return (
				<>
					<button type="button" onClick={() => setOpen(true)}>
						Delete
					</button>
					<AlertDialog open={open} onOpenChange={setOpen}>
						<AlertDialogContent>
							<AlertDialogTitle>Delete desk?</AlertDialogTitle>
							<AlertDialogDescription>
								This cannot be undone.
							</AlertDialogDescription>
							<AlertDialogCancel>Cancel</AlertDialogCancel>
						</AlertDialogContent>
					</AlertDialog>
				</>
			);
		}
		render(<StateOpenedAlertDialog />);
		await user.click(screen.getByRole("button", { name: "Delete" }));
		await user.click(screen.getByRole("button", { name: "Cancel" }));
		await waitFor(() =>
			expect(screen.getByRole("button", { name: "Delete" })).toHaveFocus(),
		);
	});
});
