<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import Button from '../button';
	import { Input } from '../input';
	import { Label } from '../label';
	import * as Popover from './';

	const sides = ['top', 'right', 'bottom', 'left'] as const;

	const { Story } = defineMeta({
		title: 'UI/Popover',
		tags: ['autodocs'],
		args: {
			side: 'bottom',
			sideOffset: 4,
			align: 'center',
			alignOffset: 0
		},
		argTypes: {
			side: { control: 'select', options: sides },
			sideOffset: { control: { type: 'number', min: 0 } },
			align: { control: 'select', options: ['start', 'center', 'end'] },
			alignOffset: { control: 'number' }
		}
	});
</script>

<Story name="Interactive">
	{#snippet template(args)}
		<Popover.Root>
			<Popover.Trigger>
				{#snippet child({ props })}
					<Button {...props} variant="outline">Open popover</Button>
				{/snippet}
			</Popover.Trigger>
			<Popover.Content
				role="dialog"
				side={args.side}
				sideOffset={args.sideOffset}
				align={args.align}
				alignOffset={args.alignOffset}
				aria-labelledby="popover-interactive-title"
				aria-describedby="popover-interactive-description"
			>
				<Popover.Header>
					<Popover.Title id="popover-interactive-title">Quick information</Popover.Title>
					<Popover.Description id="popover-interactive-description">
						Use a popover for contextual content and lightweight actions.
					</Popover.Description>
				</Popover.Header>
				<Popover.Close>
					{#snippet child({ props })}
						<Button {...props} variant="outline" class="self-end">Close</Button>
					{/snippet}
				</Popover.Close>
			</Popover.Content>
		</Popover.Root>
	{/snippet}
</Story>

<Story name="Form content" asChild>
	<Popover.Root>
		<Popover.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline">Display settings</Button>
			{/snippet}
		</Popover.Trigger>
		<Popover.Content
			role="dialog"
			align="start"
			aria-labelledby="popover-settings-title"
			aria-describedby="popover-settings-description"
		>
			<Popover.Header>
				<Popover.Title id="popover-settings-title">Dimensions</Popover.Title>
				<Popover.Description id="popover-settings-description">
					Try editing these fields. This demo does not persist changes.
				</Popover.Description>
			</Popover.Header>
			<div class="grid grid-cols-[auto_1fr] items-center gap-3">
				<Label for="popover-width">Width</Label>
				<Input id="popover-width" name="width" value="100%" />
				<Label for="popover-max-width">Max width</Label>
				<Input id="popover-max-width" name="maxWidth" value="320px" />
				<Label for="popover-height">Height</Label>
				<Input id="popover-height" name="height" value="auto" />
			</div>
			<Popover.Close>
				{#snippet child({ props })}
					<Button {...props} class="self-end">Done</Button>
				{/snippet}
			</Popover.Close>
		</Popover.Content>
	</Popover.Root>
</Story>

<Story name="Sides" asChild>
	<div class="flex flex-wrap justify-center gap-6 p-16">
		{#each sides as side (side)}
			<Popover.Root>
				<Popover.Trigger>
					{#snippet child({ props })}
						<Button {...props} variant="outline">{side}</Button>
					{/snippet}
				</Popover.Trigger>
				<Popover.Content {side} role="dialog" aria-label={`${side} popover`}>
					<Popover.Header>
						<Popover.Title>Position: {side}</Popover.Title>
						<Popover.Description>
							The preferred side can flip when there is not enough space.
						</Popover.Description>
					</Popover.Header>
				</Popover.Content>
			</Popover.Root>
		{/each}
	</div>
</Story>
