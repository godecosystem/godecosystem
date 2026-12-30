---
name: council-review
description: Use when the user asks for a council, second opinion, peer review, or to check or compare with other models (for example "council this", "check with Gemini on this code"). Runs multiple Copilot subagents on different models that grade and peer review each other.
---

# Council Review

Run only on explicit user request. The word "council" is not required; any request to consult, compare, or grade with other models counts. Never start a council on your own.

## Members

- Default members: `claude-opus` and `gpt-terra`.
- If the user names models (for example "check with Gemini"), use those instead of, or in addition to, the defaults as the wording implies. Map names to the closest valid `task` model ID and state which ID was chosen when the name is ambiguous.
- Run members through the `task` tool with the `model` parameter, so only the user's Copilot access is needed.

## Scoring

All scores are integers from 0 to 10, where 10 is the highest. Never use another scale.

## Flow

1. **Independent review.** Launch one read-only subagent per member in parallel (`rubber-duck` or `code-review`, or `general-purpose` when images must be viewed). Give each the same self-contained artifact, context, and rubric. Ask for an overall 0-10 score, a 0-10 score per rubric criterion, and findings with reasoning. Default criteria for code: correctness, type safety, design, risk, repository conventions.
2. **Peer review.** Send each member the other members' anonymized results, labelled "Reviewer A", "Reviewer B". Ask it to grade each (0-10) for accuracy and completeness, flag errors or missed issues, and give a revised score of its own.
3. **Synthesis.** Report concisely: a score table (initial, peer-graded, revised), consensus findings, disagreements with the deciding evidence, and a recommended action. Verify contested claims against the code before presenting them as fact.

## Rules

- Reviewers are read-only and must not edit files.
- Do not reveal model names to members during peer review.
- If a model is unavailable, say so and continue with the remaining members.
- Keep prompts self-contained; members do not share your context.
