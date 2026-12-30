<script lang="ts">
	import * as AlertDialog from '@repo/ui/alert-dialog';

	let { closeOnAction = false }: { closeOnAction?: boolean } = $props();

	let open = $state(false);
	let confirmed = $state(false);
</script>

<AlertDialog.Root bind:open>
	<AlertDialog.Trigger>Open confirmation</AlertDialog.Trigger>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Delete item?</AlertDialog.Title>
			<AlertDialog.Description>This action cannot be undone.</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Body>Confirm deletion.</AlertDialog.Body>
		<AlertDialog.Footer>
			<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
			<AlertDialog.Action
				variant="destructive"
				size="sm"
				onclick={() => {
					confirmed = true;
					if (closeOnAction) open = false;
				}}
			>
				Delete
			</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>

<p>{confirmed ? 'Deleted' : 'Not deleted'}</p>
