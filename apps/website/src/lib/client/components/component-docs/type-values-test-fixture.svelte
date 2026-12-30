<script lang="ts">
	import * as Tooltip from '@repo/ui/tooltip';

	import TypeValues from './type-values.svelte';
</script>

<Tooltip.Provider delayDuration={0}>
	<TypeValues typeName="BadgeVariant" values={['default', 'success']} />
</Tooltip.Provider>
