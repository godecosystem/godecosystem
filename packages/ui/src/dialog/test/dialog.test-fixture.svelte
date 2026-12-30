<script lang="ts">
	import {
		Dialog,
		DialogContent,
		type DialogContentSize,
		DialogTitle,
		DialogTrigger
	} from '@repo/ui/dialog';

	type Props = {
		size?: DialogContentSize;
		class?: string;
	};

	let { size, class: className }: Props = $props();
</script>

<Dialog>
	<DialogTrigger>Open details</DialogTrigger>
	<DialogContent {size} class={className}>
		<DialogTitle>Details</DialogTitle>
		<p>Dialog content</p>
	</DialogContent>
</Dialog>
