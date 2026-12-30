---
title: 'Search Dialog'
description: 'A searchable command dialog with keyboard navigation, text highlighting, grouped results, and FlexSearch integration.'
---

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

## Props

### SearchDialogProvider

| Property            | Type                                 | Description                                     | Default |
| ------------------- | ------------------------------------ | ----------------------------------------------- | ------- |
| `groups`            | `GroupInputData<Href>[]`             | Searchable groups of items.                     | —       |
| `keyboardShortcuts` | `boolean`                            | Set to `false` to disable the default shortcut. | —       |
| `stripContent`      | `Omit<StripContentOptions, 'match'>` | Customizes result description truncation.       | —       |

### SearchDialogTriggerDesktop

| Property        | Type             | Description                            | Default |
| --------------- | ---------------- | -------------------------------------- | ------- |
| `shortcutLabel` | `string \| null` | Shortcut hint; pass `null` to hide it. | —       |

### SearchDialogContent

| Property         | Type                                                                                            | Description                                       | Default |
| ---------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------- | ------- |
| `defaultResults` | `ComponentProps<typeof import('@repo/ui/search-dialog').SearchDialogContent>['defaultResults']` | Snippets for the corresponding result states.     | —       |
| `results`        | `ComponentProps<typeof import('@repo/ui/search-dialog').SearchDialogContent>['results']`        | Snippets for the corresponding result states.     | —       |
| `empty`          | `Snippet`                                                                                       | Snippets for the corresponding result states.     | —       |
| `status`         | `Snippet`                                                                                       | Status displayed above the results.               | —       |
| `item`           | `ComponentProps<typeof import('@repo/ui/search-dialog').SearchDialogContent>['item']`           | Customizes result links in the default hierarchy. | —       |
| `groupAction`    | `ComponentProps<typeof import('@repo/ui/search-dialog').SearchDialogContent>['groupAction']`    | Customizes associated group header actions.       | —       |

Use the mobile trigger where appropriate. The content renders default and matching results automatically. The app should provide `TooltipProvider` from `@repo/ui/tooltip` for tooltip-based search controls.

Descendants can call `getSearch()` during initialization to access the active search instance. If you write a custom provider, use `const search = setSearch({ getOpen, setOpen, getGroups })` to register the context and keep the same instance for local use.

`SearchDialogLink` accepts a `class` prop merged with its default styles using `cn`, allowing custom result snippets to style links directly.

Groups can contain `subGroups`, an `associatedItem` link, and `keywords` inherited by descendants. Give sibling groups distinct `id` values when their titles may match; otherwise the title serves as the ID. Item hrefs must be unique across the index. Results appear in an initially expanded tree; groups can be collapsed, and searching opens matching branches without changing the browsing expansion state.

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
