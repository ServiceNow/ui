/**
 * Parsing the session envelope. Shapes follow the platform's
 * `SessionNotification`: `type` names the bucket (`gs.addInfoMessage` →
 * `"info"`), plus `text`, `childNotifications`, and the text-less control
 * entries that ride in the same array.
 */
import { describe, expect, it } from "vitest";
import {
	readSessionMessages,
	SESSION_MESSAGE_HEADERS,
	stripMessageHtml,
} from "./messages";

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
		).toEqual([{ level: "neutral", message: "queued" }]);
	});

	it("maps the levels the platform sends", () => {
		const levels = ["info", "warning", "error"].map(
			(type) =>
				readSessionMessages({
					session: { notifications: [{ type, text: "x" }] },
				})[0].level,
		);
		expect(levels).toEqual(["neutral", "caution", "negative"]);
	});

	it("treats an unknown bucket as informational rather than dropping it", () => {
		expect(
			readSessionMessages({
				session: { notifications: [{ type: "chatter", text: "still useful" }] },
			}),
		).toEqual([{ level: "neutral", message: "still useful" }]);
	});

	/** `gs.addInfoMessage` text is plain, so it is taken as written. */
	it("takes the text as written, angle brackets and all", () => {
		expect(
			readSessionMessages({
				session: {
					notifications: [
						{ type: "error", text: "amount must be < 1000 > 0 (A&B rule)" },
					],
				},
			}),
		).toEqual([
			{ level: "negative", message: "amount must be < 1000 > 0 (A&B rule)" },
		]);
	});

	it("keeps the line breaks a rule composed", () => {
		expect(
			readSessionMessages({
				session: {
					notifications: [{ type: "info", text: "first line\nsecond line" }],
				},
			}),
		).toEqual([{ level: "neutral", message: "first line\nsecond line" }]);
	});

	it("trims surrounding whitespace", () => {
		expect(
			readSessionMessages({
				session: { notifications: [{ type: "info", text: "  padded  " }] },
			}),
		).toEqual([{ level: "neutral", message: "padded" }]);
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
			{ level: "neutral", message: "first" },
			{ level: "negative", message: "second" },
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
			{ level: "neutral", message: "parent" },
			{ level: "negative", message: "child" },
		]);
	});

	/**
	 * Captured from a blocked delete on a live instance. The rule's message and a
	 * `session_change` control signal arrive in the same array; only the first is
	 * for the user.
	 */
	it("ignores the control signals that ride alongside", () => {
		expect(
			readSessionMessages({
				error: {
					detail: "…aborted by Business Rule…",
					message: "Operation Failed",
				},
				status: "failure",
				session: {
					notifications: [
						{
							type: "info",
							text: "demo: an approved claim may not be deleted",
						},
						{
							type: "ui_notification",
							notification_attributes: { session_domain: "global" },
							notification_type: "session_change",
						},
					],
				},
			}),
		).toEqual([
			{
				level: "neutral",
				message: "demo: an approved claim may not be deleted",
			},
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

describe("stripMessageHtml", () => {
	it("decodes the entities the platform emits", () => {
		expect(stripMessageHtml("a&amp;b&nbsp;c &quot;e&quot;")).toBe(
			'a&b\u00a0c "e"',
		);
	});

	it("leaves an unrecognized entity alone", () => {
		expect(stripMessageHtml("a &weird; b")).toBe("a &weird; b");
	});

	it("replaces an out-of-range numeric entity, per the HTML spec", () => {
		expect(stripMessageHtml("&#65;&#x42; &#1114112;")).toBe("AB \ufffd");
	});

	it("collapses runs of spaces but keeps line breaks", () => {
		expect(stripMessageHtml("one \n  two")).toBe("one \ntwo");
	});

	it("leaves bare angle brackets in prose alone", () => {
		expect(stripMessageHtml("must be < 1000 > 0")).toBe("must be < 1000 > 0");
	});

	it("costs an encoded tag — decoded, then stripped", () => {
		expect(stripMessageHtml("use &lt;name&gt; here")).toBe("use here");
	});

	it("decodes named entities beyond the common few", () => {
		expect(stripMessageHtml("caf&eacute; &copy; &hellip;")).toBe("café © …");
	});

	it("decodes once, so double-encoded text stays visible", () => {
		expect(stripMessageHtml("&amp;lt;b&amp;gt;")).toBe("&lt;b&gt;");
	});

	it("joins inline tags to their neighbours", () => {
		expect(stripMessageHtml("x<b>bold</b>y")).toBe("xboldy");
		expect(
			stripMessageHtml(
				"Record <a href='a.do'>INC001</a> updated, see <a href=b>log</a>.",
			),
		).toBe("Record INC001 updated, see log.");
	});

	it("separates words at line breaks and block tags", () => {
		expect(stripMessageHtml("a<br>b")).toBe("a b");
		expect(stripMessageHtml("a<br />b")).toBe("a b");
		expect(stripMessageHtml("<p>one</p><p>two</p>")).toBe("one two");
		expect(stripMessageHtml("<ul><li>one</li><li>two</li></ul>")).toBe(
			"one two",
		);
	});

	it("adds no space before a line break or at either end", () => {
		expect(stripMessageHtml("line1<br>\nline2")).toBe("line1\nline2");
		expect(stripMessageHtml("<br>start")).toBe("start");
		expect(stripMessageHtml("end<br>")).toBe("end");
	});

	it("drops scripts, styles and comments with their content", () => {
		expect(stripMessageHtml("<script>alert(1)</script>after")).toBe("after");
		expect(stripMessageHtml("<style>.a{}</style>after")).toBe("after");
		expect(stripMessageHtml("a<!-- c -->b")).toBe("a b");
	});

	it("strips a tag left open at the end", () => {
		expect(stripMessageHtml("a <b")).toBe("a");
	});

	it("keeps text that only looks like a tag", () => {
		expect(stripMessageHtml("x<5 and 1<2>3")).toBe("x<5 and 1<2>3");
	});
});
