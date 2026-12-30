<script lang="ts">
	import * as Combobox from '@repo/ui/combobox';

	let { allowDeselect = false }: { allowDeselect?: boolean } = $props();

	let single = $state('');
	let multiple = $state<string[]>(['apple']);
	let open = $state(false);
	let valueChanges = $state(0);
	let closeChanges = $state(0);
</script>

<Combobox.Root
	type="single"
	bind:value={single}
	bind:open
	{allowDeselect}
	onValueChange={() => (valueChanges += 1)}
	onOpenChange={(next) => {
		if (!next) closeChanges += 1;
	}}
>
	<Combobox.Trigger>Single fruit</Combobox.Trigger>
	<Combobox.Content
		role="dialog"
		aria-label="Single fruit choices"
		commandProps={{ label: 'Search fruit' }}
	>
		<Combobox.Input data-slot="custom-fruit-search" />
		<Combobox.List aria-label="Fruit options">
			<Combobox.Empty>No fruit found</Combobox.Empty>
			<Combobox.Group heading="Fruit">
				<Combobox.CheckboxItem value="apple">Apple</Combobox.CheckboxItem>
				<Combobox.CheckboxItem value="pear" data-slot="custom-fruit-item"
					>Pear</Combobox.CheckboxItem
				>
				<Combobox.CheckboxItem value="orange" disabled>Orange</Combobox.CheckboxItem>
			</Combobox.Group>
		</Combobox.List>
	</Combobox.Content>
</Combobox.Root>
<output data-testid="single">{single}</output>
<output data-testid="open">{String(open)}</output>
<output data-testid="changes">{valueChanges}</output>
<output data-testid="closes">{closeChanges}</output>
<button onclick={() => (single = 'pear')}>Set single externally</button>

<Combobox.Root type="multiple" bind:value={multiple}>
	<Combobox.Trigger>Multiple fruits</Combobox.Trigger>
	<Combobox.Content
		role="dialog"
		aria-label="Multiple fruit choices"
		commandProps={{ label: 'Search fruits' }}
	>
		<Combobox.Input />
		<Combobox.List aria-label="Fruit options">
			<Combobox.Empty>No fruits found</Combobox.Empty>
			<Combobox.Group heading="Fruit">
				<Combobox.CheckboxItem value="apple" closeOnSelect={false}
					>Apple</Combobox.CheckboxItem
				>
				<Combobox.CheckboxItem value="pear" checkboxSide="end" closeOnSelect={false}
					>Pear</Combobox.CheckboxItem
				>
				<Combobox.CheckboxItem value="orange">Orange</Combobox.CheckboxItem>
			</Combobox.Group>
		</Combobox.List>
	</Combobox.Content>
</Combobox.Root>
<output data-testid="multiple">{multiple.join(',')}</output>
<button onclick={() => (multiple = ['pear'])}>Set multiple externally</button>
