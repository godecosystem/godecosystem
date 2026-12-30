<script lang="ts">
	import { Item, ItemSource, type Notification, Provider } from '../index';

	let custom = $state<Notification>({ id: 'two', status: 'info', message: 'Information' });
</script>

<Provider
	><ul>
		<Item
			notification={{ id: 'one', status: 'warning', message: 'A warning' }}
			class="custom-item"
			data-testid="default-item"
		/>
		<Item notification={custom}>
			{#snippet children({ status, message })}
				<strong>{status}: {message}</strong>
				<ItemSource />
			{/snippet}
		</Item>
	</ul></Provider
>
<button
	type="button"
	onclick={() =>
		(custom = { ...custom, status: 'error', message: 'Updated', source: 'Settings' })}
>
	Update
</button>
<button type="button" onclick={() => (custom = { ...custom, source: undefined })}
	>Clear source</button
>
