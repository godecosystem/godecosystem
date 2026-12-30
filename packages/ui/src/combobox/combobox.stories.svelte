<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import * as Combobox from './';
	import { Root as ComboboxRoot } from './';

	const { Story } = defineMeta({
		title: 'UI/Combobox',
		component: ComboboxRoot,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	import Button from '../button';

	let single = $state('');
	let multiple = $state<string[]>(['Apple']);
</script>

<Story name="Single selection" asChild>
	<Combobox.Root type="single" bind:value={single} allowDeselect>
		<Combobox.Trigger>
			{#snippet child({ props })}
				<Button {...props}>
					{single || 'Choose a fruit'}
				</Button>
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
					<Combobox.CheckboxItem value="Apple">Apple</Combobox.CheckboxItem>
					<Combobox.CheckboxItem value="Pear">Pear</Combobox.CheckboxItem>
					<Combobox.CheckboxItem value="Orange" disabled>Orange</Combobox.CheckboxItem>
				</Combobox.Group>
			</Combobox.List>
		</Combobox.Content>
	</Combobox.Root>
</Story>

<Story name="Multiple selection" asChild>
	<Combobox.Root type="multiple" bind:value={multiple}>
		<Combobox.Trigger
			>{multiple.length ? multiple.join(', ') : 'Choose fruits'}</Combobox.Trigger
		>
		<Combobox.Content
			role="dialog"
			aria-label="Fruit choices"
			commandProps={{ label: 'Search fruits' }}
		>
			<Combobox.Input placeholder="Search..." />
			<Combobox.List aria-label="Fruit options">
				<Combobox.Empty>No fruit found.</Combobox.Empty>
				<Combobox.Group heading="Fruit">
					<Combobox.CheckboxItem value="Apple" closeOnSelect={false}
						>Apple</Combobox.CheckboxItem
					>
					<Combobox.CheckboxItem value="Pear" checkboxSide="end" closeOnSelect={false}
						>Pear</Combobox.CheckboxItem
					>
					<Combobox.CheckboxItem value="Orange" closeOnSelect={false}
						>Orange</Combobox.CheckboxItem
					>
				</Combobox.Group>
			</Combobox.List>
		</Combobox.Content>
	</Combobox.Root>
</Story>

<Story name="Loading" asChild>
	<Combobox.Root type="single">
		<Combobox.Trigger>Choose fruit</Combobox.Trigger>
		<Combobox.Content
			role="dialog"
			aria-label="Fruit choices"
			commandProps={{ label: 'Search fruit' }}
		>
			<Combobox.Input placeholder="Search..." />
			<Combobox.List
				><Combobox.Loading progress={50}>Loading...</Combobox.Loading></Combobox.List
			>
		</Combobox.Content>
	</Combobox.Root>
</Story>
