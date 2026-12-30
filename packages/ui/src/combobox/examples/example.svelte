<script lang="ts">
	import { Button } from '@repo/ui/button';
	import * as Combobox from '@repo/ui/combobox';

	let fruit = $state('');
	const fruits = ['Apple', 'Orange', 'Pear', 'Strawberry'];
</script>

<Combobox.Root type="single" bind:value={fruit}>
	<Combobox.Trigger>
		{#snippet child({ props })}
			<Button {...props}>{fruit || 'Choose a fruit'}</Button>
		{/snippet}
	</Combobox.Trigger>
	<Combobox.Content
		role="dialog"
		aria-label="Fruit choices"
		commandProps={{ label: 'Search fruit' }}
	>
		<Combobox.Input placeholder="Search..." />
		<Combobox.List aria-label="Fruit options">
			<Combobox.Empty>No fruit found.</Combobox.Empty>
			<Combobox.Group heading="Fruit">
				{#each fruits as option (option)}
					<Combobox.CheckboxItem value={option}>{option}</Combobox.CheckboxItem>
				{/each}
			</Combobox.Group>
		</Combobox.List>
	</Combobox.Content>
</Combobox.Root>
