import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import {
	afterEach,
	beforeEach,
	describe,
	expect,
	it,
	type MockInstance,
	vi,
} from "vitest";
import { Dialog, DialogContent, DialogTitle } from "./Dialog";
import { FieldA11yContext } from "./FieldWrapper";
import { Typeahead } from "./Typeahead";

const OPTIONS = [
	{ value: "apple", label: "Apple" },
	{ value: "banana", label: "Banana" },
	{ value: "cherry", label: "Cherry" },
];

function setup(props: Partial<React.ComponentProps<typeof Typeahead>> = {}) {
	const onSearch = vi.fn();
	const onSelect = vi.fn();
	render(
		<Typeahead
			options={OPTIONS}
			onSearch={onSearch}
			onSelect={onSelect}
			{...props}
		/>,
	);
	return { onSearch, onSelect, input: screen.getByRole("combobox") };
}

describe("Typeahead", () => {
	let hasFocus: MockInstance<Document["hasFocus"]>;

	beforeEach(() => {
		hasFocus = vi.spyOn(document, "hasFocus").mockReturnValue(true);
	});

	afterEach(() => {
		hasFocus.mockRestore();
	});

	describe("base structure", () => {
		it("renders a combobox input", () => {
			setup();
			expect(screen.getByRole("combobox")).toBeInTheDocument();
		});

		it("applies ds-input to the input element", () => {
			setup();
			expect(screen.getByRole("combobox")).toHaveClass("ds-input");
		});

		it("applies ds-typeahead to the root element", () => {
			const { container } = render(
				<Typeahead options={OPTIONS} onSearch={vi.fn()} onSelect={vi.fn()} />,
			);
			expect(container.firstChild).toHaveClass("ds-typeahead");
		});
	});

	describe("placeholder", () => {
		it("defaults to Search…", () => {
			setup();
			expect(screen.getByPlaceholderText("Search…")).toBeInTheDocument();
		});

		it("accepts a custom placeholder", () => {
			setup({ placeholder: "Find users…" });
			expect(screen.getByPlaceholderText("Find users…")).toBeInTheDocument();
		});
	});

	describe("panel — opens on focus", () => {
		it("shows a listbox when focused", async () => {
			const { input } = setup();
			await userEvent.click(input);
			expect(screen.getByRole("listbox")).toBeInTheDocument();
		});

		it("shows options when the list is open", async () => {
			const { input } = setup();
			await userEvent.click(input);
			expect(screen.getAllByRole("option")).toHaveLength(OPTIONS.length);
		});

		it("closes on Escape", async () => {
			const { input } = setup();
			await userEvent.click(input);
			expect(screen.getByRole("listbox")).toBeInTheDocument();
			await userEvent.keyboard("{Escape}");
			expect(screen.queryByRole("listbox")).toBeNull();
		});
	});

	describe("panel — status messages", () => {
		it("shows promptMessage when the query is empty", async () => {
			setup({ options: [], promptMessage: "Start typing to search" });
			await userEvent.click(screen.getByRole("combobox"));
			expect(screen.getByText("Start typing to search")).toBeInTheDocument();
		});

		it("shows emptyMessage when a non-empty query yields no options", async () => {
			setup({ options: [], emptyMessage: "Nothing here" });
			await userEvent.type(screen.getByRole("combobox"), "xyz");
			expect(screen.getByText("Nothing here")).toBeInTheDocument();
		});

		it("shows loading indicator when loading is true", async () => {
			setup({ loading: true });
			await userEvent.click(screen.getByRole("combobox"));
			expect(screen.getByText("Searching…")).toBeInTheDocument();
		});

		it("shows error message when error is provided", async () => {
			setup({ error: "Failed to load" });
			await userEvent.click(screen.getByRole("combobox"));
			expect(screen.getByText("Failed to load")).toBeInTheDocument();
		});
	});

	describe("onSearch", () => {
		it("calls onSearch when the user types", async () => {
			const { onSearch, input } = setup();
			await userEvent.type(input, "ap");
			expect(onSearch).toHaveBeenLastCalledWith("ap");
		});
	});

	describe("onSelect", () => {
		it("calls onSelect when an option is clicked", async () => {
			const { onSelect, input } = setup();
			await userEvent.click(input);
			const options = screen.getAllByRole("option");
			await userEvent.click(options[0]);
			expect(onSelect).toHaveBeenCalledWith(OPTIONS[0]);
		});

		it("closes the panel after selection", async () => {
			const { input } = setup();
			await userEvent.click(input);
			await userEvent.click(screen.getAllByRole("option")[0]);
			expect(screen.queryByRole("listbox")).toBeNull();
		});
	});

	describe("keyboard navigation", () => {
		it("ArrowDown highlights the first option", async () => {
			const { input } = setup();
			await userEvent.click(input);
			await userEvent.keyboard("{ArrowDown}");
			expect(screen.getAllByRole("option")[0]).toHaveAttribute(
				"aria-selected",
				"true",
			);
		});

		it("ArrowDown then ArrowDown highlights the second option", async () => {
			const { input } = setup();
			await userEvent.click(input);
			await userEvent.keyboard("{ArrowDown}{ArrowDown}");
			expect(screen.getAllByRole("option")[1]).toHaveAttribute(
				"aria-selected",
				"true",
			);
		});

		it("ArrowUp clamps at the first option", async () => {
			const { input } = setup();
			await userEvent.click(input);
			await userEvent.keyboard("{ArrowDown}{ArrowUp}");
			// After Down then Up we should be at index 0
			expect(screen.getAllByRole("option")[0]).toHaveAttribute(
				"aria-selected",
				"true",
			);
		});

		it("Enter selects the highlighted option", async () => {
			const { onSelect, input } = setup();
			await userEvent.click(input);
			await userEvent.keyboard("{ArrowDown}{Enter}");
			expect(onSelect).toHaveBeenCalledWith(OPTIONS[0]);
		});

		it("Enter does nothing when no option is highlighted", async () => {
			const { onSelect, input } = setup();
			await userEvent.click(input);
			await userEvent.keyboard("{Enter}");
			expect(onSelect).not.toHaveBeenCalled();
		});

		it("ArrowDown opens the panel when closed", async () => {
			const { input } = setup();
			await userEvent.click(input);
			await userEvent.keyboard("{Escape}");
			expect(screen.queryByRole("listbox")).toBeNull();
			await userEvent.keyboard("{ArrowDown}");
			expect(screen.getByRole("listbox")).toBeInTheDocument();
		});
	});

	describe("clear button", () => {
		it("shows clear button when onClear and valueLabel are provided", () => {
			setup({ onClear: vi.fn(), valueLabel: "Alice" });
			expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();
		});

		it("hides clear button when valueLabel is empty", () => {
			setup({ onClear: vi.fn(), valueLabel: "" });
			expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
		});

		it("hides clear button when onClear is not provided", () => {
			setup({ valueLabel: "Alice" });
			expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
		});

		it("hides clear button when disabled even if valueLabel is set", () => {
			setup({ onClear: vi.fn(), valueLabel: "Alice", disabled: true });
			expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
		});

		it("calls onClear when the clear button is clicked", async () => {
			const onClear = vi.fn();
			const { onSearch } = setup({ onClear, valueLabel: "Alice" });
			await userEvent.click(screen.getByRole("button", { name: "Clear" }));
			expect(onClear).toHaveBeenCalled();
			expect(onSearch).toHaveBeenCalledWith("");
		});

		it("shows clear button after typing a non-empty search", async () => {
			const { input } = setup({ onClear: vi.fn() });
			await userEvent.type(input, "ap");
			expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();
		});
	});

	describe("leaving the input", () => {
		function setupWithNeighbour(
			props: Partial<React.ComponentProps<typeof Typeahead>> = {},
		) {
			const view = setup({ valueLabel: "Alice", onClear: vi.fn(), ...props });
			render(<button type="button">Neighbour</button>);
			return view;
		}

		it("drops unpicked text and shows the label again", async () => {
			const { input } = setupWithNeighbour();
			await userEvent.type(input, "Bob");
			expect(input).toHaveValue("Bob");
			await userEvent.click(screen.getByRole("button", { name: "Neighbour" }));
			expect(input).toHaveValue("Alice");
		});

		it("drops unpicked text when Tab moves focus away", async () => {
			const { input } = setupWithNeighbour();
			await userEvent.type(input, "Bob");
			await userEvent.tab();
			await userEvent.tab();
			expect(input).not.toHaveFocus();
			expect(input).toHaveValue("Alice");
		});

		it("keeps the text and the panel while focus moves to the clear button", async () => {
			const { input } = setupWithNeighbour();
			await userEvent.type(input, "Bob");
			await userEvent.tab();
			expect(screen.getByRole("button", { name: "Clear" })).toHaveFocus();
			expect(input).toHaveValue("Bob");
			expect(screen.getByRole("listbox")).toBeInTheDocument();
		});

		it("closes the panel, and Shift+Tab reopens it", async () => {
			const { input } = setupWithNeighbour();
			await userEvent.type(input, "Ap");
			await userEvent.tab();
			await userEvent.tab();
			expect(screen.queryByRole("listbox")).toBeNull();
			await userEvent.tab({ shift: true });
			await userEvent.tab({ shift: true });
			expect(input).toHaveFocus();
			expect(screen.getByRole("listbox")).toBeInTheDocument();
		});

		it("asks the parent to clear its results once when typed text is dropped", async () => {
			const { input, onSearch } = setupWithNeighbour();
			await userEvent.type(input, "a");
			onSearch.mockClear();
			await userEvent.tab();
			await userEvent.tab();
			expect(onSearch).toHaveBeenCalledTimes(1);
			expect(onSearch).toHaveBeenCalledWith("");
		});

		it("does not search when nothing was typed", async () => {
			const { input, onSearch } = setupWithNeighbour();
			await userEvent.click(input);
			await userEvent.tab();
			await userEvent.tab();
			expect(onSearch).not.toHaveBeenCalled();
		});

		it("scrolls the highlighted last option into view when the panel reopens", async () => {
			const scrollIntoView = vi.spyOn(Element.prototype, "scrollIntoView");
			const manyOptions = Array.from({ length: 30 }, (_, i) => ({
				value: `v${i}`,
				label: `Option ${i}`,
			}));
			const { input } = setupWithNeighbour({ options: manyOptions });
			await userEvent.click(input);
			await userEvent.keyboard("{ArrowDown}".repeat(30));
			await userEvent.keyboard("{Escape}");
			scrollIntoView.mockClear();
			await userEvent.keyboard("{ArrowDown}");
			expect(screen.getByRole("listbox")).toBeInTheDocument();
			expect(scrollIntoView).toHaveBeenCalledTimes(1);
			scrollIntoView.mockRestore();
		});

		it("does not scroll again while the panel stays open and re-renders", async () => {
			const scrollIntoView = vi.spyOn(Element.prototype, "scrollIntoView");
			const { input } = setupWithNeighbour();
			await userEvent.click(input);
			await userEvent.keyboard("{ArrowDown}");
			scrollIntoView.mockClear();
			fireEvent.scroll(window);
			fireEvent.scroll(window);
			expect(scrollIntoView).not.toHaveBeenCalled();
			scrollIntoView.mockRestore();
		});

		it("keeps focus, text and panel when a non-option row is clicked", async () => {
			const { input } = setupWithNeighbour({ options: [] });
			await userEvent.type(input, "zz");
			await userEvent.click(screen.getByText("No matches"));
			expect(input).toHaveFocus();
			expect(input).toHaveValue("zz");
			expect(screen.getByRole("listbox")).toBeInTheDocument();
		});

		it("keeps the typed text after Escape closes the panel", async () => {
			const { input } = setupWithNeighbour();
			await userEvent.type(input, "Bob");
			await userEvent.keyboard("{Escape}");
			expect(screen.queryByRole("listbox")).toBeNull();
			expect(input).toHaveFocus();
			expect(input).toHaveValue("Bob");
		});

		it("picks the highlighted option with the keyboard, then leaves cleanly", async () => {
			const { input, onSelect } = setupWithNeighbour();
			await userEvent.type(input, "Ap");
			await userEvent.keyboard("{ArrowDown}{Enter}");
			expect(onSelect).toHaveBeenCalledTimes(1);
			expect(onSelect).toHaveBeenCalledWith(OPTIONS[0]);
			await userEvent.tab();
			await userEvent.tab();
			expect(onSelect).toHaveBeenCalledTimes(1);
		});

		it("keeps the text when the window loses focus", async () => {
			const { input } = setupWithNeighbour();
			await userEvent.type(input, "Bob");
			hasFocus.mockReturnValue(false);
			fireEvent.blur(input);
			hasFocus.mockReturnValue(true);
			expect(input).toHaveFocus();
			expect(input).toHaveValue("Bob");
		});

		it("keeps the text when the window loses focus and the input is focused again", async () => {
			const { input } = setupWithNeighbour();
			await userEvent.type(input, "Bob");
			hasFocus.mockReturnValue(false);
			fireEvent.blur(input);
			hasFocus.mockReturnValue(true);
			fireEvent.focus(input);
			expect(input).toHaveValue("Bob");
		});

		it("keeps the panel open and does not search when the window loses focus", async () => {
			const { input, onSearch } = setupWithNeighbour();
			await userEvent.type(input, "Bob");
			onSearch.mockClear();
			hasFocus.mockReturnValue(false);
			fireEvent.blur(input);
			hasFocus.mockReturnValue(true);
			expect(screen.getByRole("listbox")).toBeInTheDocument();
			expect(onSearch).not.toHaveBeenCalled();
		});

		it("does not search when focus moves to the clear button", async () => {
			const { input, onSearch } = setupWithNeighbour();
			await userEvent.type(input, "Bob");
			onSearch.mockClear();
			await userEvent.tab();
			expect(screen.getByRole("button", { name: "Clear" })).toHaveFocus();
			expect(onSearch).not.toHaveBeenCalled();
		});

		it("keeps the text and panel when focus moves into the panel", async () => {
			const { input, onSearch } = setupWithNeighbour();
			await userEvent.type(input, "Bob");
			onSearch.mockClear();
			fireEvent.blur(input, { relatedTarget: screen.getByRole("listbox") });
			expect(input).toHaveValue("Bob");
			expect(screen.getByRole("listbox")).toBeInTheDocument();
			expect(onSearch).not.toHaveBeenCalled();
		});

		it("shows the label, not the dropped text, when the input is focused again", async () => {
			const { input } = setupWithNeighbour();
			await userEvent.type(input, "Bob");
			await userEvent.tab();
			await userEvent.tab();
			await userEvent.tab({ shift: true });
			await userEvent.tab({ shift: true });
			expect(input).toHaveFocus();
			expect(input).toHaveValue("Alice");
		});

		it("keeps focus on the input and the panel working after the clear button is pressed with the keyboard", async () => {
			function Harness() {
				const [selected, setSelected] = React.useState(true);
				return (
					<Typeahead
						options={OPTIONS}
						valueLabel={selected ? "Alice" : ""}
						onSearch={vi.fn()}
						onSelect={vi.fn()}
						onClear={() => setSelected(false)}
					/>
				);
			}
			render(<Harness />);
			const input = screen.getByRole("combobox");
			await userEvent.click(input);
			await userEvent.tab();
			await userEvent.keyboard("{Enter}");
			expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
			expect(input).toHaveFocus();
			expect(input).toHaveValue("");
			expect(screen.queryByRole("listbox")).toBeNull();
			expect(document.body.style.overflow).not.toBe("hidden");
		});

		it("closes the panel when the clear button is clicked with the mouse", async () => {
			const { input } = setupWithNeighbour();
			await userEvent.click(input);
			expect(screen.getByRole("listbox")).toBeInTheDocument();
			await userEvent.click(screen.getByRole("button", { name: "Clear" }));
			expect(input).toHaveFocus();
			expect(screen.queryByRole("listbox")).toBeNull();
		});

		it("opens the panel again when the user types after clearing", async () => {
			const { input } = setupWithNeighbour();
			await userEvent.click(screen.getByRole("button", { name: "Clear" }));
			await userEvent.type(input, "a");
			expect(screen.getByRole("listbox")).toBeInTheDocument();
		});

		it("keeps the picked option when the input is left", async () => {
			const { input, onSelect } = setupWithNeighbour();
			await userEvent.type(input, "Ap");
			await userEvent.click(screen.getByRole("option", { name: "Apple" }));
			expect(onSelect).toHaveBeenCalledWith(OPTIONS[0]);
			await userEvent.click(screen.getByRole("button", { name: "Neighbour" }));
			expect(onSelect).toHaveBeenCalledTimes(1);
		});
	});

	describe("selectedValue", () => {
		it("shows a check icon next to the currently selected option", async () => {
			const { input } = setup({ selectedValue: "apple" });
			await userEvent.click(input);
			const appleOption = screen.getAllByRole("option")[0];
			expect(
				appleOption.querySelector(".ds-select-item__indicator svg"),
			).toBeInTheDocument();
		});

		it("does not show a check icon for non-selected options", async () => {
			const { input } = setup({ selectedValue: "apple" });
			await userEvent.click(input);
			const bananaOption = screen.getAllByRole("option")[1];
			expect(
				bananaOption.querySelector(".ds-select-item__indicator svg"),
			).toBeNull();
		});
	});

	describe("renderOption", () => {
		it("uses custom renderOption when provided", async () => {
			const { input } = setup({
				renderOption: (opt) => <strong>{opt.label.toUpperCase()}</strong>,
			});
			await userEvent.click(input);
			expect(screen.getByText("APPLE")).toBeInTheDocument();
		});

		it("falls back to option.label when renderOption is not provided", async () => {
			const { input } = setup();
			await userEvent.click(input);
			expect(screen.getByText("Apple")).toBeInTheDocument();
		});
	});

	describe("invalid", () => {
		it("sets aria-invalid when invalid is true", () => {
			setup({ invalid: true });
			expect(screen.getByRole("combobox")).toHaveAttribute(
				"aria-invalid",
				"true",
			);
		});

		it("does not set aria-invalid when invalid is false", () => {
			setup({ invalid: false });
			expect(screen.getByRole("combobox")).not.toHaveAttribute("aria-invalid");
		});
	});

	describe("disabled", () => {
		it("disables the input when disabled is true", () => {
			setup({ disabled: true });
			expect(screen.getByRole("combobox")).toBeDisabled();
		});
	});

	describe("aria-label", () => {
		it("sets aria-label on the input", () => {
			setup({ "aria-label": "Search users" });
			expect(screen.getByRole("combobox")).toHaveAttribute(
				"aria-label",
				"Search users",
			);
		});
	});

	describe("className", () => {
		it("merges custom className on the root element", () => {
			const { container } = render(
				<Typeahead
					options={OPTIONS}
					onSearch={vi.fn()}
					onSelect={vi.fn()}
					className="extra"
				/>,
			);
			expect(container.firstChild).toHaveClass("ds-typeahead", "extra");
		});
	});

	describe("size", () => {
		it("defaults to md", () => {
			const { input } = setup();
			expect(input).toHaveClass("ds-input--md");
		});

		it.each([
			"xs",
			"sm",
			"md",
			"lg",
		] as const)("applies %s size class to the input", (size) => {
			const { input } = setup({ size });
			expect(input).toHaveClass(`ds-input--${size}`);
		});
	});

	describe("field a11y context", () => {
		it("takes id/aria-describedby/aria-invalid from the nearest field", () => {
			render(
				<FieldA11yContext.Provider
					value={{
						id: "f1",
						hintId: "f1-hint",
						describedBy: "f1-hint",
						invalid: true,
					}}
				>
					<Typeahead options={OPTIONS} onSearch={vi.fn()} onSelect={vi.fn()} />
				</FieldA11yContext.Provider>,
			);
			const input = screen.getByRole("combobox");
			expect(input).toHaveAttribute("id", "f1");
			expect(input).toHaveAttribute("aria-describedby", "f1-hint");
			expect(input).toHaveAttribute("aria-invalid", "true");
		});

		it("lets an explicit prop win over the field's context", () => {
			render(
				<FieldA11yContext.Provider
					value={{
						id: "f1",
						hintId: undefined,
						describedBy: "f1-hint",
						invalid: true,
					}}
				>
					<Typeahead
						options={OPTIONS}
						onSearch={vi.fn()}
						onSelect={vi.fn()}
						id="own-id"
						invalid={false}
					/>
				</FieldA11yContext.Provider>,
			);
			const input = screen.getByRole("combobox");
			expect(input).toHaveAttribute("id", "own-id");
			expect(input).not.toHaveAttribute("aria-invalid");
		});

		it("falls back to a generated id outside a field", () => {
			setup();
			const input = screen.getByRole("combobox");
			expect(input).toHaveAttribute("id");
			expect(input).not.toHaveAttribute("aria-describedby");
			expect(input).not.toHaveAttribute("aria-invalid");
		});
	});

	describe("when options change", () => {
		it("keeps the highlight on the same option when it moves", async () => {
			const props = { onSearch: vi.fn(), onSelect: vi.fn() };
			const { rerender } = render(<Typeahead options={OPTIONS} {...props} />);
			await userEvent.click(screen.getByRole("combobox"));
			await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
			rerender(<Typeahead options={[OPTIONS[0], OPTIONS[2]]} {...props} />);
			expect(screen.getByRole("option", { name: "Cherry" })).toHaveAttribute(
				"aria-selected",
				"true",
			);
			await userEvent.keyboard("{Enter}");
			expect(props.onSelect).toHaveBeenCalledWith(OPTIONS[2]);
		});

		it("clears the highlight when its option is gone", async () => {
			const props = { onSearch: vi.fn(), onSelect: vi.fn() };
			const { rerender } = render(<Typeahead options={OPTIONS} {...props} />);
			await userEvent.click(screen.getByRole("combobox"));
			await userEvent.keyboard("{ArrowDown}{ArrowDown}");
			rerender(
				<Typeahead
					options={[
						{ value: "kiwi", label: "Kiwi" },
						{ value: "lime", label: "Lime" },
					]}
					{...props}
				/>,
			);
			for (const option of screen.getAllByRole("option")) {
				expect(option).toHaveAttribute("aria-selected", "false");
			}
			await userEvent.keyboard("{Enter}");
			expect(props.onSelect).not.toHaveBeenCalled();
		});

		it("re-measures the row cap when the list resizes", async () => {
			let resized = () => {};
			vi.stubGlobal(
				"ResizeObserver",
				class {
					constructor(callback: () => void) {
						resized = callback;
					}
					observe() {}
					disconnect() {}
				},
			);
			const rect = vi
				.spyOn(Element.prototype, "getBoundingClientRect")
				.mockImplementation(function (this: Element) {
					const height = this.classList.contains("ds-typeahead__option")
						? 20
						: 0;
					return { height, top: 0, bottom: 0, left: 0, width: 0 } as DOMRect;
				});
			const props = {
				onSearch: vi.fn(),
				onSelect: vi.fn(),
				maxVisibleOptions: 2,
			};
			const { rerender } = render(
				<Typeahead options={[]} loading {...props} />,
			);
			await userEvent.click(screen.getByRole("combobox"));
			rerender(<Typeahead options={OPTIONS} {...props} />);
			act(() => resized());
			expect(screen.getByRole("listbox")).toHaveStyle({ maxHeight: "40px" });
			rect.mockRestore();
			vi.unstubAllGlobals();
		});
	});

	describe("inside a modal Dialog", () => {
		function setupInDialog() {
			const onOpenChange = vi.fn();
			const onSelect = vi.fn();
			render(
				<Dialog open onOpenChange={onOpenChange}>
					<DialogContent>
						<DialogTitle>Edit</DialogTitle>
						<Typeahead
							aria-label="Requested for"
							options={OPTIONS}
							onSearch={vi.fn()}
							onSelect={onSelect}
						/>
					</DialogContent>
				</Dialog>,
			);
			return { onOpenChange, onSelect, input: screen.getByRole("combobox") };
		}

		it("selects an option by mouse (the panel isn't pointer-events: none)", async () => {
			const { onSelect, onOpenChange, input } = setupInDialog();
			await userEvent.click(input);
			await userEvent.click(screen.getByRole("option", { name: "Banana" }));
			expect(onSelect).toHaveBeenCalledWith(OPTIONS[1]);
			expect(onOpenChange).not.toHaveBeenCalled();
		});

		it("Escape closes only the list; a second Escape closes the dialog", async () => {
			const { onOpenChange, input } = setupInDialog();
			await userEvent.click(input);
			expect(screen.getByRole("listbox")).toBeInTheDocument();
			await userEvent.keyboard("{Escape}");
			expect(screen.queryByRole("listbox")).toBeNull();
			expect(onOpenChange).not.toHaveBeenCalled();
			await userEvent.keyboard("{Escape}");
			expect(onOpenChange).toHaveBeenCalledWith(false);
		});
	});
});
