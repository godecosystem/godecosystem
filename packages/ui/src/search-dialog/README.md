# Search Dialog

A searchable command dialog with keyboard navigation, text highlighting, grouped results, and FlexSearch integration.

## Usage

Wrap the trigger and content in `SearchDialogProvider` and supply groups of items. The provider handles open state and the Cmd/Ctrl+K shortcut by default. Set `keyboardShortcuts={false}` when an app-level shortcut manager owns the binding. `SearchDialogTriggerDesktop` accepts `shortcutLabel` to show the current app-managed binding, or `null` to hide the hint.

```svelte
<script lang="ts">
	import {
		SearchDialogContent,
		SearchDialogProvider,
		SearchDialogTriggerDesktop
	} from '@repo/ui/search-dialog';

	const groups = [
		{
			title: 'Pages',
			items: [
				{ href: '/settings', title: 'Settings', description: 'Manage your preferences.' }
			]
		}
	];
</script>

<SearchDialogProvider {groups}>
	<SearchDialogTriggerDesktop />
	<SearchDialogContent />
</SearchDialogProvider>
```

Use the mobile trigger where appropriate. The content renders default and matching results automatically; its `defaultResults`, `results`, and `empty` snippets customize those states. The optional `status` snippet appears above results, for example while loading search data. The app should provide `TooltipProvider` from `@repo/ui/tooltip` for tooltip-based search controls. Pass `stripContent` to `SearchDialogProvider` to customize description truncation for both default and matching results.

Descendants can call `getSearch()` during initialization to access the active search instance. If you write a custom provider, use `const search = setSearch({ getOpen, setOpen, getGroups })` to register the context and keep the same instance for local use.

`SearchDialogLink` accepts a `class` prop merged with its default styles using `cn`, allowing custom result snippets to style links directly.

Groups can contain `subGroups`, an `associatedItem` link, and `keywords` inherited by descendants. Give sibling groups distinct `id` values when their titles may match; otherwise the title serves as the ID. Item hrefs must be unique across the index. Results appear in an initially expanded tree; groups can be collapsed, and searching opens matching branches without changing the browsing expansion state.

Default result links use tree row styling, highlight matching titles and descriptions, and clamp descriptions to two lines.

Items may provide plain-text `content` for full-text search. Browsing shows the description; a content match shows a snippet around the match when the description does not match.

`SearchDialogContent` accepts an `item` snippet for custom result links and a `groupAction` snippet for an associated item's header action. Spread the provided `props` onto the link or control so tree focus and keyboard navigation work. Without `groupAction`, the associated item appears as a result inside its group.

```svelte
<SearchDialogProvider
	groups={[
		{
			id: 'documents',
			title: 'Documents',
			items: [],
			subGroups: [
				{
					id: 'guides',
					title: 'Guides',
					associatedItem: {
						href: '/guides',
						title: 'Guides',
						description: 'Browse guides'
					},
					items: [
						{
							href: '/guides/getting-started',
							title: 'Getting started',
							description: 'Read the introductory guide'
						}
					]
				}
			]
		}
	]}
>
	<SearchDialogContent />
</SearchDialogProvider>
```

## Files

- `search-dialog-provider.svelte`: Provider wrapping the dialog root and initializing search context.
- `search-dialog-trigger-desktop.svelte`: Desktop trigger with a keyboard shortcut hint.
- `search-dialog-trigger-mobile.svelte`: Mobile icon trigger with a tooltip.
- `search-dialog-content.svelte`: Search field, result rendering, and keyboard navigation.
- `search-dialog-section.svelte`: Result section with an optional icon and sticky heading.
- `search-dialog-link.svelte`: Result link with optional icon, description, and highlighting.
- `search-dialog-context.svelte.ts`: Search context and FlexSearch index implementation.
- `search-dialog.stories.svelte`: Storybook examples for default results and custom description truncation.
- `index.ts`: Public barrel for dialog components, context helpers, and types.
