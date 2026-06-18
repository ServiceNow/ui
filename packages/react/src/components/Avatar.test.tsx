import { act, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Avatar } from "./Avatar";

// Radix AvatarImage only renders the <img> DOM element when its internal
// imageLoadingStatus is "loaded". In jsdom images never actually load, so we
// override window.Image with a factory that returns an object that looks
// immediately loaded (complete=true, naturalWidth=100). Radix reads these two
// properties to determine initial status.
function withLoadedImageMock(suite: () => void) {
	let original: typeof window.Image;
	beforeEach(() => {
		original = window.Image;
		(window as any).Image = class {
			complete = true;
			naturalWidth = 100;
			src = "";
			addEventListener() {}
			removeEventListener() {}
		};
	});
	afterEach(() => {
		(window as any).Image = original;
	});
	suite();
}

describe("Avatar", () => {
	describe("base class", () => {
		it("always applies ds-avatar", () => {
			render(<Avatar data-testid="avatar" />);
			expect(screen.getByTestId("avatar")).toHaveClass("ds-avatar");
		});
	});

	describe("size", () => {
		it("defaults to md", () => {
			render(<Avatar data-testid="avatar" />);
			expect(screen.getByTestId("avatar")).toHaveClass("ds-avatar--md");
		});

		it.each(["sm", "md", "lg"] as const)("applies %s size class", (size) => {
			render(<Avatar data-testid="avatar" size={size} />);
			expect(screen.getByTestId("avatar")).toHaveClass(`ds-avatar--${size}`);
		});
	});

	describe("className", () => {
		it("merges custom className with generated classes", () => {
			render(<Avatar data-testid="avatar" className="my-class" />);
			const el = screen.getByTestId("avatar");
			expect(el).toHaveClass("ds-avatar");
			expect(el).toHaveClass("my-class");
		});
	});

	describe("src", () => {
		it("renders no image when src is omitted", () => {
			const { container } = render(<Avatar />);
			expect(container.querySelector(".ds-avatar__image")).toBeNull();
		});

		withLoadedImageMock(() => {
			it("renders image element with correct src when provided", async () => {
				render(<Avatar src="/avatar.png" alt="User" />);
				await waitFor(() =>
					expect(screen.getByRole("img")).toHaveAttribute("src", "/avatar.png"),
				);
			});

			it("applies ds-avatar__image class to the image element", async () => {
				const { container } = render(<Avatar src="/avatar.png" />);
				await waitFor(() =>
					expect(
						container.querySelector(".ds-avatar__image"),
					).toBeInTheDocument(),
				);
			});
		});
	});

	describe("alt", () => {
		withLoadedImageMock(() => {
			it("passes alt to the image element", async () => {
				render(<Avatar src="/avatar.png" alt="Profile picture" />);
				await waitFor(() =>
					expect(screen.getByRole("img")).toHaveAttribute(
						"alt",
						"Profile picture",
					),
				);
			});

			it("defaults alt to empty string when src is provided but alt is omitted", async () => {
				const { container } = render(<Avatar src="/avatar.png" />);
				await waitFor(() =>
					expect(container.querySelector("img")).toHaveAttribute("alt", ""),
				);
			});
		});
	});

	describe("fallback", () => {
		it("renders fallback content", async () => {
			render(<Avatar fallback="JD" />);
			await waitFor(() => expect(screen.getByText("JD")).toBeInTheDocument());
		});

		it("delays fallback by 0ms when no src", async () => {
			vi.useFakeTimers();
			try {
				render(<Avatar fallback="AB" />);
				// delayMs=0 means canRender starts false and a setTimeout(0) is queued
				expect(screen.queryByText("AB")).toBeNull();
				await act(() => vi.runAllTimersAsync());
				expect(screen.getByText("AB")).toBeInTheDocument();
			} finally {
				vi.useRealTimers();
			}
		});

		it("delays fallback by 200ms when src is provided", async () => {
			vi.useFakeTimers();
			try {
				render(<Avatar src="/avatar.png" fallback="AB" />);
				// delayMs=200: fallback must not appear before 200ms
				await act(() => vi.advanceTimersByTimeAsync(199));
				expect(screen.queryByText("AB")).toBeNull();
				await act(() => vi.advanceTimersByTimeAsync(1));
				expect(screen.getByText("AB")).toBeInTheDocument();
			} finally {
				vi.useRealTimers();
			}
		});
	});

	describe("ref", () => {
		it("forwards ref to the root span element", () => {
			const ref = React.createRef<HTMLSpanElement>();
			render(<Avatar ref={ref} data-testid="avatar" />);
			expect(ref.current).toBeInstanceOf(HTMLSpanElement);
			expect(ref.current).toBe(screen.getByTestId("avatar"));
		});
	});
});
