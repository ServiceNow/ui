import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NotificationMessage, NotificationStack } from "./NotificationMessage";

describe("NotificationMessage", () => {
	it("renders its text at neutral level by default", () => {
		const { container } = render(
			<NotificationMessage>Linked tasks were reassigned.</NotificationMessage>,
		);
		const card = container.firstElementChild;
		expect(card).toHaveClass("ds-notification", "ds-notification--neutral");
		expect(
			screen.getByText("Linked tasks were reassigned."),
		).toBeInTheDocument();
	});

	it.each([
		["negative", "alert"],
		["caution", "status"],
		["neutral", "status"],
	] as const)("announces %s with role=%s", (level, role) => {
		const { container } = render(
			<NotificationMessage level={level}>Message</NotificationMessage>,
		);
		expect(container.firstElementChild).toHaveAttribute("role", role);
		expect(container.firstElementChild).toHaveClass(
			`ds-notification--${level}`,
		);
	});

	it("offers no close button without an onDismiss", () => {
		render(<NotificationMessage>Message</NotificationMessage>);
		expect(screen.queryByRole("button")).not.toBeInTheDocument();
	});

	it("reports a close, leaving removal to the caller", () => {
		const onDismiss = vi.fn();
		render(
			<NotificationMessage onDismiss={onDismiss}>Message</NotificationMessage>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Dismiss message" }));
		expect(onDismiss).toHaveBeenCalledOnce();
		// Still rendered: the list it came from is the caller's to change.
		expect(screen.getByText("Message")).toBeInTheDocument();
	});

	it("takes a custom name for the close button", () => {
		render(
			<NotificationMessage onDismiss={vi.fn()} dismissLabel="Close">
				Message
			</NotificationMessage>,
		);
		expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
	});

	it("takes block children without an invalid-nesting warning", () => {
		const error = vi.spyOn(console, "error").mockImplementation(() => {});
		render(
			<NotificationMessage detail="rule: abort()">
				<div>Two rules disagreed.</div>
			</NotificationMessage>,
		);
		expect(error).not.toHaveBeenCalled();
		error.mockRestore();
	});

	it("passes through class and DOM props", () => {
		const { container } = render(
			<NotificationMessage className="mine" data-testid="note">
				Message
			</NotificationMessage>,
		);
		expect(container.firstElementChild).toHaveClass("ds-notification", "mine");
		expect(screen.getByTestId("note")).toBeInTheDocument();
	});
});

describe("NotificationStack", () => {
	it("stacks in flow by default", () => {
		const { container } = render(
			<NotificationStack>
				<NotificationMessage>One</NotificationMessage>
			</NotificationStack>,
		);
		const stack = container.firstElementChild;
		expect(stack).toHaveClass(
			"ds-notification-stack",
			"ds-notification-stack--inline",
		);
		expect(
			document.body.querySelector(".ds-notification-stack--toast"),
		).toBeNull();
	});

	it("portals a toast stack to the body, outside the caller's tree", () => {
		const { container } = render(
			<div>
				<NotificationStack placement="toast">
					<NotificationMessage>One</NotificationMessage>
				</NotificationStack>
			</div>,
		);
		const stack = document.body.querySelector(".ds-notification-stack--toast");
		expect(stack).toBeInTheDocument();
		expect(container.contains(stack)).toBe(false);
		expect(screen.getByText("One")).toBeInTheDocument();
	});

	// Depth is CSS (`:nth-last-child`), so DOM order is the whole contract.
	it("keeps children in the order given, newest last", () => {
		render(
			<NotificationStack placement="toast">
				<NotificationMessage key="a">First</NotificationMessage>
				<NotificationMessage key="b">Second</NotificationMessage>
			</NotificationStack>,
		);
		const texts = Array.from(
			document.body.querySelectorAll(".ds-notification"),
		).map((el) => el.textContent);
		expect(texts).toEqual(["First", "Second"]);
	});
});
