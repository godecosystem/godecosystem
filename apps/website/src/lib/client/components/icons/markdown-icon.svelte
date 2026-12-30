<script lang="ts">
	import { Icon, type LucideProps } from '@lucide/svelte';

	import { markdownIcon } from './brand-icon-data.js';

	let props: LucideProps = $props();
</script>

<Icon {...props} icon={markdownIcon} class={['shrink-0', props.class]} />
