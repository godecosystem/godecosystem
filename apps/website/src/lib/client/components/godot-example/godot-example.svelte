<script lang="ts">
	import ArrowUpRightIcon from '@lucide/svelte/icons/arrow-up-right';
	import InfoIcon from '@lucide/svelte/icons/info';
	import { Button } from '@repo/ui/button';
	import * as Dialog from '@repo/ui/dialog';
	import * as Example from '@repo/ui/example';
	import * as ProgressBar from '@repo/ui/progress-bar';
	import * as Tooltip from '@repo/ui/tooltip';
	import { mode } from 'mode-watcher';

	import { godotRuntime } from './godot-runtime.svelte.js';
	import GodotSceneTree from './godot-scene-tree.svelte';

	type Props = {
		scene: string;
		title: string;
	};

	let { scene, title }: Props = $props();

	let canvas = $state<HTMLCanvasElement>();
	let sceneError = $state('');
	const error = $derived(sceneError || godotRuntime.error);
	// Addon folders are named after their repository, with underscores.
	const github = $derived.by(() => {
		const path = scene.replace('res://', '');
		const repository = path.split('/')[1]?.replaceAll('_', '-');
		return `https://github.com/godecosystem/${repository}/tree/main/godot/${path}`;
	});

	$effect(() => godotRuntime.setDark(mode.current !== 'light'));

	$effect(() => {
		if (!canvas) return;
		sceneError = '';
		return godotRuntime.attach(canvas, scene, (message) => (sceneError = message));
	});
</script>

<Example.Root role="region" aria-label={title}>
	<Example.Preview class="relative h-96">
		<!-- The role makes screen readers pass keys through to Godot. -->
		<!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
		<canvas
			bind:this={canvas}
			class="focus-visible:ring-ring absolute inset-6 h-[calc(100%-3rem)] w-[calc(100%-3rem)] touch-pan-y focus-visible:ring-2 focus-visible:ring-inset"
			tabindex="0"
			role="application"
			aria-label="{title} (live Godot preview, press Escape to leave)"
		></canvas>
		<Tooltip.Root>
			<Tooltip.Trigger>
				{#snippet child({ props })}
					<Button
						{...props}
						variant="outline"
						size="icon"
						class="absolute top-3 right-3 z-10"
						aria-label="About this preview"
					>
						<InfoIcon />
					</Button>
				{/snippet}
			</Tooltip.Trigger>
			<Tooltip.Content side="left" class="max-w-64">
				This preview is running live in Godot. Click it to use the keyboard and scroll
				wheel, and press Escape to leave.
			</Tooltip.Content>
		</Tooltip.Root>
		{#if error}
			<div
				class="bg-card absolute inset-0 grid place-content-center gap-2 p-4 text-center text-sm"
			>
				<p role="alert">{error}</p>
				<Button variant="link" href={github} target="_blank" rel="noopener noreferrer">
					View on GitHub
				</Button>
			</div>
		{:else if godotRuntime.status === 'loading'}
			<div
				class="text-muted-foreground pointer-events-none relative grid w-full max-w-60 gap-2 text-center text-sm"
			>
				<span>Loading Godot… {Math.round(godotRuntime.progress * 100)}%</span>
				<ProgressBar.Root
					class="bg-border"
					value={godotRuntime.progress}
					aria-label="Loading Godot"
				>
					<ProgressBar.Progress />
				</ProgressBar.Root>
			</div>
		{/if}
	</Example.Preview>
	<Dialog.Root>
		<Dialog.Trigger
			class="text-muted-foreground hover:text-foreground bg-muted flex w-full items-center border-t px-4 py-3 text-left text-sm font-medium transition-[color]"
		>
			View Source
			<ArrowUpRightIcon class="ml-auto size-4" />
		</Dialog.Trigger>
		<Dialog.Content size="full" class="inset-32 border" aria-describedby={undefined}>
			<Dialog.Header class="border-b-0">
				<Dialog.Title>{title} source</Dialog.Title>
			</Dialog.Header>
			{#key scene}
				<GodotSceneTree {scene} />
			{/key}
		</Dialog.Content>
	</Dialog.Root>
</Example.Root>
