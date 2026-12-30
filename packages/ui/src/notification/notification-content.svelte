<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { Content } from '../popover';

	let { ref = $bindable(null), ...restProps }: ComponentProps<typeof Content> = $props();
</script>

<Content bind:ref {...restProps} data-slot="notification-content" />
