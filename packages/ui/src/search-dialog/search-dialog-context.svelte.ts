import { stripContent, type StripContentOptions } from '@repo/utils/text';
import { Document } from 'flexsearch';
import { type Component, createContext } from 'svelte';
import { SvelteMap, SvelteSet } from 'svelte/reactivity';

export const SEARCH_KEYBOARD_SHORTCUT = 'k';

export type SearchOptions = {
	/** Shared description truncation options. Search matches are selected automatically. */
	stripContent?: Omit<StripContentOptions, 'match'>;
};

export type SearchProps<Href extends string = string> = SearchOptions & {
	getOpen: () => boolean;
	setOpen: (open: boolean) => void;
	getGroups?: () => GroupInputData<Href>[];
};

export type SearchQuery = string | string[];
export type SearchResult<Href extends string = string> = ReturnType<Search<Href>['getResults']>;

/**
 * Search props for flexsearch Document indexing.
 */
export type IndexData<Href extends string = string> = {
	href: Href;
	group: string;
	title: string;
	description: string;
	content?: string;
	keywords?: string[];
};

/**
 * Item data that can be added to search used in the `addItem` function
 */
export type ItemInputData<Href extends string = string> = {
	icon?: string | Component | null;
} & IndexData<Href>;

/**
 * Group data that can be added to search used in the `addGroup` function
 */
export type GroupInputData<Href extends string = string> = {
	id?: string;
	title: string;
	icon?: string | Component | null;
	items: Omit<ItemInputData<Href>, 'group'>[];
	associatedItem?: Omit<ItemInputData<Href>, 'group'>;
	subGroups?: GroupInputData<Href>[];
	keywords?: string[];
};

/**
 * Output data for a search result group.
 */
export type OutputData<Href extends string = string> = {
	title: string;
	icon?: string | Component | null;
	items: Omit<ItemInputData<Href>, 'group'>[];
	associatedItem?: Omit<ItemInputData<Href>, 'group'>;
	subGroups: SvelteMap<string, OutputData<Href>>;
};

type SearchIndex<Href extends string> = {
	document: Document<IndexData>;
	items: Map<Href, Omit<ItemInputData<Href>, 'group'>>;
	groups: GroupInputData<Href>[];
};

export class Search<Href extends string = string> {
	// dialog
	readonly #getOpen: SearchProps<Href>['getOpen'];
	readonly #setOpen: SearchProps<Href>['setOpen'];
	readonly #getGroups: SearchProps<Href>['getGroups'];
	readonly #stripContentOptions: SearchOptions['stripContent'];
	#groups: GroupInputData<Href>[] | undefined;
	#index = $state.raw<SearchIndex<Href>>(this.createSearchIndex());

	constructor(props: SearchProps<Href>) {
		this.#getOpen = props.getOpen;
		this.#setOpen = props.setOpen;
		this.#getGroups = props.getGroups;
		this.#stripContentOptions = props.stripContent;

		this.#syncGroups();

		$effect(() => {
			this.#syncGroups();
		});
	}

	private createSearchIndex(): SearchIndex<Href> {
		return {
			document: new Document<IndexData>({
				tokenize: 'full',
				document: {
					id: 'href',
					index: ['group', 'title', 'description', 'content', 'keywords']
				}
			}),
			// eslint-disable-next-line svelte/prefer-svelte-reactivity -- Private index snapshot, rebuilt wholesale.
			items: new Map(),
			groups: []
		};
	}

	#addGroups(
		index: SearchIndex<Href>,
		data: GroupInputData<Href>[],
		ancestors: string[] = [],
		inheritedKeywords: string[] = []
	) {
		const ids = new SvelteSet<string>();
		for (const group of data) {
			const id = group.id ?? group.title;
			if (ids.has(id)) throw new Error(`Duplicate search group ID: ${id}`);
			ids.add(id);
			const path = [...ancestors, group.title];
			const keywords = [...new SvelteSet([...inheritedKeywords, ...(group.keywords ?? [])])];
			const items = group.associatedItem
				? [group.associatedItem, ...group.items]
				: group.items;
			for (const item of items) {
				if (index.items.has(item.href)) {
					throw new Error(`Duplicate search item href: ${item.href}`);
				}
				index.items.set(item.href, item);
				index.document.add({
					href: item.href,
					title: item.title,
					description: item.description,
					content: item.content ?? '',
					group: path.join(' '),
					keywords: [...new SvelteSet([...(item.keywords ?? []), ...keywords])]
				});
			}
			this.#addGroups(index, group.subGroups ?? [], path, keywords);
		}
	}

	public getDefaultResults() {
		return this.#groupResults(new SvelteSet(this.#index.items.keys()), []);
	}

	private normalizeQueries(query: SearchQuery): string[] {
		if (Array.isArray(query)) {
			return [...new SvelteSet(query.filter(Boolean))];
		}

		const clean = query.trim();
		return clean ? [clean] : [];
	}

	private getSnippetMatch(text: string, queries: string[]): string {
		const lowerText = text.toLowerCase();
		return queries.find((query) => lowerText.includes(query.toLowerCase())) ?? queries[0] ?? '';
	}

	// option to search multiple queries and merge results, but limit the total number of results returned
	public getResults(q: SearchQuery, limit = 10) {
		const queries = this.normalizeQueries(q);
		const index = this.#index;

		if (!queries.length) return new SvelteMap<string, OutputData<Href>>();

		const uniqueHrefs = new SvelteSet<Href>();

		for (const query of queries) {
			// return most relevant results for each query term
			const indexResults = index.document.search(query, {
				limit,
				merge: true,
				enrich: false
			});

			for (const result of indexResults) {
				if (uniqueHrefs.size >= limit) break;
				const href = result.id as Href;
				uniqueHrefs.add(href);
			}

			if (uniqueHrefs.size >= limit) break;
		}

		return this.#groupResults(uniqueHrefs, queries);
	}

	#groupResults(hrefs: ReadonlySet<Href>, queries: string[]) {
		const matchedHrefs = [...hrefs];
		const rank = (href: Href) => {
			const index = matchedHrefs.indexOf(href);
			return index === -1 ? Infinity : index;
		};
		const groupRank = (group: OutputData<Href>): number =>
			Math.min(
				group.associatedItem ? rank(group.associatedItem.href) : Infinity,
				...group.items.map((item) => rank(item.href)),
				...[...group.subGroups.values()].map(groupRank)
			);
		const formatItem = (item: Omit<ItemInputData<Href>, 'group'>, keywords: string[]) => {
			const includesQuery = (text: string) =>
				queries.some((query) => text.toLowerCase().includes(query.toLowerCase()));
			const snippet =
				item.content && !includesQuery(item.description) && includesQuery(item.content)
					? item.content
					: item.description;
			return {
				...item,
				...(item.keywords || keywords.length
					? { keywords: [...new SvelteSet([...(item.keywords ?? []), ...keywords])] }
					: {}),
				description: stripContent(snippet, {
					...this.#stripContentOptions,
					...(queries.length ? { match: this.getSnippetMatch(snippet, queries) } : {})
				})
			};
		};
		const collect = (
			groups: GroupInputData<Href>[],
			inheritedKeywords: string[] = []
		): SvelteMap<string, OutputData<Href>> => {
			const result = new SvelteMap<string, OutputData<Href>>();
			for (const group of groups) {
				const keywords = [
					...new SvelteSet([...inheritedKeywords, ...(group.keywords ?? [])])
				];
				const subGroups = collect(group.subGroups ?? [], keywords);
				const matchedItems = group.items.filter((item) => hrefs.has(item.href));
				if (queries.length) matchedItems.sort((a, b) => rank(a.href) - rank(b.href));
				const items = matchedItems.map((item) => formatItem(item, keywords));
				const associatedItem =
					group.associatedItem &&
					(hrefs.has(group.associatedItem.href) || subGroups.size || items.length)
						? formatItem(group.associatedItem, keywords)
						: undefined;
				if (associatedItem || items.length || subGroups.size) {
					result.set(group.id ?? group.title, {
						title: group.title,
						icon: group.icon,
						items,
						associatedItem,
						subGroups
					});
				}
			}
			return queries.length
				? new SvelteMap([...result].sort((a, b) => groupRank(a[1]) - groupRank(b[1])))
				: result;
		};
		return collect(this.#index.groups);
	}

	#syncGroups(groups = this.#getGroups?.()) {
		if (!groups || groups === this.#groups) return;

		const nextIndex = this.createSearchIndex();
		this.#addGroups(nextIndex, groups);
		nextIndex.groups = groups;
		this.#groups = groups;
		this.#index = nextIndex;
	}

	get open(): boolean {
		return this.#getOpen();
	}

	set open(value: boolean) {
		this.#setOpen(value);
	}

	public toggle = () => (this.open = !this.open);

	public handleShortcutKeydown = (e: KeyboardEvent) => {
		if (!e.defaultPrevented && e.key === SEARCH_KEYBOARD_SHORTCUT && (e.metaKey || e.ctrlKey)) {
			e.preventDefault();
			this.toggle();
		}
	};
}

const [getSearch, set] = createContext<Search>();

export { getSearch };

export function setSearch<Href extends string = string>(props: SearchProps<Href>): Search<Href> {
	const search = new Search(props);
	set(search);
	return search;
}
