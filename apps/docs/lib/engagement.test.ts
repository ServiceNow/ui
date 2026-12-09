import { beforeEach, describe, expect, it } from "vitest";
import { engagementCounter } from "./engagement";

let time: number;
let visible: boolean;
let counter: ReturnType<typeof engagementCounter>;

beforeEach(() => {
	time = 0;
	visible = true;
	counter = engagementCounter(
		() => time,
		() => visible,
	);
});

const after = (ms: number) => {
	time += ms;
	counter.activity();
};

describe("engagementCounter", () => {
	it("counts the time between activity", () => {
		after(10_000);
		after(5_000);
		expect(counter.take()).toBe(15);
	});

	it("counts an idle gap as 30 seconds", () => {
		after(5 * 60_000);
		expect(counter.take()).toBe(30);
	});

	it("doesn't count time while the tab is hidden", () => {
		after(10_000);
		visible = false;
		after(0);
		time += 60_000;
		visible = true;
		after(0);
		after(5_000);
		expect(counter.take()).toBe(15);
	});

	it("starts over after take", () => {
		after(10_000);
		counter.take();
		time += 4_000;
		expect(counter.take()).toBe(4);
	});
});
