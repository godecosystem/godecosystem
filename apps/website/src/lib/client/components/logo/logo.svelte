<script lang="ts">
	import { cn } from '@repo/ui';

	import LogoIcon from '../icons/logo-icon.svelte';

	type Props = {
		class?: string;
	};

	let { class: className }: Props = $props();
</script>

<span
	class={cn(
		'bg-primary text-primary-foreground grid size-[1em] shrink-0 place-items-center p-0.5',
		className
	)}
>
	<LogoIcon class="size-full" />
</span>
