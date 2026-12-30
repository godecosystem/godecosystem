<script lang="ts">
	import { cn } from '@repo/ui';
	import type { HTMLImgAttributes } from 'svelte/elements';
	let { alt = '', class: className, ...restProps }: HTMLImgAttributes = $props();
</script>

<img {...restProps} {alt} class={cn('my-4 h-auto max-w-full rounded-md', className)} />
