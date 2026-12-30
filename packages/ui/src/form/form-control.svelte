<script lang="ts">
	import { onDestroy, type Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';

	import { getFormField, getFormRoot } from './form-context.svelte';

	type ControlProps = Pick<
		HTMLInputAttributes,
		'id' | 'name' | 'aria-invalid' | 'aria-describedby'
	> & { onfocus: () => void; onblur: () => void; 'data-slot': string };
	type ValueBinding = { value: string };
	type Props = { children: Snippet<[{ props: ControlProps; binding: ValueBinding }]> };

	let { children }: Props = $props();

	const context = getFormField();
	const root = getFormRoot();
	onDestroy(() => {
		context.focused = false;
	});
	const binding: ValueBinding = {
		get value() {
			return context.field.state.value;
		},
		set value(value) {
			root.changeField(context.field, value);
		}
	};
	const controlProps = $derived({
		id: context.id,
		name: context.field.name,
		'data-slot': 'form-control',
		onfocus: () => (context.focused = true),
		onblur: () => {
			context.focused = false;
			root.blurField(context.field);
		},
		'aria-invalid': context.errors.length ? ('true' as const) : undefined,
		'aria-describedby':
			[
				...context.descriptionIds,
				...context.checklists
					.filter((checklist) => checklist.isVisible())
					.map(({ id }) => id),
				...(context.errors.length ? context.errorIds : [])
			].join(' ') || undefined
	} satisfies ControlProps);
</script>

{@render children({ props: controlProps, binding })}
