import { resolve } from '$app/paths';
import { error } from '@sveltejs/kit';

import { markdown, renderDocMarkdown } from '#lib/server/markdown/markdown.config.js';
import {
	prepareAgentMarkdown,
	prepareDocMarkdown
} from '#lib/server/markdown/plugins/remark/index.js';

import { createDocsManifest } from './manifest.js';

const sources = import.meta.glob<string>('./content/**/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

export const docs = createDocsManifest(sources);

let searchTexts: Promise<ReadonlyMap<string, string>> | undefined;

export function getDocSearchTexts(): Promise<ReadonlyMap<string, string>> {
	searchTexts ??= Promise.all(
		docs.flatMap((tab) =>
			tab.pages.map(
				async (page) =>
					[
						`${tab.slug}/${page.slug}`,
						(await markdown.extractText(prepareDocMarkdown(page.source)))
							.replace(/\s+/g, ' ')
							.trim()
					] as const
			)
		)
	).then((entries) => new Map(entries));
	return searchTexts;
}

export function getDocNavigation() {
	return docs.map(({ pages, groups, ...tab }) => ({
		...tab,
		pages: pages.map(({ slug, title, description, icon }) => ({
			slug,
			title,
			description,
			icon
		})),
		groups: groups.map((group) => ({
			...group,
			pages: group.pages.map(({ slug, title, description, icon }) => ({
				slug,
				title,
				description,
				icon
			}))
		}))
	}));
}

export function getDocSlugs() {
	return getDocNavigation().flatMap((tab) =>
		tab.pages.map((page) => ({ slug: [tab.slug, page.slug].filter(Boolean).join('/') }))
	);
}

function findDoc(slug: string) {
	const [tabSlug, ...path] = slug.split('/');
	const pageSlug = path.join('/');
	const tab = docs.find((item) => item.slug === tabSlug);
	const doc = tab?.pages.find((item) => item.slug === pageSlug);
	if (!tab || !doc) error(404, 'Documentation page not found');
	return { tab, doc };
}

export function getDocSource(slug: string) {
	return prepareAgentMarkdown(findDoc(slug).doc.source);
}

export async function loadDoc(slug: string) {
	const { tab, doc } = findDoc(slug);
	const groupTitle = tab.groups.find((group) => group.pages.includes(doc))?.title;
	const pageIndex = tab.pages.indexOf(doc);
	const neighbor = (index: number) => {
		const page = tab.pages[index];
		return page
			? { slug: page.slug, title: page.title, description: page.description }
			: undefined;
	};
	const document = await renderDocMarkdown(doc.source);
	const directory = doc.name.includes('/')
		? doc.name.slice(0, doc.name.lastIndexOf('/') + 1)
		: '';
	const root = `/docs/${tab.slug}/`;
	const resolveLinks = (node: (typeof document.children)[number]) => {
		if (node.type !== 'element') return;
		const href = node.properties.href;
		if (
			node.tagName === 'a' &&
			typeof href === 'string' &&
			!href.startsWith('#') &&
			!href.startsWith('/') &&
			!/^[a-z][a-z\d+.-]*:/i.test(href)
		) {
			const target = new URL(href, `https://docs.invalid${root}${directory}`);
			if (target.pathname.startsWith(root)) {
				const path = target.pathname
					.replace(/\.md$/, '')
					.replace(/\/index$/, '')
					.replace(/\/$/, '');
				const page = path.startsWith(root) ? path.slice(root.length) : '';
				const sourcePage = tab.pages.find(
					(entry) => entry.name === page || entry.name === `${page}/index`
				);
				if (sourcePage) {
					const slug = [tab.slug, sourcePage.slug].filter(Boolean).join('/');
					node.properties.href = `${resolve('/(app)/docs/[...slug]', { slug })}${target.search}${target.hash}`;
				} else {
					console.warn(
						`Omitting link to unavailable documentation: ${tab.repository}/${directory}${href}`
					);
					delete node.properties.href;
				}
			}
		}
		node.children.forEach(resolveLinks);
	};
	document.children.forEach(resolveLinks);
	return {
		tab: { slug: tab.slug, title: tab.title, description: tab.description, github: tab.github },
		groupTitle,
		slug: doc.slug,
		title: doc.documentTitle,
		description: doc.description,
		source: prepareAgentMarkdown(doc.source),
		previous: neighbor(pageIndex - 1),
		next: neighbor(pageIndex + 1),
		document
	};
}
