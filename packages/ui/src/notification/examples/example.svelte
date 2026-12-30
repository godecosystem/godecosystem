<script lang="ts">
	import { Button } from '@repo/ui/button';
	import * as Notification from '@repo/ui/notification';
</script>

<Notification.Provider>
	<Notification.Root>
		<Notification.Trigger>
			{#snippet child({ props })}
				<Button {...props}>Notifications</Button>
			{/snippet}
		</Notification.Trigger>
		<Notification.Content role="dialog" aria-label="Notifications">
			<Notification.List />
			<Notification.Empty />
			<Notification.ClearAll>Clear all</Notification.ClearAll>
			<Notification.Close>
				{#snippet child({ props })}
					<Button {...props}>Close</Button>
				{/snippet}
			</Notification.Close>
		</Notification.Content>
	</Notification.Root>
</Notification.Provider>
