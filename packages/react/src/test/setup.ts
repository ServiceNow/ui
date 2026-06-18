import "@testing-library/jest-dom";

// ResizeObserver is used by multiple Radix UI primitives (Slider, NavigationMenu,
// Select, etc.) for size tracking. jsdom doesn't implement it.
globalThis.ResizeObserver = class ResizeObserver {
	observe() {}
	unobserve() {}
	disconnect() {}
} as unknown as typeof ResizeObserver;

// scrollIntoView is called by Typeahead when navigating options.
// jsdom doesn't implement layout, so we stub it out.
Element.prototype.scrollIntoView = () => {};
