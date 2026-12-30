<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { Input, InputNumber, InputPassword, InputSearch } from './';

	const { Story } = defineMeta({
		title: 'UI/Input',
		component: Input,
		tags: ['autodocs']
	});
</script>

<Story name="default" args={{ placeholder: 'Enter text...' }} />

<Story name="small" args={{ placeholder: 'Small input...', size: 'sm' }} />

<Story name="large" args={{ placeholder: 'Large input...', size: 'lg' }} />

<Story name="disabled" args={{ placeholder: 'Disabled input...', disabled: true }} />

<Story name="invalid" args={{ placeholder: 'Invalid input...', 'aria-invalid': 'true' }} />

<Story name="file" args={{ type: 'file', 'aria-label': 'Choose a file' }} />

<Story name="number" asChild>
	<div class="grid max-w-sm gap-4">
		<InputNumber aria-label="Quantity" min={0} max={10} value={3} />
		<InputNumber aria-label="Small amount" size="sm" step={0.5} value={1}>
			{#snippet start()}${/snippet}
		</InputNumber>
		<InputNumber aria-label="Large amount" size="lg" aria-invalid="true" value={2} />
		<InputNumber aria-label="Disabled amount" disabled value={1} />
		<InputNumber aria-label="Readonly amount" readonly value={1} />
	</div>
</Story>

<Story name="password" asChild>
	<InputPassword placeholder="Enter password..." />
</Story>

<Story name="password without toggle" asChild>
	<InputPassword placeholder="Enter password..." canHide={false} />
</Story>

<Story name="password visible" asChild>
	<InputPassword placeholder="Enter password..." visible />
</Story>

<Story name="search" asChild>
	<InputSearch placeholder="Search..." />
</Story>

<Story name="small search" asChild>
	<InputSearch placeholder="Search..." size="sm" />
</Story>

<Story name="large search" asChild>
	<InputSearch placeholder="Search..." size="lg" />
</Story>
