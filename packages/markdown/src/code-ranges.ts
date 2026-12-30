export type CodeLineRange = { start: number; end: number };
export type CodeLineSelections = {
	highlight?: string;
	diffAdd?: string;
	diffRemove?: string;
};

export function parseCodeRanges(value: unknown): CodeLineRange[] | undefined {
	if (
		typeof value !== 'string' ||
		!/^\s*[1-9]\d*(?:\s*-\s*[1-9]\d*)?(?:\s*,\s*[1-9]\d*(?:\s*-\s*[1-9]\d*)?)*\s*$/.test(value)
	)
		return;
	const ranges = value.split(',').map((range) => {
		const [start, end = start] = range.split('-').map(Number);
		return { start, end };
	});
	if (
		ranges.some(
			({ start, end }) =>
				!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || end < start
		)
	)
		return;
	return ranges;
}

export function codeRangeConflict(selections: CodeLineSelections): string | undefined {
	const ranges = Object.entries(selections)
		.flatMap(([option, value]) =>
			(parseCodeRanges(value) ?? []).map((range) => ({ ...range, option }))
		)
		.sort((a, b) => a.start - b.start);
	const ends = new Map<string, number>();
	for (const { start, end, option } of ranges) {
		for (const [other, last] of ends) {
			if (other !== option && start <= last)
				return `Code fence line ${start} overlaps between ${other} and ${option}`;
		}
		ends.set(option, Math.max(ends.get(option) ?? 0, end));
	}
}
