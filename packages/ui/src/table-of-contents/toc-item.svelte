<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';

	type Props = HTMLAttributes<HTMLLIElement>;
	let { class: className, children, ...restProps }: Props = $props();
</script>

<li data-slot="toc-item" class={className} {...restProps}>
	{@render children?.()}
</li>
