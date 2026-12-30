<script lang="ts">
	import { getLucideContext, Icon, type LucideProps } from '@lucide/svelte';

	import { githubIcon } from './brand-icon-data.js';

	let props: LucideProps = $props();

	const globalProps = getLucideContext();
</script>

<Icon
	{...props}
	icon={githubIcon}
	class={['shrink-0', props.class]}
	fill={props.fill ?? props.color ?? globalProps?.color ?? 'currentColor'}
	stroke={props.stroke ?? 'none'}
/>
