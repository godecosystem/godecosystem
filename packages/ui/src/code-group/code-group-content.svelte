<script lang="ts">
	import { Tabs as TabsPrimitive } from 'bits-ui';

	import TabsContent from '../tabs/tabs-content.svelte';

	let { ref = $bindable(null), ...restProps }: TabsPrimitive.ContentProps = $props();
</script>

<TabsContent bind:ref data-slot="code-group-content" {...restProps} />
