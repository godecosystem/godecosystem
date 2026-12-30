<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { Content, Description, Footer, Header, Root, Title } from './';

	const { Story } = defineMeta({
		title: 'UI/Card',
		component: Root,
		tags: ['autodocs']
	});
</script>

<Story name="default">
	<Header class="border-b">
		<Title>Card Title</Title>
		<Description>Card Description</Description>
	</Header>
	<Content>
		<p>This is the card content.</p>
	</Content>
	<Footer class="border-t">
		<button>Action</button>
	</Footer>
</Story>
