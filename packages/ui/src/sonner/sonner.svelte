<script lang="ts">
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
	import CircleXIcon from '@lucide/svelte/icons/circle-x';
	import InfoIcon from '@lucide/svelte/icons/info';
	import Loader2Icon from '@lucide/svelte/icons/loader-2';
	import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';
	import { Toaster as Sonner, type ToasterProps as SonnerProps } from 'svelte-sonner';

	import { cn } from '..';

	let { class: className, style: styleAttr, ...restProps }: SonnerProps = $props();
</script>

<Sonner
	class={cn('group [&_svg]:size-4 [&_svg]:shrink-0', className)}
	style={styleAttr ??
		'--normal-bg: var(--color-popover); --normal-text: var(--color-popover-foreground); --normal-border: var(--color-border);'}
	{...restProps}
>
	{#snippet loadingIcon()}
		<Loader2Icon class="animate-spin" />
	{/snippet}
	{#snippet successIcon()}
		<CircleCheckIcon class="text-success" />
	{/snippet}
	{#snippet errorIcon()}
		<CircleXIcon class="text-destructive" />
	{/snippet}
	{#snippet infoIcon()}
		<InfoIcon class="text-info" />
	{/snippet}
	{#snippet warningIcon()}
		<TriangleAlertIcon class="text-warning" />
	{/snippet}
</Sonner>
