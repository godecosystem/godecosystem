<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	import * as Slider from './';
	import { Root } from './';

	const { Story } = defineMeta({
		title: 'UI/Slider',
		component: Root,
		tags: ['autodocs'],
		args: { value: 0.35, class: 'w-full max-w-lg', 'aria-label': 'Example value' },
		argTypes: {
			value: { control: 'number' },
			maxValue: { control: 'number' },
			step: { control: 'number' },
			orientation: { control: 'select', options: ['horizontal', 'vertical'] },
			disabled: { control: 'boolean' },
			canSeek: { control: 'boolean' },
			canCancel: { control: 'boolean' }
		}
	});

	function formatTime(seconds: number): string {
		return `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60)
			.toString()
			.padStart(2, '0')}`;
	}
</script>

<script lang="ts">
	let elapsed = $state(83);
	let previewTime = $state(0);
	let seeking = $state(false);
	let volume = $state(65);
	const duration = 245;
</script>

{#snippet sliderTemplate(args: Slider.SliderProps)}
	<Slider.Root {...args}>
		<Slider.Range>
			<Slider.Progress />
		</Slider.Range>
		<Slider.Thumb />
	</Slider.Root>
{/snippet}

<Story name="Default">
	{#snippet template(args)}{@render sliderTemplate(args)}{/snippet}
</Story>
<Story name="Stepped" args={{ value: 3, maxValue: 10, step: 1 }}>
	{#snippet template(args)}{@render sliderTemplate(args)}{/snippet}
</Story>
<Story name="Disabled" args={{ disabled: true, value: 0.5 }}>
	{#snippet template(args)}{@render sliderTemplate(args)}{/snippet}
</Story>
<Story name="Right to left" args={{ dir: 'rtl', value: 0.25 }}>
	{#snippet template(args)}{@render sliderTemplate(args)}{/snippet}
</Story>
<Story name="Padded" args={{ value: 0, class: 'w-full max-w-lg rounded-lg border px-8 py-4' }}>
	{#snippet template(args)}
		<Slider.Root {...args}>
			<Slider.Range><Slider.Progress /></Slider.Range>
			<Slider.Thumb align="contain" />
		</Slider.Root>
	{/snippet}
</Story>

<Story
	name="Centered thumb"
	args={{ value: 0, class: 'w-full max-w-lg rounded-lg border px-8 py-4' }}
>
	{#snippet template(args)}
		<Slider.Root {...args}>
			<Slider.Range><Slider.Progress /></Slider.Range>
			<Slider.Thumb align="exact" />
		</Slider.Root>
	{/snippet}
</Story>

<Story name="Spotify playback">
	{#snippet template()}
		<div class="w-full max-w-2xl space-y-4 rounded-xl bg-neutral-950 p-6 text-white">
			<div>
				<p class="font-semibold">Midnight Drive</p>
				<p class="text-sm text-neutral-400">Demo Artist · Interactive timeline, no audio</p>
			</div>
			<div class="flex items-center gap-3">
				<span class="w-10 text-right text-xs text-neutral-400 tabular-nums">
					{formatTime(seeking ? previewTime : elapsed)}
				</span>
				<Slider.Root
					bind:value={elapsed}
					bind:seekValue={previewTime}
					bind:isActive={seeking}
					canSeek
					maxValue={duration}
					step={1}
					class="min-w-0 flex-1"
					aria-label="Playback position"
					aria-valuetext={`${formatTime(seeking ? previewTime : elapsed)} of ${formatTime(duration)}`}
				>
					<Slider.Range class="bg-neutral-700">
						<Slider.Progress
							class="bg-white group-hover:bg-emerald-500 group-data-[active=true]:bg-emerald-500"
						/>
					</Slider.Range>
					<Slider.Thumb class="bg-white" />
				</Slider.Root>
				<span class="w-10 text-xs text-neutral-400 tabular-nums"
					>{formatTime(duration)}</span
				>
			</div>
			<p class="text-xs text-neutral-400">
				Drag to preview; release to seek. Escape or right-click cancels the edit.
			</p>
		</div>
	{/snippet}
</Story>

<Story name="Scroll">
	{#snippet template(args)}
		<Slider.Root {...args}>
			<Slider.Range />
			<Slider.Thumb variant="scroll" align="contain" />
		</Slider.Root>
	{/snippet}
</Story>

<Story name="Vertical playback" args={{ orientation: 'vertical', class: 'h-64 w-fit' }}>
	{#snippet template(args)}{@render sliderTemplate(args)}{/snippet}
</Story>

<Story name="Vertical scroll" args={{ orientation: 'vertical', class: 'h-64 w-fit' }}>
	{#snippet template(args)}
		<Slider.Root {...args}>
			<Slider.Range />
			<Slider.Thumb variant="scroll" align="contain" />
		</Slider.Root>
	{/snippet}
</Story>

<Story name="Volume">
	{#snippet template()}
		<div class="flex w-full max-w-lg items-center gap-4">
			<span class="text-sm">Volume</span>
			<Slider.Root
				bind:value={volume}
				maxValue={100}
				step={5}
				class="min-w-0 flex-1"
				aria-label="Volume"
				aria-valuetext={`${volume}%`}
			>
				<Slider.Range><Slider.Progress /></Slider.Range>
				<Slider.Thumb />
			</Slider.Root>
			<output class="w-12 text-right text-sm tabular-nums">{volume}%</output>
		</div>
	{/snippet}
</Story>
