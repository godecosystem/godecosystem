<script lang="ts">
	import { getLucideContext, Icon, type LucideIconData, type LucideProps } from '@lucide/svelte';

	let props: LucideProps = $props();

	const globalProps = getLucideContext();

	const icon: LucideIconData = {
		name: 'godeco',
		size: 24,
		node: [
			[
				'path',
				{
					d: 'M6.5 5H19M5 6.5V15a4 4 0 0 0 4 4h8.5M19 17.5V12h-3',
					fill: 'none',
					'stroke-linecap': 'square'
				}
			],
			[
				'rect',
				{
					x: '9.75',
					y: '9.75',
					width: '4.5',
					height: '4.5',
					rx: '1',
					fill: 'none',
					'stroke-width': '1.5'
				}
			],
			['rect', { x: '3', y: '3', width: '4', height: '4', rx: '0.5', stroke: 'none' }],
			['rect', { x: '17', y: '17', width: '4', height: '4', rx: '0.5', stroke: 'none' }]
		]
	};
</script>

<Icon
	{...props}
	{icon}
	class={['shrink-0', props.class]}
	fill={props.fill ?? props.stroke ?? props.color ?? globalProps?.color ?? 'currentColor'}
/>
