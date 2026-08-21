/**
 * Parsing the session envelope. Shapes follow the platform's
 * `SessionNotification`: `type` names the bucket (`gs.addInfoMessage` →
 * `"info"`), plus `text` and `childNotifications`.
 */
import { describe, expect, it } from "vitest";
import { readSessionMessages, SESSION_MESSAGE_HEADERS } from "./messages";

describe("SESSION_MESSAGE_HEADERS", () => {
	it("asks for notifications by the header the platform reads", () => {
		expect(SESSION_MESSAGE_HEADERS).toEqual({
			"X-WantSessionNotificationMessages": "true",
		});
	});
});

describe("readSessionMessages", () => {
	it("reads a notification and maps its bucket to a level", () => {
		expect(
			readSessionMessages({
				session: { notifications: [{ type: "info", text: "queued" }] },
			}),
		).toEqual([{ level: "info", message: "queued" }]);
	});

	it("maps the levels the platform sends", () => {
		const levels = ["info", "warning", "error"].map(
			(type) =>
				readSessionMessages({
					session: { notifications: [{ type, text: "x" }] },
				})[0].level,
		);
		expect(levels).toEqual(["info", "warning", "error"]);
	});

	it("treats an unknown bucket as informational rather than dropping it", () => {
		expect(
			readSessionMessages({
				session: { notifications: [{ type: "chatter", text: "still useful" }] },
			}),
		).toEqual([{ level: "info", message: "still useful" }]);
	});

	it("reduces markup to its text, as the form-load path does", () => {
		expect(
			readSessionMessages({
				session: {
					notifications: [
						{
							type: "info",
							text: '<a href="x.do">Open&nbsp;the&amp;record</a>',
						},
					],
				},
			}),
		).toEqual([{ level: "info", message: "Open the&record" }]);
	});

	it("keeps every notification, in server order", () => {
		expect(
			readSessionMessages({
				session: {
					notifications: [
						{ type: "info", text: "first" },
						{ type: "error", text: "second" },
					],
				},
			}),
		).toEqual([
			{ level: "info", message: "first" },
			{ level: "error", message: "second" },
		]);
	});

	it("descends into a structured notification's children", () => {
		expect(
			readSessionMessages({
				session: {
					notifications: [
						{
							type: "info",
							text: "parent",
							childNotifications: [{ type: "error", text: "child" }],
						},
					],
				},
			}),
		).toEqual([
			{ level: "info", message: "parent" },
			{ level: "error", message: "child" },
		]);
	});

	it("drops empty text", () => {
		expect(
			readSessionMessages({
				session: { notifications: [{ type: "info", text: "   " }] },
			}),
		).toEqual([]);
	});

	// A shape we don't understand must not take out the write that carried it.
	it("ignores anything that isn't the expected envelope", () => {
		for (const payload of [
			undefined,
			null,
			"",
			42,
			{},
			{ session: null },
			{ session: {} },
			{ session: { notifications: null } },
			{ session: { notifications: "info" } },
			{ session: { notifications: [null, 7, "x"] } },
			{ session: { notifications: [{ type: 1, text: 2 }] } },
		])
			expect(readSessionMessages(payload)).toEqual([]);
	});
});
