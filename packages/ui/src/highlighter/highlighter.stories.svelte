<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { Highlighter } from './';

	const { Story } = defineMeta({
		title: 'UI/Highlighter',
		component: Highlighter,
		tags: ['autodocs'],
		argTypes: {
			text: { control: 'text' },
			query: { control: 'text' }
		},
		args: { text: 'Svelte components make building with Svelte productive.', query: 'Svelte' }
	});
</script>

<Story name="Matching Text" />
<Story name="Case Insensitive" args={{ query: 'sVeLtE' }} />
<Story name="No Match" args={{ query: 'React' }} />
<Story name="Empty Query" args={{ query: '' }} />
<Story
	name="Literal Special Characters"
	args={{ text: 'The price is $10.00 (tax included).', query: '$10.00' }}
/>
