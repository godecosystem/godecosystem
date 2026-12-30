import { afterEach, describe, expect, expectTypeOf, it } from 'vitest';

import {
	getSearch,
	type GroupInputData,
	Search,
	type SearchOptions,
	setSearch
} from '../search-dialog-context.svelte';

type Href = '/' | '/docs';

const cleanups: (() => void)[] = [];

afterEach(() => {
	for (const cleanup of cleanups.splice(0)) cleanup();
});

function createSearch(description: string, options: SearchOptions = {}, content?: string) {
	let search: Search<Href> | undefined;
	const groups: GroupInputData<Href>[] = [
		{
			title: 'Documentation',
			items: [{ href: '/docs', title: 'Documentation', description, content }]
		}
	];
	cleanups.push(
		$effect.root(() => {
			search = new Search<Href>({
				...options,
				getOpen: () => false,
				setOpen: () => {},
				getGroups: () => groups
			});
		})
	);
	if (!search) throw new Error('Search was not initialized');
	return search;
}

describe('description snippets', () => {
	it('shows descriptions by default and matching content when the description does not match', () => {
		const content = `${'a'.repeat(100)} needle ${'b'.repeat(100)}`;
		const search = createSearch('Brief description', {}, content);

		expect(search.getDefaultResults().get('Documentation')?.items[0]?.description).toBe(
			'Brief description'
		);
		expect(search.getResults('needle').get('Documentation')?.items[0]?.description).toContain(
			'needle'
		);
		expect(search.getResults('brief').get('Documentation')?.items[0]?.description).toBe(
			'Brief description'
		);
		expect(search.getResults('Documentation').get('Documentation')?.items[0]?.description).toBe(
			'Brief description'
		);
	});

	it('uses the utility defaults for both result paths when no options are supplied', () => {
		const description = `search ${'a'.repeat(180)}`;
		const search = createSearch(description);
		const expected = `${description.slice(0, 80)}...`;

		expect(search.getDefaultResults().get('Documentation')?.items[0]?.description).toBe(
			expected
		);
		expect(search.getResults('search').get('Documentation')?.items[0]?.description).toBe(
			expected
		);
	});

	it('applies a shared custom budget and suffix without truncating the index', () => {
		const description = `search ${'a'.repeat(150)} needle ${'b'.repeat(100)}`;
		const search = createSearch(description, {
			stripContent: { totalCharacters: 120, trailingCharacters: '~' }
		});
		const expected = `${description.slice(0, 120)}~`;

		expect(search.getDefaultResults().get('Documentation')?.items[0]?.description).toBe(
			expected
		);
		expect(search.getResults('search').get('Documentation')?.items[0]?.description).toBe(
			expected
		);
		expect(search.getResults('needle').get('Documentation')?.items[0]?.href).toBe('/docs');
		expect(search.getDefaultResults().get('Documentation')?.items[0]?.description).toBe(
			expected
		);
	});

	it('centers the first query match even within the first character budget', () => {
		const description = `${'a'.repeat(100)} needle ${'b'.repeat(100)}`;
		const search = createSearch(description, {
			stripContent: { totalCharacters: 120, trailingCharacters: '~' }
		});
		const matchPosition = description.indexOf('needle');
		const start = matchPosition - 57;

		expect(search.getResults('needle').get('Documentation')?.items[0]?.description).toBe(
			`~${description.slice(start, start + 120)}~`
		);
	});

	it('leaves short descriptions unchanged', () => {
		const search = createSearch('search docs', { stripContent: { totalCharacters: 120 } });

		expect(search.getDefaultResults().get('Documentation')?.items[0]?.description).toBe(
			'search docs'
		);
		expect(search.getResults('search').get('Documentation')?.items[0]?.description).toBe(
			'search docs'
		);
	});
});

it('preserves href types on the provider instance and its results', () => {
	expectTypeOf<ReturnType<typeof getSearch>>().toEqualTypeOf<Search>();
	expectTypeOf<ReturnType<typeof setSearch<Href>>>().toEqualTypeOf<Search<Href>>();
	expectTypeOf<Parameters<typeof setSearch<Href>>[0]['getGroups']>().toEqualTypeOf<
		(() => GroupInputData<Href>[]) | undefined
	>();
	expectTypeOf<ReturnType<Search<Href>['getResults']>['get']>()
		.returns.exclude<undefined>()
		.toHaveProperty('items')
		.items.toHaveProperty('href')
		.toEqualTypeOf<Href>();
	expectTypeOf<ReturnType<Search<Href>['getDefaultResults']>['get']>()
		.returns.exclude<undefined>()
		.toHaveProperty('items')
		.items.toHaveProperty('href')
		.toEqualTypeOf<Href>();
});

it('indexes nested groups and keeps only matching branches with linked ancestors', () => {
	const groups: GroupInputData[] = [
		{
			id: 'documents',
			title: 'Documents',
			keywords: ['portfolio'],
			items: [],
			subGroups: [
				{
					id: 'resumes',
					title: 'Resumes',
					items: [
						{
							href: '/resumes/templates',
							title: 'Templates',
							description: 'Resume layouts'
						}
					],
					associatedItem: {
						href: '/resumes',
						title: 'Resumes',
						description: 'Manage resumes'
					}
				},
				{
					id: 'cv',
					title: 'Resumes',
					items: [
						{
							href: '/cv/templates',
							title: 'Templates',
							description: 'Academic layouts'
						}
					],
					associatedItem: { href: '/cv', title: 'CVs', description: 'Manage CVs' }
				}
			]
		}
	];
	let search: Search | undefined;
	cleanups.push(
		$effect.root(() => {
			search = new Search({
				getOpen: () => false,
				setOpen: () => {},
				getGroups: () => groups
			});
		})
	);
	if (!search) throw new Error('Search was not initialized');

	const documents = search.getDefaultResults().get('documents');
	expect(documents && [...documents.subGroups.keys()]).toEqual(['resumes', 'cv']);
	const match = search.getResults('Academic').get('documents');
	expect(match && [...match.subGroups.keys()]).toEqual(['cv']);
	expect(match?.subGroups.get('cv')?.associatedItem?.href).toBe('/cv');
	expect(match?.subGroups.get('cv')?.items.map((item) => item.href)).toEqual(['/cv/templates']);
	expect(search.getResults('portfolio').get('documents')?.subGroups.size).toBe(2);
	expect(search.getResults('Documents').get('documents')?.subGroups.size).toBe(2);
	const ranked = search.getResults(['Academic', 'Resume layouts']).get('documents');
	expect(ranked && [...ranked.subGroups.keys()]).toEqual(['cv', 'resumes']);
	const limited = search.getResults('Academic', 1).get('documents')?.subGroups.get('cv');
	expect(limited?.associatedItem?.href).toBe('/cv');
	expect(limited?.items.map((item) => item.href)).toEqual(['/cv/templates']);
});

it.each([
	{
		groups: [
			{ title: 'Same', items: [] },
			{ title: 'Same', items: [] }
		],
		message: 'Duplicate search group ID: Same'
	},
	{
		groups: [
			{
				title: 'Pages',
				items: [
					{ href: '/same', title: 'First', description: '' },
					{ href: '/same', title: 'Second', description: '' }
				]
			}
		],
		message: 'Duplicate search item href: /same'
	}
])('rejects ambiguous search input', ({ groups, message }) => {
	expect(() =>
		$effect.root(() => {
			new Search({ getOpen: () => false, setOpen: () => {}, getGroups: () => groups });
		})
	).toThrow(message);
});
