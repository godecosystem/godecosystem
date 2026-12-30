import type { Root } from 'hast';
import { visit } from 'unist-util-visit';

import { isAlertType, matchAlertMarker } from '../../alerts.js';

export function rehypeAlerts() {
	return (tree: Root, file: { value: string | Uint8Array }) => {
		visit(tree, 'element', (node) => {
			if (node.tagName !== 'blockquote') return;
			const index = node.children.findIndex((child) => child.type === 'element');
			const paragraph = node.children[index];
			if (!paragraph || paragraph.type !== 'element' || paragraph.tagName !== 'p') return;
			const offset = paragraph.position?.start.offset;
			const first = paragraph.children[0];
			const input =
				offset !== undefined && typeof file.value === 'string'
					? file.value.slice(offset)
					: first?.type === 'text'
						? first.value
						: '';
			const match = matchAlertMarker(input);
			if (!match) return;
			const type = match[1].toLowerCase();
			if (!isAlertType(type)) return;
			const title = match[2]?.trim();
			node.properties.dataAlertType = type;
			if (title !== undefined) node.properties.dataAlertTitle = title;
			const markerLine = paragraph.position?.start.line;
			while (paragraph.children.length) {
				const child = paragraph.children[0];
				if (
					markerLine !== undefined &&
					child.position &&
					child.position.start.line > markerLine
				)
					break;
				if (child.type === 'text' && child.value.includes('\n')) {
					child.value = child.value.slice(child.value.indexOf('\n') + 1);
					if (!child.value) paragraph.children.shift();
					break;
				}
				paragraph.children.shift();
				if (child.type === 'element' && child.tagName === 'br') {
					const newline = paragraph.children[0];
					if (newline?.type === 'text' && newline.value === '\n')
						paragraph.children.shift();
					break;
				}
			}
			if (!paragraph.children.length) node.children.splice(index, 1);
		});
	};
}
