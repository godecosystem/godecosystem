import { describe, expect, it, vi } from 'vitest';

vi.mock('$app/paths', () => ({
	asset: (file: string) => `/${file}`,
	resolve: (_route: string, { slug }: { slug: string }) => `/docs/${slug}`
}));

vi.mock('./manifest.js', async (importOriginal) => {
	const actual = await importOriginal<typeof import('./manifest.js')>();
	return {
		...actual,
		createDocsManifest: () =>
			actual.createDocsManifest(
				{
					'./content/godeco-ui/index.md': '## Introduction',
					'./content/godeco-ui/components/tooltip.md': '## Signals and animations',
					'./content/godeco-ui/components/dialog.md': [
						'## Dialog',
						'[Animations](./tooltip.md#signals-and-animations)',
						'[Query](./tooltip.md?mode=demo#signals-and-animations)',
						'[Tooltip](./tooltip.md)',
						'[GitHub](https://github.com/godecosystem/godeco-ui#readme)'
					].join('\n\n')
				},
				[
					{
						title: 'UI',
						slug: 'ui',
						repository: 'godeco-ui',
						icon: 'PanelsTopLeft',
						pages: [
							{ title: 'Introduction', fileName: 'index.md', slug: 'docs/ui' },
							{
								title: 'Tooltip',
								fileName: 'components/tooltip.md',
								slug: 'docs/ui/components/tooltip'
							},
							{
								title: 'Dialog',
								fileName: 'components/dialog.md',
								slug: 'docs/ui/components/dialog'
							}
						]
					}
				]
			)
	};
});

import { loadDoc } from './index.js';

function properties(
	nodes: Awaited<ReturnType<typeof loadDoc>>['document']['children'],
	name: string
): string[] {
	return nodes.flatMap((node) =>
		node.type === 'element'
			? [
					...(typeof node.properties[name] === 'string' ? [node.properties[name]] : []),
					...properties(node.children, name)
				]
			: []
	);
}

describe('addon documentation links', () => {
	it('preserves cross-page fragments matching the unprefixed heading IDs', async () => {
		const dialog = await loadDoc('ui/components/dialog');
		const tooltip = await loadDoc('ui/components/tooltip');
		const [id] = properties(tooltip.document.children, 'id');

		expect(id).toBe('signals-and-animations');
		expect(properties(dialog.document.children, 'href')).toEqual([
			`/docs/ui/components/tooltip#${id}`,
			`/docs/ui/components/tooltip?mode=demo#${id}`,
			'/docs/ui/components/tooltip',
			'https://github.com/godecosystem/godeco-ui#readme'
		]);
	});
});
