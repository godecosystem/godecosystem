<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import Button from '../button';
	import {
		Dialog,
		DialogBody,
		DialogClose,
		DialogContent,
		DialogDescription,
		DialogFooter,
		DialogHeader,
		DialogTitle,
		DialogTrigger
	} from './';
	import type { DialogContentSize } from './';

	const sizes = ['sm', 'default', 'lg', 'full'] as const satisfies readonly DialogContentSize[];

	const { Story } = defineMeta({
		title: 'UI/Dialog',
		component: Dialog,
		tags: ['autodocs']
	});
</script>

<Story name="default">
	<DialogTrigger>
		{#snippet child({ props })}
			<Button {...props} variant="outline">Open Dialog</Button>
		{/snippet}
	</DialogTrigger>
	<DialogContent>
		<DialogHeader>
			<DialogTitle>Dialog example</DialogTitle>
			<DialogDescription>A dialog with a header, content area, and footer.</DialogDescription>
		</DialogHeader>
		<DialogBody>
			<p class="text-muted-foreground text-sm">
				Use this area for the content of your dialog.
			</p>
		</DialogBody>
		<DialogFooter class="justify-end">
			<DialogClose>
				{#snippet child({ props })}
					<Button {...props}>Done</Button>
				{/snippet}
			</DialogClose>
		</DialogFooter>
	</DialogContent>
</Story>

<Story name="Sizes" asChild>
	<div class="flex flex-wrap gap-2">
		{#each sizes as size (size)}
			<Dialog>
				<DialogTrigger>
					{#snippet child({ props })}
						<Button {...props} variant="outline">Open {size}</Button>
					{/snippet}
				</DialogTrigger>
				<DialogContent {size}>
					<DialogHeader>
						<DialogTitle>{size} dialog</DialogTitle>
						<DialogDescription>
							{size === 'full'
								? 'A fullscreen panel without an outer border.'
								: 'A centered, bordered panel.'}
						</DialogDescription>
					</DialogHeader>
					<DialogBody>Content scrolls when it exceeds the available space.</DialogBody>
					<DialogFooter class="justify-end">
						<DialogClose>
							{#snippet child({ props })}
								<Button {...props}>Done</Button>
							{/snippet}
						</DialogClose>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		{/each}
	</div>
</Story>

<Story name="Without body">
	<DialogTrigger>
		{#snippet child({ props })}
			<Button {...props} variant="outline">Open dialog</Button>
		{/snippet}
	</DialogTrigger>
	<DialogContent>
		<DialogHeader>
			<DialogTitle>Continue?</DialogTitle>
			<DialogDescription>There is no body between the header and footer.</DialogDescription>
		</DialogHeader>
		<DialogFooter class="justify-end">
			<DialogClose>
				{#snippet child({ props })}
					<Button {...props}>Done</Button>
				{/snippet}
			</DialogClose>
		</DialogFooter>
	</DialogContent>
</Story>

<Story name="Header only">
	<DialogTrigger>
		{#snippet child({ props })}
			<Button {...props} variant="outline">Open dialog</Button>
		{/snippet}
	</DialogTrigger>
	<DialogContent>
		<DialogHeader>
			<DialogTitle>All done</DialogTitle>
			<DialogDescription>There are no other sections in this dialog.</DialogDescription>
		</DialogHeader>
	</DialogContent>
</Story>

<Story name="Without built-in close button">
	<DialogTrigger>
		{#snippet child({ props })}
			<Button {...props} variant="outline">Open dialog</Button>
		{/snippet}
	</DialogTrigger>
	<DialogContent hideClose>
		<DialogHeader>
			<DialogTitle>Custom close action</DialogTitle>
			<DialogDescription>This dialog uses an explicit close action.</DialogDescription>
		</DialogHeader>
		<DialogBody>
			<p class="text-muted-foreground text-sm">The built-in close button is hidden.</p>
		</DialogBody>
		<DialogFooter class="justify-end">
			<DialogClose>
				{#snippet child({ props })}
					<Button {...props}>Done</Button>
				{/snippet}
			</DialogClose>
		</DialogFooter>
	</DialogContent>
</Story>
