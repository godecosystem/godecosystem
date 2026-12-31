import { transformMarkdownMarkers } from './markers.js';

const marker = /^ {0,3}<!-- godeco:example -->\s*$/;
const link = /^ {0,3}\[([^\]]+)\]\(([^)\s]+)\)\s*$/;
const addonPath = /(?:^|\/)godot\/(addons\/.+?)\/?$/;

const attribute = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');

/** Turns a marked link to an addon scene, or its folder, into a live example. */
export function prepareExamples(source: string): string {
	let found = false;

	return transformMarkdownMarkers(source, (line, index, lines) => {
		if (!marker.test(line)) return false;
		let next = index + 1;
		while (next < lines.length && !lines[next].trim()) next++;
		const [, title, href] = link.exec(lines[next]?.replace(/\r$/, '') ?? '') ?? [];
		const path = href && addonPath.exec(href)?.[1];
		if (!path) {
			throw new Error(
				`Example marker on line ${index + 1} must precede a link into godot/addons/`
			);
		}
		lines[index] = found
			? ''
			: '\nimport { GodotExample as GodecoExample } from "@godeco/docs-example";\n';
		lines[next] =
			`<GodecoExample scene="${attribute(`res://${path}`)}" title="${attribute(title)}" />`;
		found = true;
		return true;
	});
}
