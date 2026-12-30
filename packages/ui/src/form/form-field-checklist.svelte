<script module lang="ts">
	export type FieldChecklistItem = {
		label: string;
		check: (value: string) => boolean;
	};

	export type FieldChecklistVisibility = 'always' | 'onError' | 'onFocus';
</script>

<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check';
	import XIcon from '@lucide/svelte/icons/x';
	import { onDestroy, type Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import { getFormField } from './form-context.svelte';

	type Props = Omit<HTMLAttributes<HTMLUListElement>, 'id' | 'children'> & {
		items: readonly FieldChecklistItem[];
		visibility?: FieldChecklistVisibility;
		item?: Snippet<[item: FieldChecklistItem, isError: boolean]>;
	};

	let { items, visibility = 'always', item, class: className, ...restProps }: Props = $props();

	const context = getFormField();
	const id = $props.id();
	const visible = $derived(
		visibility === 'always' ||
			(visibility === 'onError' && context.errors.length > 0) ||
			(visibility === 'onFocus' && context.focused)
	);
	context.checklists.push({ id, isVisible: () => visible });
	onDestroy(() => {
		context.checklists = context.checklists.filter((checklist) => checklist.id !== id);
	});
</script>

{#if visible}
	<ul
		{...restProps}
		{id}
		data-slot="form-field-checklist"
		class={cn('grid gap-1 text-sm', className)}
	>
		{#each items as requirement, index (index)}
			{@const isError = !requirement.check(context.field.state.value)}
			<li
				data-slot="form-field-checklist-item"
				data-state={isError ? 'failed' : 'passed'}
				class="flex items-start gap-2"
			>
				<span class="sr-only">{isError ? 'Not met: ' : 'Met: '}</span>
				{#if item}
					{@render item(requirement, isError)}
				{:else}
					{#if isError}
						<XIcon
							data-slot="form-field-checklist-icon"
							class="text-destructive mt-0.5 size-4 shrink-0"
							aria-hidden="true"
						/>
					{:else}
						<CheckIcon
							data-slot="form-field-checklist-icon"
							class="text-success mt-0.5 size-4 shrink-0"
							aria-hidden="true"
						/>
					{/if}
					<span>{requirement.label}</span>
				{/if}
			</li>
		{/each}
	</ul>
{/if}
