import { describe, expect, it } from 'vitest';

import { getConfiguredTabs } from '../config/routes/docs.config.js';
import { createDocsManifest } from './manifest';

const page = (description = 'Test page') => `---\ndescription: ${description}\n---\n\nContent.`;
const tab = {
	title: 'Router',
	slug: 'router',
	repository: 'godeco-router',
	icon: 'Route' as const,
	groups: [
		{
			title: 'Getting Started',
			showTitle: false,
			combineHref: false,
			pages: [
				{ title: 'Introduction', slug: 'docs/router' },
				{ title: 'Quick Start', icon: 'Rocket' }
			]
		},
		{ title: 'Advanced Routing', pages: 'auto' as const }
	]
};
const documents = {
	'./content/godeco-router/getting-started/introduction.md': page(),
	'./content/godeco-router/getting-started/quick-start.md': page(),
	'./content/godeco-router/advanced-routing/groups.md': page(),
	'./content/godeco-router/advanced-routing/params.md': page()
};

describe('addon docs manifest', () => {
	it('resolves ordered groups, explicit pages and automatic pages', () => {
		const [result] = createDocsManifest(documents, [tab]);
		expect(result.groups.map(({ title }) => title)).toEqual([
			'Getting Started',
			'Advanced Routing'
		]);
		expect(result.groups[0].showTitle).toBe(false);
		expect(result.pages.map(({ slug }) => slug)).toEqual([
			'',
			'quick-start',
			'advanced-routing/groups',
			'advanced-routing/params'
		]);
		expect(result.pages[1]).toMatchObject({ title: 'Quick Start', icon: 'Rocket' });
	});

	it('discovers pages containing portable file-tree markers', () => {
		const introduction = `${page()}\n\n<!-- godeco:tree -->\n\`\`\`text\nroutes/\n  +page.tscn\n\`\`\``;
		const [result] = createDocsManifest(
			{
				...documents,
				'./content/godeco-router/getting-started/introduction.md': introduction
			},
			[tab]
		);
		expect(result.pages[0].source).toBe(introduction);
	});

	it('discovers pages containing portable steps markers', () => {
		const introduction = `${page()}\n\n<!-- godeco:steps -->\n\n1. **Install**\n\n   Install the addon.`;
		const [result] = createDocsManifest(
			{
				...documents,
				'./content/godeco-router/getting-started/introduction.md': introduction
			},
			[tab]
		);
		expect(result.pages[0].source).toBe(introduction);
	});

	it('uses frontmatter for document titles without changing navigation titles or slugs', () => {
		const [result] = createDocsManifest(
			{
				...documents,
				'./content/godeco-router/getting-started/introduction.md':
					'---\ntitle: What is Godot-Router?\ndescription: Introduction\n---\n\nContent.',
				'./content/godeco-router/advanced-routing/faq.md':
					'---\ntitle: FAQ\ndescription: Questions\n---\n\nContent.'
			},
			[tab]
		);
		expect(result.pages[0]).toMatchObject({
			title: 'Introduction',
			documentTitle: 'What is Godot-Router?',
			slug: ''
		});
		expect(result.pages.find(({ name }) => name === 'advanced-routing/faq')).toMatchObject({
			title: 'Faq',
			documentTitle: 'FAQ',
			slug: 'advanced-routing/faq'
		});
		expect(result.pages.find(({ name }) => name === 'advanced-routing/groups')).toMatchObject({
			title: 'Groups',
			documentTitle: 'Groups'
		});
	});

	it('rejects invalid frontmatter titles', () => {
		expect(() =>
			createDocsManifest(
				{
					...documents,
					'./content/godeco-router/advanced-routing/groups.md':
						'---\ntitle: 42\ndescription: Test page\n---\n\nContent.'
				},
				[tab]
			)
		).toThrow('must have a string title');
	});

	it('accepts missing or blank titles and descriptions', () => {
		const [result] = createDocsManifest(
			{
				...documents,
				'./content/godeco-router/getting-started/introduction.md':
					'Content without frontmatter.',
				'./content/godeco-router/getting-started/quick-start.md':
					'---\ntitle: Getting going\n---\n\nContent.',
				'./content/godeco-router/advanced-routing/groups.md':
					'---\ndescription: Group descriptions\n---\n\nContent.',
				'./content/godeco-router/advanced-routing/params.md':
					'---\ntitle: " "\ndescription: ""\n---\n\nContent.'
			},
			[tab]
		);
		expect(result.description).toBeUndefined();
		expect(
			result.pages.map(({ documentTitle, description }) => ({ documentTitle, description }))
		).toEqual([
			{ documentTitle: 'Introduction', description: undefined },
			{ documentTitle: 'Getting going', description: undefined },
			{ documentTitle: 'Groups', description: 'Group descriptions' },
			{ documentTitle: 'Params', description: undefined }
		]);
	});

	it('rejects invalid frontmatter descriptions', () => {
		expect(() =>
			createDocsManifest(
				{
					...documents,
					'./content/godeco-router/advanced-routing/groups.md':
						'---\ndescription: 42\n---\n\nContent.'
				},
				[tab]
			)
		).toThrow('must have a string description');
	});

	it('omits missing pages and addons without a landing page', () => {
		const partial: Record<string, string> = { ...documents };
		delete partial['./content/godeco-router/getting-started/quick-start.md'];
		const [result] = createDocsManifest(partial, [tab]);
		expect(result.pages.map(({ slug }) => slug)).toEqual([
			'',
			'advanced-routing/groups',
			'advanced-routing/params'
		]);
		expect(createDocsManifest({}, [tab])).toEqual([]);
		const withoutLanding: Record<string, string> = { ...documents };
		delete withoutLanding['./content/godeco-router/getting-started/introduction.md'];
		expect(createDocsManifest(withoutLanding, [tab])).toEqual([]);
	});

	it('reports duplicate routes', () => {
		const duplicate = {
			...tab,
			groups: [
				{
					title: 'Getting Started',
					pages: [
						{ title: 'Introduction', slug: 'docs/router' },
						{ title: 'Quick Start', slug: 'docs/router' }
					]
				}
			]
		};
		expect(() => createDocsManifest(documents, [duplicate])).toThrow(
			'Duplicate documentation path'
		);
	});

	it('rejects private documents rather than exposing them on the static site', () => {
		expect(() => createDocsManifest(documents, [{ ...tab, private: true }])).toThrow(
			'Private addon documentation'
		);
	});

	it('loads remaining files after explicitly configured pages', () => {
		const configured = {
			...tab,
			groups: [
				tab.groups[0],
				{
					title: 'Advanced Routing',
					pages: [{ title: 'Parameters', fileName: 'params.md' }, 'loadRest'] as const
				}
			]
		};
		const [result] = createDocsManifest(documents, [configured]);
		expect(result.groups[1].pages.map(({ title }) => title)).toEqual(['Parameters', 'Groups']);
		expect(result.groups[1].pages.map(({ slug }) => slug)).toEqual([
			'advanced-routing/parameters',
			'advanced-routing/groups'
		]);
	});

	it('uses index.md as the landing page for a flat tab', () => {
		const flat = {
			title: 'Commands',
			slug: 'commands',
			repository: 'godeco-commands',
			icon: 'Terminal' as const,
			pages: 'auto' as const
		};
		const [result] = createDocsManifest(
			{
				'./content/godeco-commands/index.md': page(),
				'./content/godeco-commands/installation.md': page()
			},
			[flat]
		);
		expect(result.pages.map(({ slug }) => slug)).toEqual(['', 'installation']);
	});

	it('categorizes addon guides while preserving existing landing and installation paths', () => {
		const paths = [
			'godeco-commands/getting-started/introduction',
			'godeco-commands/getting-started/installation',
			'godeco-commands/commands/definitions',
			'godeco-commands/commands/arguments',
			'godeco-commands/commands/results',
			'godeco-commands/integration/discovery',
			'godeco-commands/examples/console',
			'godeco-commands/advanced/configuration',
			'godeco-git-version/getting-started/introduction',
			'godeco-git-version/getting-started/quick-start',
			'godeco-git-version/versioning/git-versioning',
			'godeco-git-version/versioning/formats',
			'godeco-git-version/exports/exporting',
			'godeco-router/routing/navigation',
			'godeco-router/miscellaneous/faq',
			'godeco-settings/getting-started/introduction',
			'godeco-settings/getting-started/quick-start',
			'godeco-settings/settings/schema',
			'godeco-settings/saving-and-editing/persistence',
			'godeco-settings/saving-and-editing/editing-sessions',
			'godeco-settings/building-a-settings-ui/binding-controls',
			'godeco-settings/customization/custom-settings',
			'godeco-ui/getting-started/introduction',
			'godeco-ui/getting-started/installation',
			'godeco-ui/components/tooltip',
			'godeco-ui/components/popover',
			'godeco-ui/components/dialog',
			'godeco-ui/positioning/floating-positioning'
		];
		const sources = {
			...documents,
			...Object.fromEntries(paths.map((path) => [`./content/${path}.md`, page()]))
		};
		const result = createDocsManifest(sources, getConfiguredTabs());

		expect(result.map(({ slug, groups }) => [slug, groups.map(({ title }) => title)])).toEqual([
			['commands', ['Getting Started', 'Commands', 'Integration', 'Examples', 'Advanced']],
			['git-version', ['Getting Started', 'Versioning', 'Exports']],
			['router', ['Getting Started', 'Routing', 'Advanced Routing', 'Miscellaneous']],
			[
				'settings',
				[
					'Getting Started',
					'Settings',
					'Saving and Editing',
					'Building a Settings UI',
					'Customization'
				]
			],
			['ui', ['Getting Started', 'Components', 'Positioning']]
		]);
		for (const tab of result) {
			expect(tab.pages[0].slug).toBe('');
			expect(tab.pages.slice(0, 2).map(({ title, icon }) => ({ title, icon }))).toEqual([
				{ title: 'Introduction', icon: 'book-open-check' },
				{ title: 'Quick Start', icon: 'rocket' }
			]);
		}
		expect(result[0].pages[1].slug).toBe('installation');
		expect(result[4].pages[1].slug).toBe('installation');
		expect(result[0].pages.some(({ slug }) => slug === 'commands/definitions')).toBe(true);
		expect(result[4].pages.some(({ slug }) => slug === 'components/dialog')).toBe(true);
	});
});
