<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { Switch } from './';

	const { Story } = defineMeta({
		title: 'UI/Switch',
		component: Switch,
		tags: ['autodocs'],
		argTypes: {
			checked: { control: 'boolean' }
		}
	});
</script>

<Story name="default" args={{ checked: false, 'aria-label': 'Enable notifications' }} />
<Story name="checked" args={{ checked: true, 'aria-label': 'Enable notifications' }} />
<Story name="disabled" args={{ disabled: true, 'aria-label': 'Enable notifications' }} />
