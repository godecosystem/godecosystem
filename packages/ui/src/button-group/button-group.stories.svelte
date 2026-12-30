<script module lang="ts">
	import Minus from '@lucide/svelte/icons/minus';
	import Plus from '@lucide/svelte/icons/plus';
	import { defineMeta } from '@storybook/svelte-vite';

	import { ButtonGroup, ButtonGroupItem } from './';

	const { Story } = defineMeta({
		title: 'UI/Button Group',
		component: ButtonGroup,
		tags: ['autodocs'],
		argTypes: {
			orientation: { control: 'select', options: ['horizontal', 'vertical'] },
			variant: {
				control: 'select',
				options: ['outline', 'outline-background', 'default', 'secondary', 'ghost']
			},
			size: {
				control: 'select',
				options: ['sm', 'default', 'lg', 'icon-sm', 'icon', 'icon-lg']
			}
		}
	});
</script>

<Story name="Horizontal" args={{ orientation: 'horizontal', 'aria-label': 'Actions' }}>
	<ButtonGroupItem>Save</ButtonGroupItem>
	<ButtonGroupItem>Export</ButtonGroupItem>
	<ButtonGroupItem>Archive</ButtonGroupItem>
</Story>

<Story name="Vertical" args={{ orientation: 'vertical', 'aria-label': 'Actions' }}>
	<ButtonGroupItem>Save</ButtonGroupItem>
	<ButtonGroupItem>Export</ButtonGroupItem>
	<ButtonGroupItem>Archive</ButtonGroupItem>
</Story>

<Story name="Icon Buttons" args={{ size: 'icon', 'aria-label': 'Zoom controls' }}>
	<ButtonGroupItem aria-label="Zoom out" title="Zoom out">
		<Minus />
	</ButtonGroupItem>
	<ButtonGroupItem aria-label="Zoom in" title="Zoom in">
		<Plus />
	</ButtonGroupItem>
</Story>

<Story name="Item Override" args={{ 'aria-label': 'Document actions' }}>
	<ButtonGroupItem>Save</ButtonGroupItem>
	<ButtonGroupItem>Export</ButtonGroupItem>
	<ButtonGroupItem variant="default">Publish</ButtonGroupItem>
</Story>

<Story name="Disabled" args={{ 'aria-label': 'Unavailable actions' }}>
	<ButtonGroupItem disabled>Save</ButtonGroupItem>
	<ButtonGroupItem disabled>Export</ButtonGroupItem>
</Story>
