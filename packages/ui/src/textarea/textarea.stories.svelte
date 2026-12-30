<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { Textarea } from './';

	const { Story } = defineMeta({
		title: 'UI/Textarea',
		component: Textarea,
		tags: ['autodocs'],
		args: {
			placeholder: 'Type your message...',
			disabled: false,
			'aria-label': 'Message',
			'aria-invalid': false
		},
		argTypes: {
			variant: { control: 'select', options: ['default', 'large'] },
			rows: { control: { type: 'number', min: 1 } },
			'aria-invalid': { control: 'boolean' }
		}
	});
</script>

<Story name="Default" />
<Story name="Large" args={{ variant: 'large' }} />
<Story name="Disabled" args={{ disabled: true }} />
<Story name="Invalid" args={{ 'aria-invalid': true }} />
