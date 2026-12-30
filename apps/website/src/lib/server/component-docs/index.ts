import { createMarkdownProcessor, readMetadata } from '@repo/markdown';
import { error } from '@sveltejs/kit';

import { markdownComponents } from '#lib/shared/config/markdown/markdown-components.config.js';

const documents = import.meta.glob<string>('../../../../../../packages/ui/src/*/doc.md', {
	query: '?raw',
	import: 'default',
	eager: true
});
const examples = import.meta.glob<string>(
	'../../../../../../packages/ui/src/*/examples/**/*.{svelte,ts,js,json,css,md}',
	{ query: '?raw', import: 'default' }
);

function slugFromPath(path: string, suffixLength: number): string {
	const parts = path.split('/');
	const slug = parts.at(-suffixLength - 1);
	if (!slug) throw new Error(`Invalid component documentation path: ${path}`);
	return slug;
}

const docsBySlug = new Map(
	Object.entries(documents).map(([path, source]) => {
		const slug = slugFromPath(path, 1);
		const { title, description } = readMetadata(source);
		if (
			typeof title !== 'string' ||
			!title.trim() ||
			typeof description !== 'string' ||
			!description.trim()
		)
			throw new Error(
				`Component "${slug}" must have a title and description in its frontmatter`
			);
		return [slug, { source, title, description }] as const;
	})
);
export const componentDocs = [...docsBySlug.entries()]
	.map(([slug, { title }]) => ({ slug, title }))
	.sort((a, b) => a.slug.localeCompare(b.slug));

export async function loadComponentDoc(slug: string) {
	const doc = docsBySlug.get(slug);
	if (!doc) error(404, 'Component not found');
	const prefix = `../../../../../../packages/ui/src/${slug}/examples/`;
	const files = Object.fromEntries(
		await Promise.all(
			Object.entries(examples)
				.filter(([path]) => path.startsWith(prefix))
				.map(async ([path, load]) => [
					`./examples/${path.slice(prefix.length)}`,
					await load()
				])
		)
	);
	if (!Object.hasOwn(files, './examples/example.svelte'))
		throw new Error(`Missing example for component "${slug}"`);
	const markdown = createMarkdownProcessor({
		components: markdownComponents,
		fileReader: { files }
	});
	const [result, exampleDocument] = await Promise.all([
		markdown.process(doc.source),
		markdown.toHast('<FileReader file="./examples/example.svelte" />')
	]);
	return {
		slug,
		title: doc.title,
		description: doc.description,
		document: result.hast,
		exampleDocument
	};
}
