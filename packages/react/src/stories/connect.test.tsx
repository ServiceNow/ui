import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Connect, hasStoredConnection, useConnected } from "./connect";

function ConnectedFlag() {
	return <span data-testid="connected">{String(useConnected())}</span>;
}

async function openBanner() {
	const user = userEvent.setup();
	await user.click(screen.getByText("Connect to a live instance"));
	return user;
}

describe("Connect", () => {
	beforeEach(() => {
		sessionStorage.clear();
		const { origin, href } = window.location;
		Object.defineProperty(window, "location", {
			configurable: true,
			value: { origin, href, reload: vi.fn() },
		});
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it("renders children even when no instance is connected", () => {
		render(
			<Connect>
				<div data-testid="child" />
			</Connect>,
		);
		expect(screen.getByTestId("child")).toBeTruthy();
	});

	it("reports disconnected by default, with no stored connection", () => {
		render(
			<Connect>
				<ConnectedFlag />
			</Connect>,
		);
		expect(screen.getByTestId("connected").textContent).toBe("false");
		expect(hasStoredConnection()).toBe(false);
	});

	it("restores a previously connected session from sessionStorage on mount", () => {
		sessionStorage.setItem(
			"servicenow-storybook-connect",
			JSON.stringify({
				baseUrl: "https://dev1.service-now.com",
				authMode: "basic",
				username: "admin",
				password: "secret",
			}),
		);

		render(
			<Connect>
				<ConnectedFlag />
			</Connect>,
		);

		expect(screen.getByTestId("connected").textContent).toBe("true");
		expect(screen.getByText(/Connected to/)).toBeTruthy();
		expect(hasStoredConnection()).toBe(true);
	});

	it("stores a basic-auth connection and reloads once the test request resolves", async () => {
		const fetchMock = vi.fn().mockResolvedValue(
			Response.json({
				data: {
					GlideListLayout_Query: { __typename: "GlideListLayout_QueryType" },
				},
			}),
		);
		vi.stubGlobal("fetch", fetchMock);

		render(
			<Connect>
				<ConnectedFlag />
			</Connect>,
		);
		const user = await openBanner();

		await user.type(
			screen.getByPlaceholderText("https://your-instance.service-now.com"),
			"https://dev1.service-now.com",
		);
		await user.type(screen.getByPlaceholderText("admin"), "admin");
		await user.type(screen.getByPlaceholderText("••••••••"), "secret");
		await user.click(screen.getByRole("button", { name: "Connect" }));

		await waitFor(() => expect(window.location.reload).toHaveBeenCalled());

		expect(fetchMock).toHaveBeenCalledWith(
			"https://dev1.service-now.com/api/now/graphql",
			expect.objectContaining({
				method: "POST",
				headers: expect.objectContaining({
					Authorization: `Basic ${btoa("admin:secret")}`,
				}),
			}),
		);
		expect(hasStoredConnection()).toBe(true);
	});

	async function connectWithBasicAuth() {
		render(
			<Connect>
				<ConnectedFlag />
			</Connect>,
		);
		const user = await openBanner();

		await user.type(
			screen.getByPlaceholderText("https://your-instance.service-now.com"),
			"https://dev1.service-now.com",
		);
		await user.type(screen.getByPlaceholderText("admin"), "admin");
		await user.type(screen.getByPlaceholderText("••••••••"), "wrong");
		await user.click(screen.getByRole("button", { name: "Connect" }));
	}

	it("does not store a connection when GraphQL runs the request as guest", async () => {
		vi.stubGlobal(
			"fetch",
			vi
				.fn()
				.mockResolvedValue(
					Response.json({ data: { GlideListLayout_Query: null } }),
				),
		);

		await connectWithBasicAuth();

		expect(await screen.findByText(/ran the request as guest/)).toBeTruthy();
		expect(window.location.reload).not.toHaveBeenCalled();
		expect(hasStoredConnection()).toBe(false);
	});

	it("does not report rejected credentials when the response is not a GraphQL result", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue(new Response("<html></html>", { status: 200 })),
		);

		await connectWithBasicAuth();

		expect(
			await screen.findByText(/did not return a GraphQL result/),
		).toBeTruthy();
		expect(hasStoredConnection()).toBe(false);
	});

	it("does not store a connection when the instance responds with an error status", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue(new Response(null, { status: 401 })),
		);

		await connectWithBasicAuth();

		expect(await screen.findByText(/HTTP 401/)).toBeTruthy();
		expect(window.location.reload).not.toHaveBeenCalled();
		expect(hasStoredConnection()).toBe(false);
	});

	it("surfaces a failure message and does not store a connection when the request fails outright", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
		);

		render(
			<Connect>
				<ConnectedFlag />
			</Connect>,
		);
		const user = await openBanner();

		await user.type(
			screen.getByPlaceholderText("https://your-instance.service-now.com"),
			"https://dev1.service-now.com",
		);
		await user.type(screen.getByPlaceholderText("admin"), "admin");
		await user.type(screen.getByPlaceholderText("••••••••"), "secret");
		await user.click(screen.getByRole("button", { name: "Connect" }));

		expect(await screen.findByText(/Failed to fetch/)).toBeTruthy();
		expect(window.location.reload).not.toHaveBeenCalled();
		expect(hasStoredConnection()).toBe(false);
	});

	it("disconnects, clearing the stored connection and reloading", async () => {
		sessionStorage.setItem(
			"servicenow-storybook-connect",
			JSON.stringify({
				baseUrl: "https://dev1.service-now.com",
				authMode: "basic",
				username: "admin",
				password: "secret",
			}),
		);

		render(
			<Connect>
				<ConnectedFlag />
			</Connect>,
		);
		const user = userEvent.setup();
		await user.click(screen.getByRole("button", { name: "Disconnect" }));

		expect(hasStoredConnection()).toBe(false);
		expect(window.location.reload).toHaveBeenCalled();
	});

	it("reveals the CORS setup script once a base URL is entered, listing the data REST API namespaces", async () => {
		render(
			<Connect>
				<div />
			</Connect>,
		);
		const user = await openBanner();

		await user.type(
			screen.getByPlaceholderText("https://your-instance.service-now.com"),
			"https://dev1.service-now.com",
		);
		await user.click(screen.getByRole("button", { name: "View script" }));

		const script = screen.getByText(/sys_cors_rule/).textContent ?? "";
		expect(script).toContain("now/graphql");
		expect(script).toContain("now/ui");
		expect(script).toContain("now/table");
		expect(script).not.toContain("/oauth_token.do");
		expect(script).not.toContain('= "*";');
		expect(script).toContain("Authorization");
		expect(script).toContain("X-UserToken");
		expect(script).toContain("X-WantSessionNotificationMessages");
	});

	it("includes the OAuth token endpoint in the CORS script only in OAuth mode", async () => {
		render(
			<Connect>
				<div />
			</Connect>,
		);
		const user = await openBanner();

		await user.click(screen.getByLabelText("OAuth"));
		await user.type(
			screen.getByPlaceholderText("https://your-instance.service-now.com"),
			"https://dev1.service-now.com",
		);
		await user.click(screen.getByRole("button", { name: "View script" }));

		expect(screen.getByText(/sys_cors_rule/).textContent).toContain(
			"/oauth_token.do",
		);
	});

	it("surfaces a popup-blocked failure instead of entering the pending-code state", async () => {
		vi.spyOn(window, "open").mockReturnValue(null);

		render(
			<Connect>
				<div />
			</Connect>,
		);
		const user = await openBanner();

		await user.click(screen.getByLabelText("OAuth"));
		await user.type(
			screen.getByPlaceholderText("https://your-instance.service-now.com"),
			"https://dev1.service-now.com",
		);
		await user.click(screen.getByRole("button", { name: "Connect" }));

		expect(await screen.findByText(/Popup blocked/)).toBeTruthy();
		expect(screen.queryByText(/A new tab opened/)).toBeNull();
	});
});
