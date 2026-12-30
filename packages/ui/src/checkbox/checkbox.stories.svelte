<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { Checkbox } from './';

	const { Story } = defineMeta({
		title: 'UI/Checkbox',
		component: Checkbox,
		tags: ['autodocs'],
		argTypes: {
			checked: { control: 'boolean' },
			indeterminate: { control: 'boolean' }
		}
	});
</script>

<Story name="default" args={{ checked: false, indeterminate: false }}>Checkbox</Story>
<Story name="checked" args={{ checked: true, indeterminate: false }}>Checkbox</Story>
<Story name="indeterminate" args={{ checked: false, indeterminate: true }}>Checkbox</Story>
<Story name="checked & indeterminate" args={{ checked: true, indeterminate: true }}>Checkbox</Story>
