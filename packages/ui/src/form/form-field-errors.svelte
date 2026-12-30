<script lang="ts">
	import { onDestroy, type Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { getFormField } from './form-context.svelte';

	let {
		class: className,
		showOne = false,
		item,
		...restProps
	}: Omit<HTMLAttributes<HTMLUListElement>, 'id' | 'children'> & {
		showOne?: boolean;
		item?: Snippet<[error: string]>;
	} = $props();

	const context = getFormField();
	const id = $props.id();
	context.errorIds.push(id);
	onDestroy(() => {
		context.errorIds = context.errorIds.filter((errorId) => errorId !== id);
	});
</script>

{#if context.errors.length > 0}
	<ul
		{...restProps}
		{id}
		data-slot="form-field-errors"
		aria-live="polite"
		class={cn('text-destructive list-none text-sm', className)}
	>
		{#each showOne ? context.errors.slice(0, 1) : context.errors as error (error)}
			<li data-slot="form-field-error">
				{#if item}
					{@render item(error)}
				{:else}
					{error}
				{/if}
			</li>
		{/each}
	</ul>
{/if}
