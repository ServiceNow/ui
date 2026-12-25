import assert from "node:assert/strict";
import { chromium } from "playwright";

const { SN_INSTANCE_URL, SN_USERNAME, SN_PASSWORD } = process.env;
assert(
	SN_INSTANCE_URL && SN_USERNAME && SN_PASSWORD,
	"Set SN_INSTANCE_URL, SN_USERNAME, and SN_PASSWORD.",
);

const PAGE = "x_snc_nsu_lf_now.do";
const PLATFORM_ERRORS = [/^\[loadAndActivateAiEngagementBehavior\]/];

const browser = await chromium.launch();
try {
	const page = await browser.newPage({ baseURL: SN_INSTANCE_URL });

	await page.goto("/login.do");
	await page.locator("#user_name").fill(SN_USERNAME);
	await page.locator("#user_password").fill(SN_PASSWORD);
	await page.locator("#sysverb_login").click();
	await page.waitForURL((url) => !url.pathname.endsWith("/login.do"));

	const errors = [];
	page.on("pageerror", (error) => errors.push(error.message));
	page.on("console", (message) => {
		if (message.type() !== "error") return;
		if (PLATFORM_ERRORS.some((pattern) => pattern.test(message.text()))) return;
		errors.push(message.text());
	});

	await page.goto(`/${PAGE}`);
	await page.locator(".ds-list:not([aria-busy]) .ds-list__table").waitFor();

	const radius = await page
		.getByRole("button", { name: /^\+ New/ })
		.evaluate((button) => getComputedStyle(button).borderRadius);
	assert.notEqual(radius, "0px", "The component styles did not apply.");
	assert.deepEqual(errors, [], "The page logged errors.");

	console.log(`Smoke test passed: ${PAGE}`);
} finally {
	await browser.close();
}
