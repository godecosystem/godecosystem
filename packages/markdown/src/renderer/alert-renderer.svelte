<script lang="ts">
	import CircleAlert from '@lucide/svelte/icons/circle-alert';
	import Info from '@lucide/svelte/icons/info';
	import Lightbulb from '@lucide/svelte/icons/lightbulb';
	import OctagonAlert from '@lucide/svelte/icons/octagon-alert';
	import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
	import { cn } from '@repo/ui';
	import * as Alert from '@repo/ui/alert';
	import type { Component } from 'svelte';

	import { type AlertType, isAlertType } from '../alerts.js';
	import { elementAttributes } from '../safety.js';
	import type { MarkdownComponentProps } from './types.js';

	let { node, children }: MarkdownComponentProps = $props();

	const variants: Record<AlertType, { label: string; icon: Component; variant: Alert.Variant }> =
		{
			alert: { label: 'Alert', icon: CircleAlert, variant: 'default' },
			note: { label: 'Note', icon: Info, variant: 'info' },
			tip: { label: 'Tip', icon: Lightbulb, variant: 'success' },
			important: { label: 'Important', icon: CircleAlert, variant: 'important' },
			warning: { label: 'Warning', icon: TriangleAlert, variant: 'warning' },
			caution: { label: 'Caution', icon: OctagonAlert, variant: 'destructive' }
		};
	const type = $derived(node.properties.dataAlertType);
	const alert = $derived.by(() => {
		if (!isAlertType(type)) throw new TypeError('Invalid Markdown alert type');
		return variants[type];
	});
	const Icon = $derived(alert.icon);
	const title = $derived(
		typeof node.properties.dataAlertTitle === 'string'
			? node.properties.dataAlertTitle
			: alert.label
	);
	const attributes = $derived(elementAttributes(node));
</script>

<Alert.Root
	{...attributes}
	class={cn(attributes.class)}
	variant={alert.variant}
	role="region"
	aria-label={title}
>
	<Alert.Header>
		<Icon aria-hidden="true" />
		<Alert.Title>{title}</Alert.Title>
	</Alert.Header>
	{@render children?.()}
</Alert.Root>
