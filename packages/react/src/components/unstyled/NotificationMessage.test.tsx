import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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

	it("renders a heading above the message", () => {
		const { container } = render(
			<NotificationMessage heading="Saved">
				Your changes are live.
			</NotificationMessage>,
		);
		const heading = container.querySelector(".ds-notification__heading");
		expect(heading).toHaveTextContent("Saved");
		expect(heading?.nextSibling?.textContent).toBe("Your changes are live.");
	});

	it("renders no heading element without a heading", () => {
		const { container } = render(
			<NotificationMessage>Message</NotificationMessage>,
		);
		expect(container.querySelector(".ds-notification__heading")).toBeNull();
	});

	it("shows a decorative level icon", () => {
		const { container } = render(
			<NotificationMessage>Message</NotificationMessage>,
		);
		expect(container.querySelector(".ds-notification__icon")).toHaveAttribute(
			"aria-hidden",
			"true",
		);
	});

	it("renders an action between the message and the close button", () => {
		const onUndo = vi.fn();
		const { container } = render(
			<NotificationMessage
				action={
					<button type="button" onClick={onUndo}>
						Undo
					</button>
				}
				onDismiss={vi.fn()}
			>
				Desk booked.
			</NotificationMessage>,
		);
		const action = container.querySelector(".ds-notification__action");
		expect(action).not.toBeNull();
		expect(action?.previousElementSibling).toHaveClass("ds-notification__text");
		expect(action?.nextElementSibling).toHaveClass("ds-notification__dismiss");
		fireEvent.click(screen.getByRole("button", { name: "Undo" }));
		expect(onUndo).toHaveBeenCalledOnce();
	});

	it("renders no action element without an action", () => {
		const { container } = render(
			<NotificationMessage>Message</NotificationMessage>,
		);
		expect(container.querySelector(".ds-notification__action")).toBeNull();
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

	it("floats a toast stack at the top by default", () => {
		render(
			<NotificationStack placement="toast">
				<NotificationMessage>One</NotificationMessage>
			</NotificationStack>,
		);
		expect(
			document.body.querySelector(".ds-notification-stack--toast"),
		).toHaveClass("ds-notification-stack--top");
	});

	it("floats a toast stack at the position given", () => {
		render(
			<NotificationStack placement="toast" position="bottom-end">
				<NotificationMessage>One</NotificationMessage>
			</NotificationStack>,
		);
		const stack = document.body.querySelector(".ds-notification-stack--toast");
		expect(stack).toHaveClass("ds-notification-stack--bottom-end");
		expect(stack).not.toHaveClass("ds-notification-stack--top");
	});

	it("ignores position on an inline stack", () => {
		const { container } = render(
			<NotificationStack position="bottom">
				<NotificationMessage>One</NotificationMessage>
			</NotificationStack>,
		);
		expect(container.firstElementChild).not.toHaveClass(
			"ds-notification-stack--bottom",
		);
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

describe("NotificationMessage autoDismiss", () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("dismisses itself after the given time", () => {
		const onDismiss = vi.fn();
		render(
			<NotificationMessage autoDismiss={3000} onDismiss={onDismiss}>
				Message
			</NotificationMessage>,
		);
		act(() => vi.advanceTimersByTime(2999));
		expect(onDismiss).not.toHaveBeenCalled();
		act(() => vi.advanceTimersByTime(1));
		expect(onDismiss).toHaveBeenCalledOnce();
	});

	it("shows a timer bar that runs for the given time", () => {
		const { container } = render(
			<NotificationMessage autoDismiss={3000} onDismiss={vi.fn()}>
				Message
			</NotificationMessage>,
		);
		const timer = container.querySelector(".ds-notification__timer");
		expect(timer).toHaveAttribute("aria-hidden", "true");
		expect(timer).toHaveStyle({ "--_duration": "3000ms" });
	});

	it("does nothing without an onDismiss", () => {
		const { container } = render(
			<NotificationMessage autoDismiss={3000}>Message</NotificationMessage>,
		);
		expect(container.querySelector(".ds-notification__timer")).toBeNull();
	});

	it("pauses while hovered and resumes with the time left", () => {
		const onDismiss = vi.fn();
		const onMouseEnter = vi.fn();
		const onMouseLeave = vi.fn();
		render(
			<NotificationMessage
				autoDismiss={3000}
				onDismiss={onDismiss}
				onMouseEnter={onMouseEnter}
				onMouseLeave={onMouseLeave}
			>
				Message
			</NotificationMessage>,
		);
		const card = screen.getByRole("status");
		act(() => vi.advanceTimersByTime(1000));
		fireEvent.mouseEnter(card);
		expect(card).toHaveAttribute("data-paused");
		expect(onMouseEnter).toHaveBeenCalledOnce();
		act(() => vi.advanceTimersByTime(5000));
		expect(onDismiss).not.toHaveBeenCalled();

		fireEvent.mouseLeave(card);
		expect(card).not.toHaveAttribute("data-paused");
		expect(onMouseLeave).toHaveBeenCalledOnce();
		act(() => vi.advanceTimersByTime(1999));
		expect(onDismiss).not.toHaveBeenCalled();
		act(() => vi.advanceTimersByTime(1));
		expect(onDismiss).toHaveBeenCalledOnce();
	});

	it("pauses while focus is inside and resumes when it leaves", () => {
		const onDismiss = vi.fn();
		const onFocus = vi.fn();
		const onBlur = vi.fn();
		render(
			<NotificationMessage
				autoDismiss={3000}
				onDismiss={onDismiss}
				onFocus={onFocus}
				onBlur={onBlur}
			>
				Message
			</NotificationMessage>,
		);
		const card = screen.getByRole("status");
		const close = screen.getByRole("button", { name: "Dismiss message" });
		act(() => close.focus());
		expect(card).toHaveAttribute("data-paused");
		expect(onFocus).toHaveBeenCalledOnce();
		act(() => vi.advanceTimersByTime(5000));
		expect(onDismiss).not.toHaveBeenCalled();

		act(() => close.blur());
		expect(card).not.toHaveAttribute("data-paused");
		expect(onBlur).toHaveBeenCalledOnce();
		act(() => vi.advanceTimersByTime(3000));
		expect(onDismiss).toHaveBeenCalledOnce();
	});

	it("stays paused when focus moves within the message", () => {
		render(
			<NotificationMessage autoDismiss={3000} onDismiss={vi.fn()}>
				<a href="#details">Details</a>
			</NotificationMessage>,
		);
		const card = screen.getByRole("status");
		act(() => screen.getByRole("link").focus());
		act(() => screen.getByRole("button").focus());
		expect(card).toHaveAttribute("data-paused");
	});

	it("restarts the timer bar when the time changes", () => {
		const { container, rerender } = render(
			<NotificationMessage autoDismiss={3000} onDismiss={vi.fn()}>
				Message
			</NotificationMessage>,
		);
		const before = container.querySelector(".ds-notification__timer");
		rerender(
			<NotificationMessage autoDismiss={5000} onDismiss={vi.fn()}>
				Message
			</NotificationMessage>,
		);
		const after = container.querySelector(".ds-notification__timer");
		expect(after).not.toBe(before);
		expect(after).toHaveStyle({ "--_duration": "5000ms" });
	});
});
