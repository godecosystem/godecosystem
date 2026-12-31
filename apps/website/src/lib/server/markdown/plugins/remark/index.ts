import { prepareExamples } from './example.js';
import { prepareFileTrees } from './file-tree.js';
import { prepareSteps } from './steps.js';

export function prepareDocMarkdown(source: string): string {
	return prepareSteps(prepareFileTrees(prepareExamples(source)));
}

export function prepareAgentMarkdown(source: string): string {
	const lines = source.split('\n');
	let inFrontmatter = lines[0]?.replace(/\r$/, '') === '---';
	let fence: { character: string; length: number } | undefined;

	const openingFence = /^ {0,3}(`{3,}|~{3,})([^`]*)$/;
	const godecoComment = /<!--\s*godeco[\s\S]*?-->/gi;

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

		const opening = openingFence.exec(line);
		if (opening) {
			fence = { character: opening[1][0], length: opening[1].length };
			continue;
		}

		if (/^ {0,3}<!--\s*godeco:/i.test(line) && !/-->/.test(line)) {
			lines[index] = '';
			while (++index < lines.length) {
				const current = lines[index].replace(/\r$/, '');
				lines[index] = '';
				if (/-->/.test(current)) break;
			}
			continue;
		}

		lines[index] = line.replace(godecoComment, '');
	}

	return lines
		.join('\n')
		.replace(/\n{3,}/g, '\n\n')
		.replace(/[ \t]+\n/g, '\n');
}
