<script lang="ts">
	import { Icon, type LucideProps } from '@lucide/svelte';

	import { chatgptIcon } from './brand-icon-data.js';

	let props: LucideProps = $props();
</script>

<Icon {...props} icon={chatgptIcon} class={['shrink-0', props.class]} />
