<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import { type ButtonSize, type ButtonVariant, buttonVariants } from '../button';
	import {
		Select,
		SelectContainer,
		SelectContent,
		SelectFooter,
		SelectGroup,
		SelectGroupHeading,
		SelectHeader,
		SelectItem,
		SelectScrollDownButton,
		SelectScroller,
		SelectScrollUpButton,
		SelectSeparator,
		SelectTrigger,
		SelectValue
	} from './';

	type Args = {
		type: 'single' | 'multiple';
		placeholder?: string;
		size?: ButtonSize;
		variant?: ButtonVariant;
		disabled?: boolean;
		allowDeselect?: boolean;
		loop?: boolean;
	};

	const { Story } = defineMeta({
		title: 'UI/Select',
		component: Select,
		tags: ['autodocs'],
		render: template,
		args: {
			type: 'single',
			placeholder: 'Select an option...',
			size: 'default',
			variant: 'outline',
			disabled: false,
			allowDeselect: true,
			loop: false
		},
		argTypes: {
			type: { control: 'inline-radio', options: ['single', 'multiple'] },
			placeholder: { control: 'text', description: 'Passed to `SelectValue`' },
			size: {
				control: 'select',
				options: Object.keys(buttonVariants.variants.size),
				description: 'Passed to `SelectTrigger`'
			},
			variant: {
				control: 'select',
				options: Object.keys(buttonVariants.variants.variant),
				description: 'Passed to `SelectTrigger`'
			}
		}
	});
</script>

{#snippet template({ type, placeholder, size, variant, ...args }: Args)}
	<!-- Remount when the type changes so the value resets between a string and an array. -->
	{#key type}
		{#if type === 'single'}
			<Select type="single" {...args}>
				<SelectTrigger {size} {variant} class="max-w-48" aria-label="Choose an option">
					<SelectValue {placeholder} />
				</SelectTrigger>
				<SelectContent>
					<SelectGroup>
						<SelectGroupHeading>Fruits</SelectGroupHeading>
						<SelectItem value="apple" label="Apple" />
						<SelectItem value="banana" label="Banana" />
						<SelectItem value="orange" label="Orange" />
					</SelectGroup>
					<SelectSeparator />
					<SelectGroup>
						<SelectGroupHeading>Vegetables</SelectGroupHeading>
						<SelectItem value="carrot" label="Carrot" />
						<SelectItem value="lettuce" label="Lettuce" />
					</SelectGroup>
				</SelectContent>
			</Select>
		{:else}
			<Select type="multiple" {...args}>
				<SelectTrigger {size} {variant} class="max-w-48" aria-label="Choose options">
					<SelectValue {placeholder} />
				</SelectTrigger>
				<SelectContent>
					<SelectGroup>
						<SelectGroupHeading>Fruits</SelectGroupHeading>
						<SelectItem value="apple" label="Apple" />
						<SelectItem value="banana" label="Banana" />
						<SelectItem value="orange" label="Orange" />
					</SelectGroup>
					<SelectSeparator />
					<SelectGroup>
						<SelectGroupHeading>Vegetables</SelectGroupHeading>
						<SelectItem value="carrot" label="Carrot" />
						<SelectItem value="lettuce" label="Lettuce" />
					</SelectGroup>
				</SelectContent>
			</Select>
		{/if}
	{/key}
{/snippet}

<Story name="Default" />

<Story name="Multiple" args={{ type: 'multiple', placeholder: 'Select options...' }} />

<Story name="Small" args={{ size: 'sm' }} />

<Story name="Secondary" args={{ variant: 'secondary' }} />

<Story name="Disabled" args={{ disabled: true }} />

<Story name="Scrolling options" asChild>
	<Select type="single">
		<SelectTrigger aria-label="Choose a number">
			<SelectValue placeholder="Choose a number" />
		</SelectTrigger>
		<SelectContent class="max-h-64">
			{#each Array.from({ length: 40 }, (_, index) => index + 1) as number (number)}
				<SelectItem value={String(number)} label={`Option ${number}`} />
			{/each}
		</SelectContent>
	</Select>
</Story>

<Story name="Custom scrolling layout" asChild>
	<Select type="single">
		<SelectTrigger aria-label="Choose a custom option">
			<SelectValue placeholder="Choose an option" />
		</SelectTrigger>
		<SelectContainer class="max-h-64">
			{#snippet children(scroll)}
				<SelectScroller>
					<SelectHeader>
						<div class="bg-popover pointer-events-auto px-2 pt-2 text-sm">Options</div>
						{#if scroll.canScrollUp}
							<div class="bg-popover pointer-events-auto p-2">
								<SelectScrollUpButton />
							</div>
						{/if}
					</SelectHeader>
					<div class="flex-auto shrink-0 px-2">
						{#each Array.from({ length: 40 }, (_, index) => index + 1) as number (number)}
							<SelectItem value={String(number)} label={`Option ${number}`} />
						{/each}
					</div>
					<SelectFooter>
						{#if scroll.canScrollDown}
							<div class="bg-popover pointer-events-auto p-2">
								<SelectScrollDownButton />
							</div>
						{/if}
						<div class="bg-popover pointer-events-auto px-2 pb-2 text-sm">
							40 options
						</div>
					</SelectFooter>
				</SelectScroller>
			{/snippet}
		</SelectContainer>
	</Select>
</Story>
