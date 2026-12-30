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
