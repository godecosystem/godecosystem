<script lang="ts">
	import BoldIcon from '@lucide/svelte/icons/bold';
	import ItalicIcon from '@lucide/svelte/icons/italic';
	import UnderlineIcon from '@lucide/svelte/icons/underline';
	import * as ToggleGroup from '@repo/ui/toggle-group';
</script>

<ToggleGroup.Root type="multiple">
	<ToggleGroup.Item value="bold">
		<BoldIcon />
	</ToggleGroup.Item>
	<ToggleGroup.Item value="italic">
		<ItalicIcon />
	</ToggleGroup.Item>
	<ToggleGroup.Item value="underline">
		<UnderlineIcon />
	</ToggleGroup.Item>
</ToggleGroup.Root>
