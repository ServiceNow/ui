import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import {
	type FormMessageOptions,
	type FormMessagesService,
	useFormMessages,
} from "../../hooks/useFormMessages";
import { FormMessages } from "./FormMessages";
import { FormMessagesContext } from "./FormMessagesContext";

/**
 * The service has to live in the same React root as the renderers, or a
 * publish updates state the render tree never sees. Captured during render so
 * a test can publish into the live instance — the same trick the hook itself
 * uses for its options.
 */
let service: FormMessagesService;

function Harness({
	children,
	options,
}: {
	children: ReactNode;
	options?: FormMessageOptions;
}) {
	const value = useFormMessages(options);
	service = value;
	return (
		<FormMessagesContext.Provider value={value}>
			{children}
		</FormMessagesContext.Provider>
	);
}

/** Publish, and let the resulting render flush. */
function publish(run: (s: FormMessagesService) => void) {
	act(() => run(service));
}

describe("FormMessages", () => {
	it("renders nothing with no form bound", () => {
		const { container } = render(<FormMessages offers="top" />);
		expect(container).toBeEmptyDOMElement();
	});

	it("renders nothing when no message resolved to its placement", () => {
		const { container } = render(
			<Harness>
				<FormMessages offers="top" />
				<FormMessages offers="toast" />
			</Harness>,
		);
		publish((s) => s.add("session", [{ text: "queued" }]));
		expect(container).toBeEmptyDOMElement();
		expect(screen.getByText("queued")).toBeInTheDocument();
	});

	it("renders the messages that resolved to its placement", () => {
		render(
			<Harness>
				<FormMessages offers="top" />
			</Harness>,
		);
		publish((s) => s.add("load", [{ text: "scope conflict" }]));
		expect(screen.getByText("scope conflict")).toBeInTheDocument();
	});

	it("carries the level onto the card", () => {
		render(
			<Harness>
				<FormMessages offers="top" />
			</Harness>,
		);
		publish((s) => s.add("load", [{ text: "read failed", level: "negative" }]));
		expect(
			screen.getByText("read failed").closest(".ds-notification"),
		).toHaveClass("ds-notification--negative");
	});

	it("keeps publish order, oldest first", () => {
		const { container } = render(
			<Harness>
				<FormMessages offers="top" />
			</Harness>,
		);
		publish((s) => s.add("load", [{ text: "first" }, { text: "second" }]));
		const texts = Array.from(
			container.querySelectorAll(".ds-notification__text"),
		).map((el) => el.textContent);
		expect(texts).toEqual(["first", "second"]);
	});

	describe("registration", () => {
		/** Mounting is what makes a placement available to the fallback chain. */
		it("takes its bucket's messages once its placement is mounted", () => {
			const { container } = render(
				<Harness>
					<FormMessages offers="bottom" className="at-bottom" />
					<FormMessages offers="actionbar" className="at-bar" />
				</Harness>,
			);
			publish((s) => s.add("action", [{ text: "blocked" }]));
			expect(container.querySelector(".at-bottom")).toBeNull();
			expect(container.querySelector(".at-bar")).toContainElement(
				screen.getByText("blocked"),
			);
		});

		it("falls back to another mounted placement when its own is absent", () => {
			const { container } = render(
				<Harness>
					<FormMessages offers="bottom" className="at-bottom" />
				</Harness>,
			);
			publish((s) => s.add("action", [{ text: "blocked" }]));
			expect(container.querySelector(".at-bottom")).toContainElement(
				screen.getByText("blocked"),
			);
		});

		// A header that collapses on scroll: the message moves, not vanishes.
		it("unregisters on unmount, moving live messages elsewhere", () => {
			const { container, rerender } = render(
				<Harness>
					<FormMessages offers="bottom" className="at-bottom" />
					<FormMessages offers="actionbar" className="at-bar" />
				</Harness>,
			);
			publish((s) => s.add("action", [{ text: "blocked" }]));
			expect(container.querySelector(".at-bar")).toContainElement(
				screen.getByText("blocked"),
			);

			rerender(
				<Harness>
					<FormMessages offers="bottom" className="at-bottom" />
				</Harness>,
			);
			expect(container.querySelector(".at-bottom")).toContainElement(
				screen.getByText("blocked"),
			);
		});

		it("shows a message that had nowhere to go once a placement appears", () => {
			const { rerender } = render(
				<Harness>
					<span />
				</Harness>,
			);
			publish((s) => s.add("action", [{ text: "blocked" }]));
			expect(screen.queryByText("blocked")).not.toBeInTheDocument();

			rerender(
				<Harness>
					<FormMessages offers="actionbar" />
				</Harness>,
			);
			expect(screen.getByText("blocked")).toBeInTheDocument();
		});
	});

	describe("dismissal", () => {
		it("gives a toast card a close button", () => {
			render(
				<Harness>
					<FormMessages offers="toast" />
				</Harness>,
			);
			publish((s) => s.add("session", [{ text: "queued" }]));
			expect(
				screen.getByRole("button", { name: "Dismiss message" }),
			).toBeInTheDocument();
		});

		it("removes the card the user closed, leaving the rest", () => {
			render(
				<Harness>
					<FormMessages offers="toast" />
				</Harness>,
			);
			publish((s) => s.add("session", [{ text: "a" }, { text: "b" }]));
			fireEvent.click(
				screen.getAllByRole("button", { name: "Dismiss message" })[0],
			);
			expect(screen.queryByText("a")).not.toBeInTheDocument();
			expect(screen.getByText("b")).toBeInTheDocument();
		});

		it("offers no close button in an inline placement", () => {
			render(
				<Harness>
					<FormMessages offers="top" />
				</Harness>,
			);
			publish((s) => s.add("load", [{ text: "scope conflict" }]));
			expect(screen.queryByRole("button")).not.toBeInTheDocument();
		});
	});

	describe("placement", () => {
		it("portals the toast placement out of the caller's tree", () => {
			const { container } = render(
				<Harness>
					<FormMessages offers="toast" />
				</Harness>,
			);
			publish((s) => s.add("session", [{ text: "queued" }]));
			const stack = document.body.querySelector(
				".ds-notification-stack--toast",
			);
			expect(stack).toBeInTheDocument();
			expect(container.contains(stack)).toBe(false);
		});

		it("keeps every other placement inline", () => {
			const { container } = render(
				<Harness>
					<FormMessages offers="top" />
				</Harness>,
			);
			publish((s) => s.add("load", [{ text: "scope conflict" }]));
			expect(
				container.querySelector(".ds-notification-stack--inline"),
			).toBeInTheDocument();
		});
	});

	describe("detail", () => {
		const withDetail: FormMessageOptions = { action: { showDetail: true } };

		it("shows it when the options ask for it", () => {
			render(
				<Harness options={withDetail}>
					<FormMessages offers="actionbar" />
				</Harness>,
			);
			publish((s) =>
				s.add("action", [{ text: "blocked", detail: "rule X^c5e3" }]),
			);
			expect(screen.getByText("rule X^c5e3")).toBeInTheDocument();
		});

		it("hides it by default — it names the rule and its sys_id", () => {
			render(
				<Harness>
					<FormMessages offers="actionbar" />
				</Harness>,
			);
			publish((s) =>
				s.add("action", [{ text: "blocked", detail: "rule X^c5e3" }]),
			);
			expect(screen.getByText("blocked")).toBeInTheDocument();
			expect(screen.queryByText("rule X^c5e3")).not.toBeInTheDocument();
		});
	});
});
