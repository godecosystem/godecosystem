<script lang="ts">
	import { cn } from '@repo/ui';
	import type { HTMLAttributes } from 'svelte/elements';
	let { class: className, ...restProps }: HTMLAttributes<HTMLHRElement> = $props();
</script>

<hr {...restProps} class={cn('border-border my-8', className)} />
