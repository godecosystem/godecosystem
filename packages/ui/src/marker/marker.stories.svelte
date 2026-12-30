<script module lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import { defineMeta } from '@storybook/svelte-vite';

	import { Marker, MarkerContent } from './';

	const { Story } = defineMeta({
		title: 'UI/Marker',
		component: Marker,
		tags: ['autodocs']
	});
</script>

<Story name="Text" args={{ class: 'w-80 max-w-full' }}>
	<MarkerContent>Or continue with</MarkerContent>
</Story>

<Story name="Icon" args={{ class: 'w-80 max-w-full' }}>
	<MarkerContent><Check class="size-4" aria-label="Completed" /></MarkerContent>
</Story>

<Story name="Muted Label" args={{ class: 'w-80 max-w-full' }}>
	<MarkerContent class="text-muted-foreground">Earlier activity</MarkerContent>
</Story>
