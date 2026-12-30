<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { cn } from '..';
	import { Label } from '../label';
	import { getFormField } from './form-context.svelte';

	let { class: className, ...restProps }: Omit<ComponentProps<typeof Label>, 'for'> = $props();
	const context = getFormField();
</script>

<Label class={cn('pl-px', className)} {...restProps} data-slot="form-label" for={context.id} />
