// ---------------------------------------------------------------------------
// HTML extraction — extract raw HTML from LLM response
// ---------------------------------------------------------------------------

export function extractHtml(response) {
	if (!response) return null;
	if (response.startsWith("API Error:")) return null;

	// Anchor to the opening <!DOCTYPE or <html> tag directly in the raw response.
	// This is more robust than fence-first extraction: a non-greedy fence regex
	// only captures the first fence, so responses with multiple code blocks (e.g.
	// a JS snippet followed by the HTML) or with ``` sequences inside the HTML
	// (e.g. <pre> examples) would truncate or miss the payload entirely.
	const lowerText = response.toLowerCase();

	const doctypeIdx = lowerText.indexOf("<!doctype html");
	if (doctypeIdx !== -1) {
		const endIdx = response.lastIndexOf("</html>");
		if (endIdx !== -1 && endIdx > doctypeIdx) {
			return response.slice(doctypeIdx, endIdx + "</html>".length);
		}
		return response.slice(doctypeIdx);
	}

	const htmlTagIdx = lowerText.indexOf("<html");
	if (htmlTagIdx !== -1) {
		const endIdx = response.lastIndexOf("</html>");
		if (endIdx !== -1 && endIdx > htmlTagIdx) {
			return response.slice(htmlTagIdx, endIdx + "</html>".length);
		}
		return response.slice(htmlTagIdx);
	}

	// No HTML tag found — strip markdown fencing as last resort
	const fenceMatch = response.match(/```(?:html)?\s*\n([\s\S]*?)```/);
	if (fenceMatch) {
		return fenceMatch[1].trim() || null;
	}

	return response.trim() || null;
}

// ---------------------------------------------------------------------------
// Assertion grading — evaluate assertions against a code solution
// ---------------------------------------------------------------------------

const ASSERTION_GRADER_PROMPT = `\
You are a precise code grader. Evaluate each assertion against the solution below.
Be evidence-based — quote specific attributes, elements, or code from the solution.

Task: {case_name}
{expected_output_section}

Assertions to evaluate:
{numbered_assertions}

--- solution ---
{solution_code}

Return ONLY the following JSON (no markdown fences, no text outside the JSON object):
{
  "summary": {"passed": <int>, "failed": <int>, "total": <int>},
  "expectations": [
    {"text": "<assertion text>", "passed": <true|false>, "confidence": <"high"|"medium"|"low">, "evidence": "<quote or explanation>"}
  ]
}`;

export async function gradeAssertions(
	judgeClient,
	code,
	assertions,
	caseName,
	expectedOutput,
) {
	const numbered = assertions.map((a, i) => `${i + 1}. ${a}`).join("\n");
	const isFixtureContext = expectedOutput && expectedOutput.includes("<file");
	const expectedSection = expectedOutput
		? isFixtureContext
			? `\nOriginal app files (before edit):\n${expectedOutput}\n`
			: `\nExpected approach: ${expectedOutput}\n`
		: "";
	const prompt = ASSERTION_GRADER_PROMPT.replace("{case_name}", caseName)
		.replace("{expected_output_section}", expectedSection)
		.replace("{numbered_assertions}", numbered)
		.replace("{solution_code}", code.slice(0, 24_000));

	for (let attempt = 1; attempt <= 3; attempt++) {
		try {
			const response = await judgeClient.generate(
				"You are a precise code quality grader. Return ONLY valid JSON.",
				prompt,
			);
			const parsed = parseGraderResponse(response.content);
			if (!parsed.parseError) return parsed;
			if (attempt < 3)
				console.log("    [assertion-grader] parse error, retrying...");
		} catch (err) {
			console.log(`    [assertion-grader] error: ${err.message}`);
			if (attempt === 3) break;
		}
	}

	return {
		parseError: true,
		passRate: 0,
		passed: 0,
		failed: 0,
		total: assertions.length,
		expectations: [],
	};
}

function parseGraderResponse(text) {
	if (!text) return { parseError: true };

	// Try to extract JSON from the response
	let jsonStr = text.trim();

	// Strip markdown fences if present
	const fenceMatch = jsonStr.match(/```(?:json)?\s*\n?([\s\S]*?)```/);
	if (fenceMatch) {
		jsonStr = fenceMatch[1].trim();
	}

	// Find the outermost JSON object
	const firstBrace = jsonStr.indexOf("{");
	const lastBrace = jsonStr.lastIndexOf("}");
	if (firstBrace !== -1 && lastBrace > firstBrace) {
		jsonStr = jsonStr.slice(firstBrace, lastBrace + 1);
	}

	try {
		const parsed = JSON.parse(jsonStr);
		const expectations = parsed.expectations || [];
		// Always derive counts from the expectations array (source of truth).
		// The judge's summary.passed/failed can disagree with the detail rows.
		const passed = expectations.filter((e) => e.passed).length;
		const failed = expectations.filter((e) => !e.passed).length;
		const total = expectations.length;

		// Flag low-confidence assertions
		const lowConfidence = expectations.filter((e) => e.confidence === "low");

		return {
			parseError: false,
			passed,
			failed,
			total,
			passRate: total > 0 ? passed / total : 0,
			lowConfidenceCount: lowConfidence.length,
			expectations,
		};
	} catch {
		return { parseError: true };
	}
}
