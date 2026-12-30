const openingFence = /^ {0,3}(`{3,}|~{3,})([^`]*)$/;

export function transformMarkdownMarkers(
	source: string,
	transform: (line: string, index: number, lines: string[]) => boolean
): string {
	const lines = source.split('\n');
	let fence: { character: string; length: number } | undefined;
	let inFrontmatter = lines[0]?.replace(/\r$/, '') === '---';
	let changed = false;

	for (let index = 0; index < lines.length; index++) {
		const line = lines[index].replace(/\r$/, '');
		if (inFrontmatter) {
			if (index > 0 && (line === '---' || line === '...')) inFrontmatter = false;
			continue;
		}
		if (fence) {
			const closing = /^ {0,3}(`+|~+)\s*$/.exec(line);
			if (closing && closing[1][0] === fence.character && closing[1].length >= fence.length) {
				fence = undefined;
			}
			continue;
		}
		if (transform(line, index, lines)) {
			changed = true;
			continue;
		}
		const opening = openingFence.exec(line);
		if (opening) fence = { character: opening[1][0], length: opening[1].length };
	}
	return changed ? lines.join('\n') : source;
}
