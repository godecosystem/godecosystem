<script lang="ts">
	import { Icon, type LucideProps } from '@lucide/svelte';

	import { claudeIcon } from './brand-icon-data.js';

	let props: LucideProps = $props();
</script>

<Icon {...props} icon={claudeIcon} class={['shrink-0', props.class]} />
