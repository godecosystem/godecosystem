<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check';
	import Loader2Icon from '@lucide/svelte/icons/loader-2';

	import { Button, type ButtonProps } from '../button';
	import { getFormRoot } from './form-context.svelte';

	type Props = Omit<ButtonProps, 'href' | 'type'> & {
		successDuration?: number;
	};

	let {
		ref = $bindable(null),
		disabled = false,
		successDuration = 3000,
		children,
		...restProps
	}: Props = $props();

	const root = getFormRoot();
	let showSuccess = $state(false);

	$effect(() => {
		if (root.isSubmitSuccessful) showSuccess = true;
	});

	$effect(() => {
		if (!showSuccess) return;
		const timeout = setTimeout(() => (showSuccess = false), successDuration);
		return () => clearTimeout(timeout);
	});
</script>

<Button
	{...restProps}
	bind:ref
	data-slot="form-submit-button"
	type="submit"
	disabled={disabled || root.isSubmitting || showSuccess}
	aria-busy={root.isSubmitting || undefined}
>
	{#if root.isSubmitting}
		<Loader2Icon
			class="animate-spin motion-reduce:animate-none"
			aria-hidden="true"
			data-slot="form-submit-spinner"
		/>
	{:else if showSuccess}
		<CheckIcon aria-hidden="true" data-slot="form-submit-success" />
	{/if}
	{@render children?.()}
</Button>
<span class="sr-only" role="status">{showSuccess ? 'Submitted successfully.' : ''}</span>
