import { readMetadata } from '@repo/markdown';

import { getConfiguredTabs } from '../config/routes/docs.config.js';
import { prepareDocMarkdown } from '../markdown/plugins/remark/index.js';
import type {
	DocGroup,
	DocPage,
	DocPrivateAccess,
	PageItems
} from '../route-data/docs/doc-navigation.js';

type ConfiguredTab = ReturnType<typeof getConfiguredTabs>[number];

function segment(value: string) {
	const result = value
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, '')
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-');
	if (!result) throw new Error(`Invalid documentation name: ${value}`);
	return result;
}

function safePath(value: string) {
	if (!/^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/.test(value)) {
		throw new Error(`Invalid documentation path: ${value}`);
	}
	return value;
}

function assertPublic(access: DocPrivateAccess | undefined) {
	if (access !== undefined && access !== false) {
		throw new Error('Private addon documentation is not supported by this static site');
	}
}

export function createDocsManifest(
	documents: Record<string, string>,
	tabs: ConfiguredTab[] = getConfiguredTabs()
) {
	return tabs.flatMap((tab) => {
		assertPublic(tab.private);
		if (tab.combineHref === false)
			throw new Error(`Addon tab must have its own URL: ${tab.title}`);
		const prefix = `./content/${tab.repository}/${tab.folderPath ? `${safePath(tab.folderPath)}/` : ''}`;
		const files = new Map(
			Object.entries(documents)
				.filter(([path]) => path.startsWith(prefix) && path.endsWith('.md'))
				.map(([path, source]) => [safePath(path.slice(prefix.length, -3)), source] as const)
		);
		const usedSlugs = new Set<string>();
		const usedFiles = new Set<string>();

		function resolvePages(items: PageItems | 'auto', group?: DocGroup) {
			assertPublic(group?.private);
			const folder = group ? safePath(group.folderPath ?? segment(group.title)) : '';
			const explicit: DocPage[] = [];
			let loadRest = items === 'auto';
			if (items !== 'auto') {
				for (const item of items) {
					if (item === 'loadRest') loadRest = true;
					else explicit.push(item);
				}
			}
			const names = new Set(
				explicit.map((page) =>
					(page.fileName ?? segment(page.title)).replace(/\.md$/, '').split('/').pop()
				)
			);
			const auto = loadRest
				? [...files.keys()]
						.filter((name) => {
							const parent = name.includes('/')
								? name.slice(0, name.lastIndexOf('/'))
								: '';
							return parent === folder && !names.has(name.split('/').pop());
						})
						.sort((a, b) => a.localeCompare(b))
						.map((name): DocPage => ({
							title:
								name.split('/').pop() === 'index'
									? 'Introduction'
									: name
											.split('/')
											.pop()!
											.split('-')
											.map((part) => part[0].toUpperCase() + part.slice(1))
											.join(' '),
							fileName: name.split('/').pop()
						}))
				: [];

			return [...explicit, ...auto].flatMap((page) => {
				assertPublic(page.private);
				const file = (page.fileName ?? segment(page.title)).replace(/\.md$/, '');
				const name = safePath(
					file.includes('/') ? file : [folder, file].filter(Boolean).join('/')
				);
				const source = files.get(name);
				if (source === undefined) {
					console.warn(`Skipping missing documentation file: ${prefix}${name}.md`);
					return [];
				}
				if (usedFiles.has(name)) throw new Error(`Duplicate documentation file: ${name}`);
				usedFiles.add(name);
				const metadata = readMetadata(prepareDocMarkdown(source));
				if (metadata.description != null && typeof metadata.description !== 'string') {
					throw new Error(
						`${prefix}${name}.md must have a string description in frontmatter`
					);
				}
				if (metadata.title != null && typeof metadata.title !== 'string') {
					throw new Error(`${prefix}${name}.md must have a string title in frontmatter`);
				}
				let slug: string;
				if (page.slug) {
					const custom = page.slug.replace(/^\/+|\/+$/g, '').replace(/^docs(?:\/|$)/, '');
					slug =
						custom === tab.slug
							? ''
							: custom.startsWith(`${tab.slug}/`)
								? custom.slice(tab.slug.length + 1)
								: custom;
				} else if (!group && name === 'index') {
					slug = '';
				} else {
					slug = [
						group && group.combineHref !== false ? segment(group.title) : '',
						segment(page.title)
					]
						.filter(Boolean)
						.join('/');
				}
				if (slug) safePath(slug);
				if (usedSlugs.has(slug))
					throw new Error(`Duplicate documentation path: ${tab.slug}/${slug}`);
				usedSlugs.add(slug);
				return [
					{
						slug,
						name,
						title: page.title,
						documentTitle: metadata.title?.trim() ? metadata.title : page.title,
						description: metadata.description?.trim()
							? metadata.description
							: undefined,
						icon: page.icon,
						source
					}
				];
			});
		}

		let groups: {
			title: string;
			icon?: string;
			showTitle: boolean;
			collapsible: boolean;
			pages: ReturnType<typeof resolvePages>;
		}[];
		if (tab.groups) {
			const configured =
				tab.groups === 'auto'
					? [
							...new Set(
								[...files.keys()]
									.filter((name) => name.includes('/'))
									.map((name) => name.split('/')[0])
							)
						]
							.sort((a, b) => a.localeCompare(b))
							.map((folder): DocGroup => ({
								title: folder
									.split('-')
									.map((part) => part[0].toUpperCase() + part.slice(1))
									.join(' '),
								folderPath: folder,
								pages: 'auto'
							}))
					: tab.groups;
			groups = configured
				.map((group) => ({
					title: group.title,
					icon: group.icon,
					showTitle: group.showTitle ?? true,
					collapsible: group.collapsible ?? true,
					pages: resolvePages(group.pages, group)
				}))
				.filter((group) => group.pages.length > 0);
		} else {
			groups = [
				{
					title: tab.title,
					showTitle: false,
					collapsible: false,
					pages: resolvePages(tab.pages ?? 'auto')
				}
			];
		}
		const pages = groups.flatMap((group) => group.pages);
		const landing = pages.find((page) => page.slug === '');
		if (!landing) {
			console.warn(`Skipping ${tab.title} documentation: missing landing page.`);
			return [];
		}
		return [
			{
				...tab,
				description: landing.description,
				github: `https://github.com/godecosystem/${tab.repository}`,
				groups,
				pages
			}
		];
	});
}
