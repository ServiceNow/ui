const KNOWN_LANGS = new Set([
	"js",
	"ts",
	"jsx",
	"tsx",
	"json",
	"html",
	"css",
	"bash",
	"sh",
	"shell",
	"text",
	"plaintext",
	"diff",
	"typescript",
	"javascript",
	"typescriptreact",
	"javascriptreact",
]);

/**
 * Extract the primary React component source from an LLM response.
 * Returns { componentTsx, extra: [{filename, code}] }.
 */
export function extractCode(llmResponse) {
	const blocks = extractCodeBlocks(llmResponse);
	const result = { componentTsx: null, extra: [], raw: llmResponse };

	// Prefer a block explicitly labelled *.tsx/*.jsx or that reads like React.
	const labeled = extractLabeledBlocks(llmResponse);
	const componentBlock =
		labeled.find(
			(b) => /\.(tsx|jsx)$/.test(b.filename) && looksLikeReact(b.code),
		) || labeled.find((b) => looksLikeReact(b.code));

	if (componentBlock) {
		result.componentTsx = componentBlock.code;
		result.extra = labeled.filter((b) => b !== componentBlock);
		return result;
	}

	// Fallback: largest React-ish fenced block.
	const reactBlocks = blocks.filter((b) => looksLikeReact(b.code));
	if (reactBlocks.length) {
		result.componentTsx = reactBlocks.sort(
			(a, b) => b.code.length - a.code.length,
		)[0].code;
		return result;
	}

	// Last resort: unfenced response that starts like a module.
	const trimmed = llmResponse.trim();
	if (/^(import|export)\s/.test(trimmed) && looksLikeReact(trimmed)) {
		result.componentTsx = trimmed;
	}
	return result;
}

function looksLikeReact(code) {
	return (
		/from\s+['"]react['"]/.test(code) ||
		/@servicenow\/react-components/.test(code) ||
		/export\s+(default\s+)?function\s+\w+/.test(code) ||
		/<[A-Z][A-Za-z0-9]*[\s/>]/.test(code) // JSX element
	);
}

export function extractLabeledBlocks(llmResponse) {
	const blocks = extractCodeBlocks(llmResponse);
	if (!blocks.length) return [];
	return blocks.map((b, i) => {
		const ctx = b.precedingText;
		const FILE_RE = "(\\.[\\.\\w-]+|[\\w\\[\\]-]+(?:[./][\\w\\[\\]-]+)+)";

		const backtick = ctx.match(
			new RegExp("\\*{0,2}`" + FILE_RE + "`\\*{0,2}\\s*$"),
		);
		if (backtick) return { filename: backtick[1], code: b.code };

		const heading = ctx.match(new RegExp("#{1,4}\\s+" + FILE_RE + "\\s*$"));
		if (heading) return { filename: heading[1], code: b.code };

		if (b.tag && !KNOWN_LANGS.has(b.tag) && /[./]/.test(b.tag)) {
			return { filename: b.tag, code: b.code };
		}

		const firstLine = b.code.split("\n")[0].trim();
		const inline = firstLine.match(
			new RegExp("^(?:\\/\\/|#)\\s*" + FILE_RE + "\\s*$"),
		);
		if (inline) {
			const code = b.code.slice(b.code.indexOf("\n") + 1).trim();
			return { filename: inline[1], code };
		}

		return { filename: `block-${i + 1}.tsx`, code: b.code };
	});
}

function extractCodeBlocks(text) {
	const blocks = [];
	const regex = /```([^\s`]*)\s*\n([\s\S]*?)```/g;
	let match = regex.exec(text);
	while (match !== null) {
		const startIdx = match.index;
		const precedingText = text
			.slice(Math.max(0, startIdx - 200), startIdx)
			.toLowerCase();
		blocks.push({ tag: match[1] || "", code: match[2].trim(), precedingText });
		match = regex.exec(text);
	}
	return blocks;
}
