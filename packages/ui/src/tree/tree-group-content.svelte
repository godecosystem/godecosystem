<script lang="ts">
	import { type ComponentProps, untrack } from 'svelte';
	import { on } from 'svelte/events';

	import { cn } from '..';
	import { CollapsibleContent } from '../collapsible';
	import { getTreeNode } from './tree-context.svelte';

	let {
		ref = $bindable(null),
		class: className,
		children,
		animate = true,
		animationClass,
		...restProps
	}: Omit<
		ComponentProps<typeof CollapsibleContent>,
		'child' | 'forceMount' | 'hiddenUntilFound' | 'ref'
	> & {
		ref?: HTMLUListElement | null;
		animate?: boolean;
		animationClass?: string;
	} = $props();

	const node = getTreeNode();
	if (!node?.branch) throw new Error('Tree.GroupContent must be inside Tree.Group.');

	let previousOpen = untrack(() => node.open);
	let animating = $state(false);
	let reducedMotion = $state(false);
	let contentHeight = $state<number | undefined>();
	let animationFrom = $state(0);

	$effect(() => {
		const media = window.matchMedia('(prefers-reduced-motion: reduce)');
		const update = () => (reducedMotion = media.matches);
		update();
		media.addEventListener('change', update);
		return () => media.removeEventListener('change', update);
	});

	$effect.pre(() => {
		const open = node.open;
		const enabled = animate && !reducedMotion;
		if (open !== previousOpen) {
			previousOpen = open;
			const element = untrack(() => ref);
			animationFrom = element ? currentHeight(element) : 0;
			if (!open && element?.getClientRects().length) contentHeight = naturalHeight(element);
			// Persistent animation classes replay when a hidden ancestor becomes visible.
			animating = enabled;
			if (enabled) {
				const frame = requestAnimationFrame(() => {
					if (
						!ref
							?.getAnimations?.()
							.some(
								(animation) =>
									animation.pending || animation.playState === 'running'
							)
					) {
						animating = false;
					}
				});
				return () => cancelAnimationFrame(frame);
			}
		} else if (!enabled) {
			animating = false;
		}
	});

	$effect(() => {
		const element = ref;
		if (!element || !animating || !node.open || !node.visible) return;
		let frame: number | undefined;
		const schedule = () => {
			if (frame !== undefined) return;
			frame = requestAnimationFrame(() => {
				frame = undefined;
				if (node.open && element.getClientRects().length)
					contentHeight = naturalHeight(element);
			});
		};
		const observer = new ResizeObserver(schedule);
		const observeChildren = () => {
			observer.disconnect();
			observer.observe(element);
			for (const child of element.children) observer.observe(child);
			schedule();
		};
		const mutations = new MutationObserver(observeChildren);
		mutations.observe(element, { childList: true });
		observeChildren();
		return () => {
			observer.disconnect();
			mutations.disconnect();
			if (frame !== undefined) cancelAnimationFrame(frame);
		};
	});

	$effect(() => {
		if (!ref) return;
		const end = on(ref, 'animationend', finishAnimation);
		const cancel = on(ref, 'animationcancel', finishAnimation);
		return () => {
			end();
			cancel();
		};
	});

	function dimensions(element: HTMLElement) {
		const style = getComputedStyle(element);
		const border =
			Number.parseFloat(style.borderTopWidth) + Number.parseFloat(style.borderBottomWidth);
		const padding =
			Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom);
		return { border, padding, borderBox: style.boxSizing === 'border-box' };
	}

	function naturalHeight(element: HTMLElement) {
		const { border, padding, borderBox } = dimensions(element);
		return Math.max(0, element.scrollHeight + (borderBox ? border : -padding));
	}

	function currentHeight(element: HTMLElement) {
		const { border, padding, borderBox } = dimensions(element);
		return Math.max(
			0,
			element.getBoundingClientRect().height - (borderBox ? 0 : border + padding)
		);
	}

	function finishAnimation(event: AnimationEvent) {
		if (event.target !== event.currentTarget || !(event.currentTarget instanceof HTMLElement))
			return;
		const names = getComputedStyle(event.currentTarget)
			.animationName.split(',')
			.map((name) => name.trim());
		const running = event.currentTarget
			.getAnimations?.()
			.some(
				(animation) =>
					'animationName' in animation &&
					(animation.pending || animation.playState === 'running')
			);
		if (
			!running &&
			(names.includes(event.animationName) || names.every((name) => name === 'none'))
		) {
			animating = false;
		}
	}
</script>

<CollapsibleContent
	bind:ref
	hiddenUntilFound={false}
	animationClass=""
	{...restProps}
	id={node.contentId}
>
	{#snippet child({ props, open })}
		<ul
			{...props}
			id={node.contentId}
			role="group"
			inert={!open}
			aria-hidden={!open || undefined}
			data-slot="tree-group-content"
			data-tree-level={node.level + 1}
			data-tree-animation={animating && animationClass === undefined
				? node.open
					? 'open'
					: 'closed'
				: undefined}
			style:--tree-level={node.level + 1}
			style:--tree-group-animation-from={`${animationFrom}px`}
			style:--tree-group-content-height={contentHeight === undefined
				? undefined
				: `${contentHeight}px`}
			class={cn(
				typeof props.class === 'string' && props.class,
				animating && animationClass,
				'relative flex flex-col gap-px',
				className
			)}
		>
			{@render children?.()}
		</ul>
	{/snippet}
</CollapsibleContent>

<style>
	ul[data-tree-animation='open'] {
		animation: tree-group-down var(--tw-animation-duration, 300ms) var(--tw-ease, ease-out);
	}

	ul[data-tree-animation='closed'] {
		animation: tree-group-up var(--tw-animation-duration, 300ms) var(--tw-ease, ease-out);
	}

	@keyframes tree-group-down {
		from {
			height: var(--tree-group-animation-from, 0px);
		}
		to {
			height: var(--tree-group-content-height, var(--bits-collapsible-content-height, auto));
		}
	}

	@keyframes tree-group-up {
		from {
			height: var(--tree-group-animation-from, 0px);
		}
		to {
			height: 0;
		}
	}
</style>
