<script lang="ts">
	import SaveIcon from '@lucide/svelte/icons/save';
	import { Button, type ButtonProps } from '@repo/ui/button';

	let { variant = 'default', size = 'default' }: ButtonProps = $props();
</script>

<Button {variant} {size} onclick={() => console.log('Saved')}>
	{#if size?.startsWith('icon')}
		<SaveIcon />
		<span class="sr-only">Save</span>
	{:else}
		Save
	{/if}
</Button>
