<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { getFormRoot, type StringField } from './form-context.svelte';
	import FieldContext from './form-field-context.svelte';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'children'> & {
		name: string;
		id?: string;
		children?: Snippet;
	};

	let { name, children, ...restProps }: Props = $props();

	const root = getFormRoot();
</script>

{#snippet withField(field: StringField)}
	<FieldContext {field} {...restProps}>
		{@render children?.()}
	</FieldContext>
{/snippet}

{@render root.field(name, withField)}
