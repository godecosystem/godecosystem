import type { IconName } from '#lib/shared/route-data/index.js';

import { defineDocNavigation } from '../../route-data/docs/doc-navigation.js';
import type { DocTab } from '../../route-data/docs/doc-navigation.js';

export const docNavigation = defineDocNavigation({
	tabs: [
		{
			title: 'Commands',
			icon: 'Terminal',
			groups: [
				{
					title: 'Getting Started',
					icon: 'goal',
					showTitle: false,
					combineHref: false,
					pages: [
						{ title: 'Introduction', icon: 'book-open-check', slug: 'docs/commands' },
						{
							title: 'Quick Start',
							icon: 'rocket',
							fileName: 'installation.md',
							slug: 'docs/commands/installation'
						}
					]
				},
				{
					title: 'Commands',
					pages: [
						{ title: 'Definitions' },
						{ title: 'Arguments' },
						{ title: 'Results' },
						'loadRest'
					]
				},
				{ title: 'Integration', pages: 'auto' },
				{ title: 'Examples', pages: 'auto' },
				{ title: 'Advanced', pages: 'auto' }
			]
		},
		{
			title: 'Git Version',
			icon: 'GitBranch',
			groups: [
				{
					title: 'Getting Started',
					icon: 'goal',
					showTitle: false,
					combineHref: false,
					pages: [
						{
							title: 'Introduction',
							icon: 'book-open-check',
							slug: 'docs/git-version'
						},
						{ title: 'Quick Start', icon: 'rocket' }
					]
				},
				{
					title: 'Versioning',
					pages: [{ title: 'Git Versioning' }, { title: 'Formats' }, 'loadRest']
				},
				{ title: 'Exports', pages: 'auto' }
			]
		},
		{
			title: 'Router',
			icon: 'Route',
			groups: [
				{
					title: 'Getting Started',
					icon: 'goal',
					showTitle: false,
					combineHref: false,
					pages: [
						{ title: 'Introduction', icon: 'book-open-check', slug: 'docs/router' },
						{ title: 'Quick Start', icon: 'rocket' }
					]
				},
				{ title: 'Routing', icon: 'route', pages: 'auto' },
				{ title: 'Advanced Routing', icon: 'waypoints', pages: 'auto' },
				{ title: 'Miscellaneous', icon: 'dices', pages: [{ title: 'FAQ' }, 'loadRest'] }
			]
		},
		{
			title: 'Settings',
			icon: 'Settings',
			groups: [
				{
					title: 'Getting Started',
					icon: 'goal',
					showTitle: false,
					combineHref: false,
					pages: [
						{ title: 'Introduction', icon: 'book-open-check', slug: 'docs/settings' },
						{ title: 'Quick Start', icon: 'rocket' }
					]
				},
				{ title: 'Settings', pages: 'auto' },
				{
					title: 'Saving and Editing',
					pages: [
						{ title: 'Saving Settings', fileName: 'persistence.md' },
						{ title: 'Editing Sessions' },
						'loadRest'
					]
				},
				{ title: 'Building a Settings UI', pages: 'auto' },
				{ title: 'Customization', pages: 'auto' }
			]
		},
		{
			title: 'UI',
			icon: 'PanelsTopLeft',
			groups: [
				{
					title: 'Getting Started',
					icon: 'goal',
					showTitle: false,
					combineHref: false,
					pages: [
						{ title: 'Introduction', icon: 'book-open-check', slug: 'docs/ui' },
						{
							title: 'Quick Start',
							icon: 'rocket',
							fileName: 'installation.md',
							slug: 'docs/ui/installation'
						}
					]
				},
				{
					title: 'Components',
					pages: [
						{ title: 'Tooltip' },
						{ title: 'Popover' },
						{ title: 'Dialog' },
						'loadRest'
					]
				},
				{ title: 'Positioning', pages: 'auto' }
			]
		}
	]
});

export function getConfiguredTabs(): (DocTab & {
	slug: string;
	repository: string;
	icon?: IconName;
})[] {
	if (!Array.isArray(docNavigation.tabs))
		throw new Error('Addon documentation requires configured tabs');
	const slugs = new Set<string>();
	return docNavigation.tabs.map((tab) => {
		const slug = tab.title.trim().toLowerCase().replace(/\s+/g, '-');
		if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slugs.has(slug)) {
			throw new Error(`Invalid documentation tab: ${tab.title}`);
		}
		slugs.add(slug);
		const icon = tab.icon?.replace(/(^|-)([a-z])/g, (_, _separator: string, letter: string) =>
			letter.toUpperCase()
		);
		return { ...tab, slug, repository: `godeco-${slug}`, icon: icon as IconName | undefined };
	});
}
