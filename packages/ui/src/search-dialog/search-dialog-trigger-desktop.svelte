<script lang="ts">
	import SearchIcon from '@lucide/svelte/icons/search';
	import { getPlatformShortcutLabel } from '@repo/utils/text';

	import { cn } from '..';
	import { Button, type ButtonProps } from '../button';
	import { getSearch, SEARCH_KEYBOARD_SHORTCUT } from './search-dialog-context.svelte';

	type Props = ButtonProps & {
		shortcutLabel?: string | null;
	};

	let { ref = $bindable(null), class: className, shortcutLabel, ...restProps }: Props = $props();

	const searchContext = getSearch();
</script>

<Button
	bind:ref
	variant="flat"
	size="sm"
	class={cn(
		'group bg-background hover:border-primary hover:bg-muted w-full overflow-hidden rounded-full border px-3 py-2 shadow-md',
		className
	)}
	onclick={searchContext.toggle}
	{...restProps}
>
	<SearchIcon
		class="text-muted-foreground group-hover:text-foreground group-focus-visible:text-foreground size-4 shrink-0 transition-[color]"
	/>
	<span
		class="text-muted-foreground group-hover:text-foreground group-focus-visible:text-foreground transition-[color]"
	>
		Search...
	</span>
	{#if shortcutLabel === undefined}
		<div class="text-muted-foreground ml-auto flex items-center gap-0.5">
			<kbd class="bg-card">{getPlatformShortcutLabel()}</kbd>
			<kbd class="bg-card">{SEARCH_KEYBOARD_SHORTCUT}</kbd>
		</div>
	{:else if shortcutLabel}
		<div class="text-muted-foreground ml-auto flex items-center gap-0.5">
			<kbd class="bg-card">{shortcutLabel}</kbd>
		</div>
	{/if}
</Button>
