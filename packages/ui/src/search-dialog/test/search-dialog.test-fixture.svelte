<script lang="ts">
	import {
		type Search,
		SearchDialogContent,
		SearchDialogProvider,
		SearchDialogTriggerDesktop
	} from '@repo/ui/search-dialog';
	import { TooltipProvider } from '@repo/ui/tooltip';

	type Props = {
		onInit?: (search: Search) => void;
		keyboardShortcuts?: boolean;
		headerActions?: boolean;
	};

	let { onInit, keyboardShortcuts = true, headerActions = false }: Props = $props();

	const groups = [
		{
			title: 'Pages',
			items: [
				{ href: '/settings', title: 'Settings', description: 'Manage your preferences.' },
				{
					href: '/profile',
					title: 'Profile',
					description: 'Update your profile.',
					icon: 'P'
				}
			]
		},
		{
			id: 'documents',
			title: 'Documents',
			items: [
				{
					href: '/documents/overview',
					title: 'Overview',
					description: 'Browse documents.'
				},
				{
					href: '/documents/reference',
					title: 'Reference',
					description: 'Document reference.'
				}
			],
			subGroups: [
				{
					id: 'resumes',
					title: 'Resumes',
					associatedItem: {
						href: '/resumes',
						title: 'Resumes',
						description: 'Manage resumes.'
					},
					items: [
						{
							href: '/resumes/templates',
							title: 'Templates',
							description: 'Resume layouts.'
						}
					]
				},
				{
					id: 'cv',
					title: 'CVs',
					associatedItem: { href: '/cv', title: 'CVs', description: 'Manage CVs.' },
					items: [
						{
							href: '/cv/templates',
							title: 'Templates',
							description: 'Academic layouts.'
						}
					]
				}
			]
		}
	];
</script>

<TooltipProvider>
	<SearchDialogProvider {groups} {onInit} {keyboardShortcuts}>
		<SearchDialogTriggerDesktop />
		{#if headerActions}
			<SearchDialogContent>
				{#snippet groupAction({ item, title, props })}
					<a
						{...props}
						href={item.href}
						aria-label={`View all ${title}`}
						data-search-dialog-link
					>
						View All
					</a>
				{/snippet}
			</SearchDialogContent>
		{:else}
			<SearchDialogContent />
		{/if}
	</SearchDialogProvider>
</TooltipProvider>
