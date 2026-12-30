<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import Button from '../button';
	import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './';

	const sides = ['top', 'right', 'bottom', 'left'] as const;

	const { Story } = defineMeta({
		title: 'UI/Tooltip',
		tags: ['autodocs'],
		args: {
			delayDuration: 300,
			side: 'top',
			sideOffset: 8,
			align: 'center',
			alignOffset: 0,
			showArrow: true
		},
		argTypes: {
			delayDuration: { control: { type: 'number', min: 0 } },
			side: { control: 'select', options: sides },
			sideOffset: { control: { type: 'number', min: 0 } },
			align: { control: 'select', options: ['start', 'center', 'end'] },
			alignOffset: { control: 'number' },
			showArrow: { control: 'boolean' }
		}
	});
</script>

<Story name="Interactive">
	{#snippet template(args)}
		<TooltipProvider delayDuration={args.delayDuration}>
			<Tooltip>
				<TooltipTrigger>
					{#snippet child({ props })}
						<Button {...props} variant="outline">Hover me</Button>
					{/snippet}
				</TooltipTrigger>
				<TooltipContent
					side={args.side}
					sideOffset={args.sideOffset}
					align={args.align}
					alignOffset={args.alignOffset}
					showArrow={args.showArrow}
				>
					This is a tooltip
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	{/snippet}
</Story>

<Story name="Instant open">
	<Tooltip delayDuration={0}>
		<TooltipTrigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline">Hover or focus me</Button>
			{/snippet}
		</TooltipTrigger>
		<TooltipContent>This tooltip opens without a delay</TooltipContent>
	</Tooltip>
</Story>

<Story name="Sides">
	<div class="flex flex-wrap justify-center gap-6 p-16">
		{#each sides as side (side)}
			<Tooltip delayDuration={0}>
				<TooltipTrigger>
					{#snippet child({ props })}
						<Button {...props} variant="outline">{side}</Button>
					{/snippet}
				</TooltipTrigger>
				<TooltipContent {side}>Tooltip on the {side}</TooltipContent>
			</Tooltip>
		{/each}
	</div>
</Story>
