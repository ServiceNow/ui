/**
 * Vite dev-server proxy so `storybook dev` can talk to a real ServiceNow
 * instance. NowForm/NowList call relative `/api/now/...` endpoints
 * (see packages/core/src/glide/api.ts) expecting same-origin auth
 * (`window.g_ck` + session cookie), which doesn't exist in the Storybook
 * iframe — those calls 404 unless something stands in for the instance
 * origin.
 *
 * Uses plain HTTP Basic auth rather than a real session/CSRF token: the
 * `/api/now/...` endpoints accept Basic auth directly (CSRF protection only
 * applies to cookie-based sessions), so no login round-trip is needed.
 * Env vars default to a local PDI's `admin`/`admin`, mirroring how other
 * ServiceNow local dev-server proxies default their instance credentials.
 */
import type { ProxyOptions } from "vite";

/**
 * Whether the proxy target answers an authenticated `/api/now` request.
 * Stories use this (via `__INSTANCE_AVAILABLE__`) to pick live vs. fixture
 * samples, so an unreachable instance falls back to mock data instead of
 * rendering failed requests.
 */
export async function isInstanceAvailable(): Promise<boolean> {
	const { target, authHeader } = getInstanceSettings();
	try {
		const response = await fetch(
			`${target}/api/now/table/sys_user?sysparm_limit=1`,
			{
				headers: { Authorization: authHeader, Accept: "application/json" },
				signal: AbortSignal.timeout(3000),
			},
		);
		return response.ok;
	} catch {
		return false;
	}
}

function getInstanceSettings() {
	const target = process.env.STORYBOOK_INSTANCE_URL || "http://localhost:8080";
	const username = process.env.STORYBOOK_USERNAME || "admin";
	const password = process.env.STORYBOOK_PASSWORD || "admin";
	const authHeader = `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`;
	return { target, username, authHeader };
}

export function getInstanceProxyConfig(): Record<string, ProxyOptions> {
	const { target, username, authHeader } = getInstanceSettings();

	console.log(`[storybook] Proxying /api -> ${target} (user "${username}").`);

	return {
		"/api": {
			target,
			changeOrigin: true,
			configure: (proxy) => {
				proxy.on("proxyReq", (proxyReq) => {
					proxyReq.setHeader("Authorization", authHeader);
				});
				proxy.on("error", (err) => {
					console.error(
						`[storybook] /api proxy error: ${err.message} — is an instance running at ${target}? Override with STORYBOOK_INSTANCE_URL / STORYBOOK_USERNAME / STORYBOOK_PASSWORD.`,
					);
				});
			},
		},
	};
}
