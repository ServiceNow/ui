import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Default tier configurations used when a rubric omits `tiers` or a criterion omits `tier`
const DEFAULT_TIER_CONFIG = { weight_multiplier: 1.0, enforcement: "none" };
const DEFAULT_TIERS = {
	security_critical: {
		weight_multiplier: 2.0,
		enforcement: "auto_fail",
		score_ceiling: 0.0,
	},
	runtime_critical: {
		weight_multiplier: 1.5,
		enforcement: "score_cap",
		score_ceiling: 0.6,
	},
	scored: { weight_multiplier: 1.0, enforcement: "none" },
};

export function loadRubric(rubricsDir, rubricFile) {
	return JSON.parse(readFileSync(resolve(rubricsDir, rubricFile), "utf-8"));
}

export async function gradeWithRubric(
	judgeClient,
	code,
	rubric,
	mode,
	context = {},
) {
	const groups = rubric.judge_groups;
	if (Array.isArray(groups) && groups.length >= 2) {
		const groupScoreArrays = await Promise.all(
			groups.map((categoryIds) =>
				callJudgeGroup(judgeClient, code, rubric, categoryIds, mode, context),
			),
		);
		const mergedScores = Object.assign({}, ...groupScoreArrays);
		return parseJudgeResponse_fromScores(mergedScores, rubric);
	}

	// Single-call path (all rubrics without judge_groups)
	const judgePrompt = buildJudgePrompt(code, rubric, mode, context);
	const systemPrompt =
		"You are a code quality judge. Score the code against each rubric criterion. Return ONLY valid JSON, no markdown wrapping.";

	let lastResult;
	for (let attempt = 1; attempt <= 2; attempt++) {
		const response = await judgeClient.generate(systemPrompt, judgePrompt);
		lastResult = parseJudgeResponse(response.content, rubric);
		if (!lastResult.parseError) return lastResult;
		if (attempt < 2) console.log(`    [judge] parse error, retrying...`);
	}
	return lastResult;
}

async function callJudgeGroup(
	judgeClient,
	code,
	rubric,
	categoryIds,
	mode,
	context = {},
) {
	const groupRubric = {
		...rubric,
		categories: rubric.categories.filter((c) => categoryIds.includes(c.id)),
	};
	const judgePrompt = buildJudgePrompt(code, groupRubric, mode, context);
	const systemPrompt =
		"You are a code quality judge. Score the code against each rubric criterion. Return ONLY valid JSON, no markdown wrapping.";

	for (let attempt = 1; attempt <= 2; attempt++) {
		const response = await judgeClient.generate(systemPrompt, judgePrompt);
		const scores = parseLLMScores(response.content);
		if (scores !== null) return scores;
		if (attempt < 2) console.log(`    [judge] group parse error, retrying...`);
	}
	return {};
}

function buildJudgePrompt(code, rubric, mode, context = {}) {
	let codeSection;
	if (mode === "html") {
		codeSection = `## HTML Solution\n\`\`\`html\n${typeof code === "string" ? code : ""}\n\`\`\``;
	} else if (mode === "text") {
		const contextLines = [];
		if (context.userPrompt)
			contextLines.push(`The user asked: "${context.userPrompt}"`);
		if (context.expected)
			contextLines.push(
				`Expected: the model should recommend \`${context.expected}\`, or correctly state that no existing component matches.`,
			);
		const contextHeader = contextLines.length
			? contextLines.join("\n") + "\n\n"
			: "";
		codeSection = `${contextHeader}## Model Response\n${typeof code === "string" ? code : ""}`;
	} else {
		codeSection =
			typeof code === "string"
				? `## Code\n\`\`\`javascript\n${code}\n\`\`\``
				: `## index.js\n\`\`\`javascript\n${code.indexJs || "(not provided)"}\n\`\`\`\n\n## server-script.js\n\`\`\`javascript\n${code.serverScriptJs || "(not provided)"}\n\`\`\``;
	}

	const naEligible = rubric.output_schema?.na_eligible_criteria ?? [];
	const criteriaList = rubric.categories
		? rubric.categories.flatMap((cat) =>
				cat.criteria.map((c) => {
					const naTag = naEligible.includes(c.id) ? " [na-eligible]" : "";
					return `- ${c.id}: ${c.description} (${c.points} pts)${naTag}`;
				}),
			)
		: rubric.criteria.map(
				(c) => `- ${c.id}: ${c.description} (${c.points} pts)`,
			);

	const naSection =
		naEligible.length > 0
			? mode === "html"
				? `\n- "n/a" (not applicable) — only for criteria marked [na-eligible] when the prompt does not require that capability`
				: mode === "text"
					? `\n- "n/a" (not applicable) — only for criteria marked [na-eligible] when the prompt has no applicable constraint to surface`
					: `\n- "n/a" (not applicable) — only for criteria marked [na-eligible] when the widget has no server-side data query (server-script.js is empty or contains no GlideRecord usage)`
			: "";

	const promptHeader =
		mode === "html"
			? "Score this HTML solution against each criterion."
			: mode === "text"
				? "Score this component discovery response against each criterion."
				: "Score this AIUX widget code against each criterion.";

	return `${promptHeader}

${codeSection}

## Criteria
${criteriaList.join("\n")}

For each criterion, respond with:
- "pass" (full points), "partial" (half points), or "fail" (0 points)${naSection}
- Brief justification (one sentence)

Return JSON:
{
    "scores": {
        "<criterion_id>": { "result": "pass|partial|fail|n/a", "reason": "..." }
    }
}`;
}

function parseLLMScores(text) {
	const jsonMatch = text.match(/\{[\s\S]*\}/);
	if (!jsonMatch) return null;
	try {
		const parsed = JSON.parse(jsonMatch[0]);
		return parsed.scores ?? null;
	} catch {
		return null;
	}
}

function parseJudgeResponse(text, rubric) {
	const scores = parseLLMScores(text);
	if (scores === null) {
		return {
			totalScore: 0,
			categoryScores: {},
			criterionDetails: {},
			parseError: "No JSON found in judge response",
		};
	}
	return parseJudgeResponse_fromScores(scores, rubric);
}

function parseJudgeResponse_fromScores(scores, rubric) {
	if (rubric.categories) {
		return scoreCategorized(scores, rubric);
	}
	return scoreFlat(scores, rubric);
}

// ---------------------------------------------------------------------------
// Phase 1: Normalized internal model
// ---------------------------------------------------------------------------

/**
 * Build a flat Map<criterionId, {...criterion, categoryId}> from a categorized rubric.
 */
function buildCriterionIndex(rubric) {
	const index = new Map();
	if (rubric.categories) {
		for (const cat of rubric.categories) {
			for (const criterion of cat.criteria) {
				index.set(criterion.id, { ...criterion, categoryId: cat.id });
			}
		}
	} else if (rubric.criteria) {
		for (const criterion of rubric.criteria) {
			index.set(criterion.id, { ...criterion, categoryId: null });
		}
	}
	return index;
}

/**
 * Merge LLM scores with rubric criterion metadata into a normalized list.
 * Criteria absent from llmScores are treated as fail (conservative).
 *
 * @returns {Array<CriterionResult>}
 */
function normalizeCriterionResults(llmScores, criterionIndex, rubric) {
	const tierDefs = rubric.tiers ?? DEFAULT_TIERS;
	const results = [];

	for (const [id, criterion] of criterionIndex) {
		const tier = criterion.tier ?? "correctness";
		const tierConfig = tierDefs[tier] ?? DEFAULT_TIER_CONFIG;
		const llm = llmScores[id];

		if (!llm) {
			console.warn(
				`    [judge] criterion '${id}' missing from LLM response — treating as fail`,
			);
		}

		const result = llm?.result ?? "fail";
		const reason = llm?.reason ?? "not evaluated by judge";
		const isNa = result === "n/a";
		const earnedPoints = isNa
			? 0
			: result === "pass"
				? criterion.points
				: result === "partial"
					? criterion.points * 0.5
					: 0;

		results.push({
			id,
			tier,
			tierConfig,
			categoryId: criterion.categoryId,
			points: criterion.points,
			result,
			earnedPoints,
			reason,
			isNa,
			violated: result === "fail", // only fail triggers tier enforcement; n/a does not
		});
	}

	return results;
}

// ---------------------------------------------------------------------------
// Phase 2: Tier-aware category scoring
// ---------------------------------------------------------------------------

/**
 * Compute per-category scores using tier weight multipliers.
 *
 * @returns {Map<categoryId, CategoryScoreRecord>}
 */
function computeCategoryScores(criterionResults, rubric) {
	const scoreMap = new Map();

	// Initialize all categories from the rubric
	for (const cat of rubric.categories ?? []) {
		scoreMap.set(cat.id, {
			score: 0,
			displayScore: 0,
			earned: 0,
			max: 0,
			weightedEarned: 0,
			weightedMax: 0,
		});
	}

	// Accumulate
	for (const cr of criterionResults) {
		if (!cr.categoryId) continue;
		if (cr.isNa) continue; // N/A criteria excluded from both earned and max
		if (!scoreMap.has(cr.categoryId)) {
			scoreMap.set(cr.categoryId, {
				score: 0,
				displayScore: 0,
				earned: 0,
				max: 0,
				weightedEarned: 0,
				weightedMax: 0,
			});
		}
		const rec = scoreMap.get(cr.categoryId);
		const mult = cr.tierConfig.weight_multiplier;
		rec.earned += cr.earnedPoints;
		rec.max += cr.points;
		rec.weightedEarned += cr.earnedPoints * mult;
		rec.weightedMax += cr.points * mult;
	}

	// Normalize
	for (const [, rec] of scoreMap) {
		rec.score = rec.weightedMax > 0 ? rec.weightedEarned / rec.weightedMax : 0;
		rec.displayScore = Math.round(rec.score * 100);
	}

	return scoreMap;
}

/**
 * Compute raw_score: weighted combination of category scores.
 * Uses cat.weight (integer percent) values from the rubric.
 */
function computeRawScore(categoryScoreMap, rubric) {
	let weightedSum = 0;
	let totalWeight = 0;
	for (const cat of rubric.categories ?? []) {
		const rec = categoryScoreMap.get(cat.id);
		// Skip categories where all criteria are N/A (weightedMax=0) — they don't contribute
		if (!rec || rec.weightedMax === 0) continue;
		weightedSum += rec.score * cat.weight;
		totalWeight += cat.weight;
	}
	return totalWeight > 0 ? weightedSum / totalWeight : 0;
}

// ---------------------------------------------------------------------------
// Phase 3: Enforcement pipeline
// ---------------------------------------------------------------------------

/**
 * Group violated criterion IDs by tier.
 * Only criteria with result === 'fail' are counted as violations.
 */
function collectViolations(criterionResults) {
	const violations = {
		security_critical: [],
		runtime_critical: [],
		scored: [],
	};
	for (const cr of criterionResults) {
		if (cr.violated) {
			if (Object.hasOwn(violations, cr.tier)) {
				violations[cr.tier].push(cr.id);
			}
		}
	}
	return violations;
}

/**
 * Apply enforcement rules to compute the final adjusted score.
 */
function applyEnforcement(rawScore, violations, scoring) {
	const autoFailCeiling = scoring?.auto_fail_ceiling ?? 0.0;
	const runtimeCapCeiling = scoring?.runtime_cap_ceiling ?? 0.6;

	if (violations.security_critical.length > 0) {
		return {
			score: autoFailCeiling,
			raw_score: rawScore,
			enforcement_result: "security_fail",
		};
	}
	if (violations.runtime_critical.length > 0) {
		return {
			score: Math.min(rawScore, runtimeCapCeiling),
			raw_score: rawScore,
			enforcement_result: "runtime_capped",
		};
	}
	return { score: rawScore, raw_score: rawScore, enforcement_result: "pass" };
}

// ---------------------------------------------------------------------------
// Phase 4: Structured output assembly
// ---------------------------------------------------------------------------

function buildStructuredOutput(
	rubric,
	criterionResults,
	categoryScoreMap,
	enforcement,
) {
	const violations = collectViolations(criterionResults);

	// explanations: one entry per violated criterion using the LLM's reason
	const explanations = {};
	for (const ids of Object.values(violations)) {
		for (const id of ids) {
			const cr = criterionResults.find((r) => r.id === id);
			if (cr) explanations[id] = cr.reason;
		}
	}

	const tier_summary = {
		security_critical: violations.security_critical.length,
		runtime_critical: violations.runtime_critical.length,
		scored: violations.scored.length,
	};

	// category_scores: normalized [0,1] — distinct from legacy categoryScores[].score (0-100)
	const category_scores = {};
	for (const [catId, rec] of categoryScoreMap) {
		category_scores[catId] = rec.score;
	}

	const na_criteria = criterionResults
		.filter((cr) => cr.isNa)
		.map((cr) => cr.id);

	return {
		rubric_version: rubric.version ?? "unknown",
		score: enforcement.score,
		raw_score: enforcement.raw_score,
		enforcement_result: enforcement.enforcement_result,
		violated_criteria: violations,
		na_criteria,
		tier_summary,
		category_scores,
		explanations,
	};
}

// ---------------------------------------------------------------------------
// Phase 5: Self-validation (non-blocking)
// ---------------------------------------------------------------------------

/**
 * Run mechanical validation rules from output_schema.validation_rules.
 * Returns a list of rule IDs that failed. Failures are warnings only —
 * they do not modify the output. Explanation quality rules (Group E) are
 * skipped here; use validateExplanationQuality() for those.
 *
 * @returns {string[]} failed rule IDs
 */
export function validateOutput(output, rubric) {
	if (!rubric.output_schema?.validation_rules) return [];

	const warnings = [];
	const {
		violated_criteria: v,
		na_criteria,
		tier_summary,
		category_scores,
		score,
		raw_score,
		enforcement_result,
		explanations,
	} = output;

	// --- Group A: enforcement_consistency ---
	const hasSecViolation = v.security_critical.length > 0;
	const hasRuntimeViolation = v.runtime_critical.length > 0;

	if ((enforcement_result === "security_fail") !== hasSecViolation)
		warnings.push("sec_fail_iff_sec_violation");
	if (enforcement_result === "security_fail" && score !== 0.0)
		warnings.push("sec_fail_score_zero");
	const expectRuntimeCap = hasRuntimeViolation && !hasSecViolation;
	if ((enforcement_result === "runtime_capped") !== expectRuntimeCap)
		warnings.push("runtime_cap_iff_runtime_violation_no_sec");
	if (
		(enforcement_result === "pass") !==
		(!hasSecViolation && !hasRuntimeViolation)
	)
		warnings.push("pass_iff_no_critical");
	if (!["pass", "runtime_capped", "security_fail"].includes(enforcement_result))
		warnings.push("enforcement_exhaustive");

	// --- Group B: score_integrity ---
	if (enforcement_result === "security_fail" && score !== 0.0)
		warnings.push("score_equals_zero_on_sec_fail");
	if (enforcement_result === "runtime_capped") {
		const cap = rubric.scoring?.runtime_cap_ceiling ?? 0.6;
		const expected = Math.min(raw_score, cap);
		if (Math.abs(score - expected) > 1e-9)
			warnings.push("score_equals_cap_on_runtime");
	}
	if (enforcement_result === "pass" && Math.abs(score - raw_score) > 1e-9)
		warnings.push("score_equals_raw_on_pass");
	if (raw_score < 0 || raw_score > 1 || score < 0 || score > 1)
		warnings.push("raw_score_in_range");

	// --- Group C: tier_summary_consistency ---
	for (const tier of ["security_critical", "runtime_critical", "scored"]) {
		if (tier_summary[tier] !== (v[tier]?.length ?? 0)) {
			warnings.push("tier_summary_matches_counts");
			break;
		}
	}

	// --- Group D: output_consistency ---
	const allViolated = new Set([
		...v.security_critical,
		...v.runtime_critical,
		...v.scored,
	]);
	const explKeys = new Set(Object.keys(explanations));
	if (
		allViolated.size !== explKeys.size ||
		[...allViolated].some((id) => !explKeys.has(id))
	)
		warnings.push("explanations_exact_coverage");

	const naSet = new Set(na_criteria);
	if ([...naSet].some((id) => allViolated.has(id)))
		warnings.push("no_na_violation_overlap");

	const eligible = new Set(rubric.output_schema?.na_eligible_criteria ?? []);
	if (eligible.size > 0 && [...naSet].some((id) => !eligible.has(id)))
		warnings.push("na_criteria_eligible_only");

	const secCritIds = new Set(
		rubric.categories?.flatMap((c) =>
			c.criteria
				.filter((cr) => cr.tier === "security_critical")
				.map((cr) => cr.id),
		) ?? [],
	);
	// Only flag security_critical criteria in na_criteria that are NOT na_eligible
	// (na_eligible security_critical criteria like glide_record_secure are intentionally N/A-able)
	if ([...naSet].some((id) => secCritIds.has(id) && !eligible.has(id)))
		warnings.push("na_no_security_critical");

	// category_score_violation_consistency
	for (const tierViolations of Object.values(v)) {
		for (const id of tierViolations) {
			const cat = rubric.categories?.find((c) =>
				c.criteria.some((cr) => cr.id === id),
			);
			if (cat && (category_scores[cat.id] ?? 0) >= 1.0) {
				warnings.push("category_score_violation_consistency");
				break; // one instance is enough to flag the rule
			}
		}
	}

	return [...new Set(warnings)]; // deduplicate across groups
}

// ---------------------------------------------------------------------------
// Main scoring functions
// ---------------------------------------------------------------------------

/**
 * Tier-aware scoring for categorized rubrics (rubric.categories present).
 * Returns a backward-compatible result object plus new structured fields.
 */
function scoreCategorized(llmScores, rubric) {
	const criterionIndex = buildCriterionIndex(rubric);
	const criterionResults = normalizeCriterionResults(
		llmScores,
		criterionIndex,
		rubric,
	);
	const categoryScoreMap = computeCategoryScores(criterionResults, rubric);
	const rawScore = computeRawScore(categoryScoreMap, rubric);
	const violations = collectViolations(criterionResults);
	const enforcement = applyEnforcement(rawScore, violations, rubric.scoring);
	const structured = buildStructuredOutput(
		rubric,
		criterionResults,
		categoryScoreMap,
		enforcement,
	);
	const validation_warnings = validateOutput(structured, rubric);

	// Legacy categoryScores shape: { [catId]: { score: 0-100, points, max } }
	const legacyCategoryScores = {};
	for (const [catId, rec] of categoryScoreMap) {
		legacyCategoryScores[catId] = {
			score: rec.displayScore,
			points: rec.earned,
			max: rec.max,
		};
	}

	return {
		// Legacy fields — shape unchanged, callers unaffected
		totalScore: Math.round(enforcement.score * 100),
		categoryScores: legacyCategoryScores,
		criterionDetails: llmScores,

		// New structured fields
		...structured,
		validation_warnings,
	};
}

/**
 * Simple flat scoring for rubrics without categories (accessibility, i18n, etc.).
 * Applies tier multipliers if tiers are present; otherwise uses 1.0 uniformly.
 * Does not emit structured enforcement fields — legacy shape only.
 */
function scoreFlat(scores, rubric) {
	const tierDefs = rubric.tiers ?? DEFAULT_TIERS;
	let weightedPoints = 0;
	let weightedMax = 0;

	for (const criterion of rubric.criteria) {
		const tier = criterion.tier ?? "correctness";
		const mult = (tierDefs[tier] ?? DEFAULT_TIER_CONFIG).weight_multiplier;
		const score = scores[criterion.id];
		const earned =
			score?.result === "pass"
				? criterion.points
				: score?.result === "partial"
					? criterion.points * 0.5
					: 0;
		weightedPoints += earned * mult;
		weightedMax += criterion.points * mult;
	}

	const totalScore =
		weightedMax > 0 ? Math.round((weightedPoints / weightedMax) * 100) : 0;

	return {
		totalScore,
		categoryScores: {},
		criterionDetails: scores,
	};
}
