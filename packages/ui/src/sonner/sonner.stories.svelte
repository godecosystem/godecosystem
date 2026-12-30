<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { toast } from 'svelte-sonner';

	import Button from '../button';
	import { Toaster } from './';

	const positions = [
		{ label: 'Top Left', value: 'top-left' },
		{ label: 'Top Center', value: 'top-center' },
		{ label: 'Top Right', value: 'top-right' },
		{ label: 'Bottom Left', value: 'bottom-left' },
		{ label: 'Bottom Center', value: 'bottom-center' },
		{ label: 'Bottom Right', value: 'bottom-right' }
	] as const;

	const { Story } = defineMeta({
		title: 'UI/Sonner',
		component: Toaster,
		tags: ['autodocs']
	});
</script>

<Story name="Default">
	{#snippet template()}
		<Button onclick={() => toast('This is a notification')}>Show toast</Button>
	{/snippet}
</Story>

<Story name="Types">
	{#snippet template()}
		<div class="flex flex-wrap gap-3">
			<Button onclick={() => toast('This is a default notification')}>Default</Button>
			<Button onclick={() => toast.success('Changes saved successfully')}>Success</Button>
			<Button onclick={() => toast.info('A new update is available')}>Info</Button>
			<Button onclick={() => toast.warning('Your session is about to expire')}>Warning</Button
			>
			<Button onclick={() => toast.error('Unable to save changes')}>Error</Button>
			<Button onclick={() => toast.loading('Saving changes...', { duration: 3000 })}
				>Loading</Button
			>
		</div>
	{/snippet}
</Story>

<Story name="Locations">
	{#snippet template()}
		<div class="flex flex-wrap justify-center gap-2">
			{#each positions as position (position.value)}
				<Button
					variant="outline"
					onclick={() => toast('Event has been created', { position: position.value })}
				>
					{position.label}
				</Button>
			{/each}
		</div>
	{/snippet}
</Story>
