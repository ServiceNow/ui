/**
 * "Connect" — a Storybook decorator (wired in `.storybook/preview.tsx`,
 * scoped to the NowForm/NowList stories) that lets whoever is viewing a
 * story point it at a real ServiceNow instance: no env vars, no dev-server
 * proxy, no credentials baked into this repo. The connection — Basic auth
 * credentials, or an OAuth access token — is kept in `sessionStorage` (not
 * `localStorage`): survives a reload, same as pasting credentials into any
 * other browser-based HTTP client, but clears the moment this tab closes,
 * so it doesn't linger on disk indefinitely.
 *
 * Two authentication methods are offered:
 *   - Basic auth: username + password, tested with a live request.
 *   - OAuth (authorization code + PKCE), mirroring the `now-sdk` CLI's own
 *     authorization-code grant (see `now-sdk`'s `auth/OAuth/CodeGrant.ts`),
 *     adapted for a browser tab instead of a local process:
 *       1. Enter the instance base URL and click Connect. This generates a
 *          PKCE verifier/challenge and opens the instance's
 *          `/oauth_auth.do` page in a new tab, using the same public SDK
 *          OAuth app client id the CLI uses. That client's registered
 *          redirect URI (`/sdk-oauth.do`) is a special ServiceNow page that
 *          displays the resulting authorization code on screen instead of
 *          redirecting anywhere — there's nowhere for it to redirect *to*
 *          here, since this isn't a server that can host a callback route.
 *       2. Copy that code from the new tab and paste it back into this
 *          banner.
 *       3. We exchange it (code + PKCE verifier) for an access token by
 *          POSTing to the instance's `/oauth_token.do`, and store the
 *          result.
 *
 * Individual stories opt in via `useConnected()` — true once a real
 * instance is connected, so a story can choose to fetch for real instead of
 * rendering its usual fixture data. Not opting in costs nothing: an
 * unconnected banner still wraps the story, but doesn't change what renders
 * below it.
 *
 * `storybook-addon-code-editor`'s `makeLiveEditStory` doesn't call a
 * wrapped story's own `render` at all — it replaces it with its own
 * `LivePreview`, which evaluates whichever code sample is currently active
 * in the editor. So `useConnected()` only ever matters inside a story that
 * isn't wrapped that way; a `makeLiveEditStory` story can only react to a
 * connection through which code sample it starts on — see
 * `hasStoredConnection()` below, and its use in NowForm.stories.tsx — which
 * is why connecting/disconnecting here reloads the page: that's what makes
 * the story re-evaluate with the connection already in `sessionStorage`.
 */
import {
	CheckIcon,
	CopyIcon,
	EyeClosedIcon,
	EyeOpenIcon,
} from "@radix-ui/react-icons";
import { type ReactNode, useState } from "react";
import {
	NowInstanceProvider,
	useInstanceOptions,
} from "../components/unstyled/NowInstanceProvider";

const STORAGE_KEY = "servicenow-storybook-connect";

// Same public client id the `now-sdk` CLI uses for its own authorization-code
// flow — a public (secret-less) OAuth app, registered on every instance,
// whose redirect URI resolves to `/sdk-oauth.do`.
const OAUTH_CLIENT_ID = "543e5655f77746a28228c6009a599dfb";
const OAUTH_REDIRECT_URI = "/sdk-oauth.do";

type AuthMode = "basic" | "oauth";

type StoredConnection =
	| { baseUrl: string; authMode: "basic"; username: string; password: string }
	| {
			baseUrl: string;
			authMode: "oauth";
			accessToken: string;
			tokenType: string;
	  };

function loadStoredConnection(): StoredConnection | null {
	try {
		const raw = sessionStorage.getItem(STORAGE_KEY);
		return raw ? (JSON.parse(raw) as StoredConnection) : null;
	} catch {
		// Storage can throw (e.g. Safari private mode) — fall back to signed out.
		return null;
	}
}

function saveStoredConnection(value: StoredConnection | null): void {
	try {
		if (value) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
		else sessionStorage.removeItem(STORAGE_KEY);
	} catch {
		// Ignore — persistence is a convenience, not a requirement.
	}
}

/** True once a real instance is connected (via this banner, or any ancestor `NowInstanceProvider` a story sets up on its own). */
export function useConnected(): boolean {
	return Boolean(useInstanceOptions());
}

/**
 * A non-reactive, one-time peek at whether a connection was already stored
 * *before* this module evaluates — for a `makeLiveEditStory` story deciding
 * which code sample to start on (see the module doc comment above). Not a
 * hook: it can't see a connection made later in the same page session
 * without a reload, the same way `import.meta.env.DEV` can't see anything
 * at runtime either — both are one-shot, module-load-time inputs to "which
 * sample do we start on", not live state.
 */
export function hasStoredConnection(): boolean {
	return loadStoredConnection() !== null;
}

const sectionStyle = {
	display: "flex",
	flexDirection: "column" as const,
	gap: 12,
	margin: "10px 0 4px",
};

const fieldRowStyle = {
	display: "flex",
	flexWrap: "wrap" as const,
	gap: 10,
	alignItems: "flex-end",
};

const inputStyle = {
	padding: "5px 8px",
	border: "1px solid var(--ds-border-default)",
	borderRadius: 4,
	font: "inherit",
	fontSize: 13,
	minWidth: 300,
};

const labelStyle = {
	display: "block",
	fontSize: 12,
	marginBottom: 3,
	color: "var(--ds-text-primary)",
};

const primaryButtonStyle = {
	padding: "6px 14px",
	borderRadius: 4,
	border: "1px solid var(--ds-color-accent-7)",
	background: "var(--ds-color-accent-7)",
	color: "var(--ds-text-inverse)",
	fontSize: 13,
	cursor: "pointer",
};

const secondaryButtonStyle = {
	padding: "6px 14px",
	borderRadius: 4,
	border: "1px solid var(--ds-border-default)",
	background: "var(--ds-bg-surface)",
	color: "var(--ds-text-primary)",
	fontSize: 13,
	cursor: "pointer",
};

const iconButtonStyle = {
	display: "inline-flex",
	alignItems: "center",
	justifyContent: "center",
	width: 26,
	height: 26,
	padding: 0,
	borderRadius: 4,
	border: "1px solid var(--ds-border-default)",
	background: "var(--ds-bg-surface)",
	color: "var(--ds-text-primary)",
	cursor: "pointer",
	flexShrink: 0,
};

function Field({
	id,
	label,
	type = "text",
	value,
	onChange,
	placeholder,
}: {
	id: string;
	label: string;
	type?: string;
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
}) {
	return (
		<div
			style={{
				display: "flex",
				flexDirection: "row",
				alignItems: "center",
				gap: 4,
			}}
		>
			<label htmlFor={id} style={labelStyle}>
				{label}
			</label>
			<input
				id={id}
				type={type}
				value={value}
				onChange={(e) => onChange(e.target.value)}
				placeholder={placeholder}
				style={inputStyle}
			/>
		</div>
	);
}

function AuthModeRadio({
	id,
	label,
	checked,
	onSelect,
}: {
	id: string;
	label: string;
	checked: boolean;
	onSelect: () => void;
}) {
	return (
		<label
			htmlFor={id}
			style={{
				display: "flex",
				alignItems: "center",
				gap: 6,
				fontSize: 13,
				cursor: "pointer",
			}}
		>
			<input
				id={id}
				type="radio"
				name="connect-auth-mode"
				checked={checked}
				onChange={onSelect}
			/>
			{label}
		</label>
	);
}

const codeBlockStyle = {
	margin: 0,
	padding: 10,
	borderRadius: 4,
	border: "1px solid #dcdfe3",
	background: "#1e1e1e",
	color: "#d4d4d4",
	fontSize: 12,
	lineHeight: 1.5,
	fontFamily: "ui-monospace, Menlo, Consolas, monospace",
	overflowX: "auto" as const,
	whiteSpace: "pre" as const,
};

// Every REST API namespace NowForm/NowList need reads/writes through,
// regardless of auth method — one `sys_cors_rule` per namespace (scoped via
// `rest_api`, not a per-table/per-path `resource_path`) covers every table
// and sub-path under it. OAuth mode adds the token-exchange endpoint on top
// of these, which isn't a `now/*` REST API and so stays a Web Resource Path
// rule of its own.
const CORS_REST_APIS = ["now/graphql", "now/ui", "now/table"];

/**
 * Builds the background script users paste into System Definition >
 * Scripts - Background to create/update every `sys_cors_rule` this origin
 * needs — see the script's own header comment for the why. Field names
 * (`rest_api`, `resource_path`, `use_resource_path`, etc.) are confirmed
 * against a working rule's exported XML.
 */
function buildCorsBackgroundScript(origin: string, authMode: AuthMode): string {
	const restApisLiteral = CORS_REST_APIS.map(
		(restApi) => `\t\t${JSON.stringify(restApi)}`,
	).join(",\n");
	const oauthNote = authMode === "oauth" ? " and the OAuth token exchange" : "";
	const oauthBlock =
		authMode === "oauth"
			? `

	// /oauth_token.do isn't a now/* REST API, so it can't be scoped via
	// \`rest_api\` — it needs its own Web Resource Path rule.
	var rule = new GlideRecord("sys_cors_rule");
	rule.addQuery("domain", origin);
	rule.addQuery("resource_path", "/oauth_token.do");
	rule.addQuery("use_resource_path", true);
	rule.query();
	if (!rule.next()) {
		rule.initialize();
	}
	rule.name = "storybook connect (/oauth_token.do)";
	rule.domain = origin;
	rule.use_resource_path = true;
	rule.resource_path = "/oauth_token.do";
	rule.get = true;
	rule.post = true;
	rule.put = true;
	rule.patch = true;
	rule["delete"] = true;
	rule.access_control_allow_credentials = true;
	rule.access_control_allow_headers =
		"Content-Type, Authorization, X-UserToken, X-WantSessionNotificationMessages";
	rule.exposed_headers = "Access-Control-Allow-Origin";
	rule.max_age = 3600;
	rule.active = true;
	var oauthSysId = rule.update();
	gs.info("sys_cors_rule for /oauth_token.do: " + oauthSysId);`
			: "";

	return `// ServiceNow scopes sys_cors_rule by REST API namespace (\`rest_api\`), so
// each namespace NowForm/NowList${oauthNote} call needs its own record for
// this origin (${origin}). Run this once in System Definition >
// Scripts - Background (requires security_admin) — it creates or updates
// all of them in one shot.
(function () {
	var origin = ${JSON.stringify(origin)};
	var restApis = [
${restApisLiteral}
	];

	restApis.forEach(function (restApi) {
		var rule = new GlideRecord("sys_cors_rule");
		rule.addQuery("domain", origin);
		rule.addQuery("rest_api", restApi);
		rule.addQuery("use_resource_path", false);
		rule.query();
		if (!rule.next()) {
			rule.initialize();
		}
		rule.name = "storybook connect (" + restApi + ")";
		rule.domain = origin;
		rule.use_resource_path = false;
		rule.rest_api = restApi;
		rule.get = true;
		rule.post = true;
		rule.put = true;
		rule.patch = true;
		// Bracket notation: "delete" is a reserved word, and ServiceNow's
		// legacy Rhino engine (ES3-level, interpreted mode) rejects it as a
		// property name after a dot ("missing name after . operator").
		rule["delete"] = true;
		rule.access_control_allow_credentials = true;
		rule.access_control_allow_headers =
			"Content-Type, Authorization, X-UserToken, X-WantSessionNotificationMessages";
		rule.exposed_headers = "Access-Control-Allow-Origin";
		rule.max_age = 3600;
		rule.active = true;
		var sysId = rule.update();
		gs.info("sys_cors_rule for " + restApi + ": " + sysId);
	});${oauthBlock}
})();`;
}

function CorsScript({
	authMode,
	origin,
	baseUrl,
}: {
	authMode: AuthMode;
	origin: string;
	baseUrl: string;
}) {
	const script = buildCorsBackgroundScript(origin, authMode);
	const [expanded, setExpanded] = useState(false);
	const [copied, setCopied] = useState(false);

	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(script);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
		} catch {
			// Clipboard access can be denied/unavailable — "View script" still
			// exposes it as plain, selectable text either way.
		}
	};

	const viewLabel = expanded ? "Hide script" : "View script";
	const copyLabel = copied ? "Copied!" : "Copy script";

	return (
		<div>
			<p style={{ margin: 0, fontSize: 12, color: "var(--ds-text-primary)" }}>
				<strong>3.</strong> Set up CORS by running a script in{" "}
				<strong>{baseUrl || "your instance"}</strong>'s{" "}
				<strong>System Definition &gt; Scripts - Background</strong>{" "}
				<button
					type="button"
					title={viewLabel}
					aria-label={viewLabel}
					style={iconButtonStyle}
					onClick={() => setExpanded((value) => !value)}
				>
					{expanded ? <EyeClosedIcon /> : <EyeOpenIcon />}
				</button>{" "}
				<button
					type="button"
					title={copyLabel}
					aria-label={copyLabel}
					style={iconButtonStyle}
					onClick={handleCopy}
				>
					{copied ? <CheckIcon /> : <CopyIcon />}
				</button>
			</p>
			{expanded && (
				<pre style={{ ...codeBlockStyle, marginTop: 8 }}>{script}</pre>
			)}
		</div>
	);
}

// The custom Authorization header forces a CORS preflight, so this tests CORS as well as the credentials.
async function testBasicAuthConnection(
	baseUrl: string,
	username: string,
	password: string,
): Promise<string | null> {
	let response: Response;
	try {
		response = await fetch(`${baseUrl.replace(/\/+$/, "")}/api/now/graphql`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Basic ${btoa(`${username}:${password}`)}`,
			},
			body: JSON.stringify({
				query: "{ GlideListLayout_Query { __typename } }",
			}),
		});
	} catch (err) {
		return err instanceof Error ? err.message : String(err);
	}
	if (!response.ok) return `HTTP ${response.status}`;
	return connectionProbeFailure(await response.json().catch(() => null));
}

type ConnectionProbeBody = {
	data?: { GlideListLayout_Query?: object | null };
} | null;

function connectionProbeFailure(body: ConnectionProbeBody): string | null {
	const listLayoutQuery = body?.data?.GlideListLayout_Query;
	if (listLayoutQuery) return null;
	// GraphQL runs rejected credentials as guest: it answers 200 with a null list query.
	return listLayoutQuery === null
		? "the instance rejected these credentials and ran the request as guest"
		: "the instance did not return a GraphQL result";
}

function base64UrlEncode(bytes: Uint8Array): string {
	let binary = "";
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary)
		.replace(/\+/g, "-")
		.replace(/\//g, "_")
		.replace(/=+$/, "");
}

function randomUrlSafeString(byteLength: number): string {
	const bytes = new Uint8Array(byteLength);
	crypto.getRandomValues(bytes);
	return base64UrlEncode(bytes);
}

async function pkceCodeChallenge(codeVerifier: string): Promise<string> {
	const digest = await crypto.subtle.digest(
		"SHA-256",
		new TextEncoder().encode(codeVerifier),
	);
	return base64UrlEncode(new Uint8Array(digest));
}

type PendingAuthorization = { baseUrl: string; codeVerifier: string };

/**
 * Opens the instance's authorization page in a new tab. The tab is opened
 * synchronously (before any `await`) so it's still tied to the click that
 * triggered it — popup blockers allow a same-gesture `window.open`, but not
 * one that lands after an intervening microtask. Returns `null` if the popup
 * was blocked.
 */
async function startAuthorization(
	baseUrl: string,
): Promise<PendingAuthorization | null> {
	const tab = window.open("", "_blank");
	if (!tab) return null;

	const codeVerifier = randomUrlSafeString(32);
	const codeChallenge = await pkceCodeChallenge(codeVerifier);

	const authorizationUrl = new URL(
		"/oauth_auth.do",
		baseUrl.replace(/\/+$/, ""),
	);
	authorizationUrl.searchParams.set("response_type", "code");
	authorizationUrl.searchParams.set("client_id", OAUTH_CLIENT_ID);
	authorizationUrl.searchParams.set("redirect_uri", OAUTH_REDIRECT_URI);
	authorizationUrl.searchParams.set("state", randomUrlSafeString(16));
	authorizationUrl.searchParams.set("code_challenge", codeChallenge);
	authorizationUrl.searchParams.set("code_challenge_method", "S256");

	tab.location.href = authorizationUrl.toString();

	return { baseUrl, codeVerifier };
}

/**
 * Exchanges the authorization code pasted back from the instance's tab for
 * an access token. Resolves to the token set on success, or a failure
 * message otherwise (a failed `fetch`, a non-2xx response, or a malformed
 * token body all report as a string here rather than throwing).
 */
async function exchangeCodeForToken(
	pending: PendingAuthorization,
	code: string,
): Promise<StoredConnection | string> {
	const tokenUrl = `${pending.baseUrl.replace(/\/+$/, "")}/oauth_token.do`;
	const body = new URLSearchParams({
		grant_type: "authorization_code",
		code,
		redirect_uri: OAUTH_REDIRECT_URI,
		client_id: OAUTH_CLIENT_ID,
		code_verifier: pending.codeVerifier,
	});

	let response: Response;
	try {
		response = await fetch(tokenUrl, {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: body.toString(),
		});
	} catch (err) {
		return err instanceof Error ? err.message : String(err);
	}

	const responseText = await response.text();
	if (!response.ok) {
		return `${response.status} ${response.statusText} — ${responseText.slice(0, 200)}`;
	}

	let parsed: { access_token?: string; token_type?: string };
	try {
		parsed = JSON.parse(responseText);
	} catch {
		return `Token endpoint returned a non-JSON response: ${responseText.slice(0, 200)}`;
	}

	if (!parsed.access_token || !parsed.token_type) {
		return `Token response missing access_token or token_type: ${responseText.slice(0, 200)}`;
	}

	return {
		baseUrl: pending.baseUrl,
		authMode: "oauth",
		accessToken: parsed.access_token,
		tokenType: parsed.token_type,
	};
}

export function Connect({ children }: { children: ReactNode }) {
	// Read once on mount — a stored connection already worked last time, so
	// it's restored straight into "connected" without re-running the flow
	// (no re-friction on a plain reload).
	const [stored] = useState(loadStoredConnection);
	const [authMode, setAuthMode] = useState<AuthMode>(
		stored?.authMode ?? "basic",
	);
	const [baseUrl, setBaseUrl] = useState(stored?.baseUrl ?? "");
	const [username, setUsername] = useState(
		stored?.authMode === "basic" ? stored.username : "",
	);
	const [password, setPassword] = useState(
		stored?.authMode === "basic" ? stored.password : "",
	);
	const [connection, setConnection] = useState<StoredConnection | null>(stored);
	const [pending, setPending] = useState<PendingAuthorization | null>(null);
	const [authCode, setAuthCode] = useState("");
	const [busy, setBusy] = useState(false);
	const [failure, setFailure] = useState<string | null>(null);

	const connected = connection !== null;
	const origin = typeof window !== "undefined" ? window.location.origin : "";

	const handleSelectAuthMode = (mode: AuthMode) => {
		setAuthMode(mode);
		setPending(null);
		setAuthCode("");
		setFailure(null);
	};

	const handleConnectBasicAuth = async () => {
		setBusy(true);
		setFailure(null);
		const failureMessage = await testBasicAuthConnection(
			baseUrl,
			username,
			password,
		);
		setBusy(false);
		if (failureMessage !== null) {
			setFailure(failureMessage);
			return;
		}
		const result: StoredConnection = {
			baseUrl,
			authMode: "basic",
			username,
			password,
		};
		setConnection(result);
		saveStoredConnection(result);
		// See the module doc comment: a `makeLiveEditStory` story only picks
		// live vs. fixture code once, at module-eval time, so it can't react
		// to `connection` flipping mid-session. A reload re-evaluates every
		// story's module with the connection now already in sessionStorage.
		window.location.reload();
	};

	const handleStartAuthorization = async () => {
		setBusy(true);
		setFailure(null);
		try {
			const authorization = await startAuthorization(baseUrl);
			if (!authorization) {
				setFailure("Popup blocked — allow popups for Storybook and try again.");
				return;
			}
			setPending(authorization);
		} finally {
			setBusy(false);
		}
	};

	const handleExchangeCode = async () => {
		if (!pending) return;
		setBusy(true);
		setFailure(null);
		const result = await exchangeCodeForToken(pending, authCode);
		setBusy(false);
		if (typeof result === "string") {
			setFailure(result);
			return;
		}
		setConnection(result);
		saveStoredConnection(result);
		setPending(null);
		setAuthCode("");
		// See the module doc comment above.
		window.location.reload();
	};

	const handleCancelAuthorization = () => {
		setPending(null);
		setAuthCode("");
		setFailure(null);
	};

	const handleDisconnect = () => {
		setConnection(null);
		saveStoredConnection(null);
		window.location.reload();
	};

	const banner = connected ? (
		<div
			style={{
				display: "flex",
				alignItems: "center",
				gap: 8,
				padding: "6px 12px",
				fontSize: 13,
				background: "var(--ds-color-positive-1)",
				borderBottom: "1px solid var(--ds-border-subtle)",
			}}
		>
			<span>
				Connected to <strong>{connection.baseUrl}</strong> (
				{connection.authMode === "basic" ? "Basic auth" : "OAuth"})
			</span>
			<button
				type="button"
				style={secondaryButtonStyle}
				onClick={handleDisconnect}
			>
				Disconnect
			</button>
		</div>
	) : (
		<details
			style={{
				padding: "8px 12px",
				fontSize: 13,
				background: "var(--ds-bg-subtle)",
				borderBottom: "1px solid var(--ds-border-subtle)",
			}}
		>
			<summary style={{ cursor: "pointer", fontWeight: 600 }}>
				Connect to a live instance
			</summary>
			<div style={sectionStyle}>
				<p
					style={{
						margin: 0,
						fontSize: 12,
						fontWeight: 600,
						color: "var(--ds-text-primary)",
					}}
				>
					1. Auth type
				</p>
				<div style={{ display: "flex", gap: 16 }}>
					<AuthModeRadio
						id="connect-auth-mode-basic"
						label="Basic auth"
						checked={authMode === "basic"}
						onSelect={() => handleSelectAuthMode("basic")}
					/>
					<AuthModeRadio
						id="connect-auth-mode-oauth"
						label="OAuth"
						checked={authMode === "oauth"}
						onSelect={() => handleSelectAuthMode("oauth")}
					/>
				</div>

				<Field
					id="connect-baseUrl"
					label="2. Instance URL"
					value={baseUrl}
					onChange={setBaseUrl}
					placeholder="https://your-instance.service-now.com"
				/>

				{baseUrl.trim() !== "" && (
					<>
						<CorsScript authMode={authMode} origin={origin} baseUrl={baseUrl} />

						<p
							style={{
								margin: 0,
								fontSize: 12,
								fontWeight: 600,
								color: "var(--ds-text-primary)",
							}}
						>
							4. Credentials
						</p>

						{authMode === "basic" ? (
							<div style={fieldRowStyle}>
								<Field
									id="connect-username"
									label="Username"
									value={username}
									onChange={setUsername}
									placeholder="admin"
								/>
								<Field
									id="connect-password"
									label="Password"
									type="password"
									value={password}
									onChange={setPassword}
									placeholder="••••••••"
								/>
								<button
									type="button"
									style={primaryButtonStyle}
									disabled={
										username.trim() === "" || password.trim() === "" || busy
									}
									onClick={handleConnectBasicAuth}
								>
									{busy ? "Testing…" : "Connect"}
								</button>
							</div>
						) : !pending ? (
							<div style={fieldRowStyle}>
								<button
									type="button"
									style={primaryButtonStyle}
									disabled={busy}
									onClick={handleStartAuthorization}
								>
									{busy ? "Opening…" : "Connect"}
								</button>
							</div>
						) : (
							<div style={fieldRowStyle}>
								<p
									style={{ margin: "0 0 4px", fontSize: 12, flexBasis: "100%" }}
								>
									A new tab opened to <strong>{pending.baseUrl}</strong> to
									authorize. Copy the code shown there and paste it below.
								</p>
								<Field
									id="connect-authCode"
									label="Authorization code"
									value={authCode}
									onChange={setAuthCode}
									placeholder="Paste the code from the new tab"
								/>
								<button
									type="button"
									style={primaryButtonStyle}
									disabled={authCode.trim() === "" || busy}
									onClick={handleExchangeCode}
								>
									{busy ? "Connecting…" : "Connect"}
								</button>
								<button
									type="button"
									style={secondaryButtonStyle}
									onClick={handleCancelAuthorization}
								>
									Cancel
								</button>
							</div>
						)}

						{failure && (
							<div
								style={{
									padding: 8,
									borderRadius: 4,
									background: "var(--ds-color-negative-1)",
									border: "1px solid var(--ds-border-subtle)",
								}}
							>
								<p
									style={{
										margin: "0 0 6px",
										fontSize: 12,
										color: "var(--ds-color-negative-8)",
									}}
								>
									The request to <strong>{baseUrl}</strong> failed ({failure}
									). That's also what a missing <code>sys_cors_rule</code> looks
									like if the failure came back with no other detail.
									Double-check the URL and credentials/code, then add the
									rule(s) above and try again.
								</p>
							</div>
						)}
					</>
				)}
			</div>
		</details>
	);

	if (!connected) {
		return (
			<>
				{banner}
				{children}
			</>
		);
	}

	return (
		<>
			{banner}
			<NowInstanceProvider
				instance={{
					baseUrl: connection.baseUrl,
					getAuthHeaders: async () =>
						connection.authMode === "basic"
							? {
									Authorization: `Basic ${btoa(`${connection.username}:${connection.password}`)}`,
								}
							: {
									Authorization: `${connection.tokenType} ${connection.accessToken}`,
								},
				}}
			>
				{children}
			</NowInstanceProvider>
		</>
	);
}
