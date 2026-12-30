<script lang="ts">
	import type { HTMLOlAttributes } from 'svelte/elements';

	import { cn } from '..';

	let { class: className, children, ...restProps }: HTMLOlAttributes = $props();
</script>

<ol
	data-slot="steps"
	role="list"
	class={cn('flex list-none flex-col gap-4', className)}
	{...restProps}
>
	{@render children?.()}
</ol>
