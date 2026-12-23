import "@testing-library/jest-dom";

// ResizeObserver is used by multiple Radix UI primitives (Slider, NavigationMenu,
// Select, etc.) for size tracking. jsdom doesn't implement it.
globalThis.ResizeObserver = class ResizeObserver {
	observe() {}
	unobserve() {}
	disconnect() {}
} as unknown as typeof ResizeObserver;

// scrollIntoView is called by Typeahead when navigating options.
// jsdom doesn't implement layout, so this file stubs it.
Element.prototype.scrollIntoView = () => {};

// hasPointerCapture is called by Radix UI Select's pointer event handler.
// jsdom doesn't implement the Pointer Events API.
Element.prototype.hasPointerCapture = () => false;
Element.prototype.setPointerCapture = () => {};
Element.prototype.releasePointerCapture = () => {};
