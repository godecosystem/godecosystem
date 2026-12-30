<script lang="ts">
	import { untrack } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import {
		FormFieldContext,
		getFormRoot,
		setFormField,
		type StringField
	} from './form-context.svelte';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'id'> & { id?: string; field: StringField };

	let { id, field, class: className, children, ...restProps }: Props = $props();

	const generatedId = $props.id();
	const root = getFormRoot();
	const context = new FormFieldContext(
		() => id ?? generatedId,
		() => field,
		root
	);
	setFormField(context);
	let shake = $state<'odd' | 'even'>();

	$effect(() => {
		const attempt = root.invalidSubmissions;
		if (attempt === 0) return;
		shake = untrack(() => (context.errors.length ? (attempt % 2 ? 'odd' : 'even') : undefined));
	});
</script>

<div
	{...restProps}
	data-slot="form-field"
	data-shake={shake}
	class={cn('grid content-start gap-2', className)}
>
	{@render children?.()}
</div>

<style>
	@media (prefers-reduced-motion: no-preference) {
		[data-shake='odd'] {
			animation: shake-odd 350ms ease-in-out;
		}

		[data-shake='even'] {
			animation: shake-even 350ms ease-in-out;
		}
	}

	@keyframes shake-odd {
		0%,
		100% {
			transform: translateX(0);
		}
		25%,
		75% {
			transform: translateX(-4px);
		}
		50% {
			transform: translateX(4px);
		}
	}

	@keyframes shake-even {
		0%,
		100% {
			transform: translateX(0);
		}
		25%,
		75% {
			transform: translateX(-4px);
		}
		50% {
			transform: translateX(4px);
		}
	}
</style>
