<script module lang="ts">
	import type { ClassValue } from 'clsx';
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { HTMLAttributes } from 'svelte/elements';

	export type ViewMargin = Partial<
		Record<'top' | 'right' | 'bottom' | 'left', number | `${number}px` | `${number}%`>
	>;

	export type ViewChildProps = {
		class: string;
		'data-view-state': 'before' | 'after' | undefined;
		'data-view-pending': true | undefined;
		[key: symbol]: Attachment<HTMLDivElement> | false | null | undefined;
	};

	export type ViewProps = HTMLAttributes<HTMLDivElement> & {
		child?: Snippet<[{ props: ViewChildProps }]>;
		beforeView?: ClassValue;
		afterView?: ClassValue;
		margin?: ViewMargin;
		threshold?: number;
		once?: boolean;
		onViewChange?: (inView: boolean) => void;
		onInView?: () => void;
		onOutView?: () => void;
	};
</script>

<script lang="ts">
	import { flushSync } from 'svelte';
	import { createAttachmentKey } from 'svelte/attachments';

	import { cn } from '..';
	import { observeView } from './observer';

	let {
		children,
		child,
		class: className,
		beforeView,
		afterView,
		margin = { top: '-15%', bottom: '-15%' },
		threshold = 0.5,
		once = false,
		onViewChange,
		onInView,
		onOutView,
		...restProps
	}: ViewProps = $props();

	let viewState = $state<'before' | 'after' | undefined>('before');
	let pending = $state(true);
	let ready = $state(false);
	let motionAllowed = $state(false);
	let focused = $state(false);

	function formatMargin(value: ViewMargin): string {
		return (['top', 'right', 'bottom', 'left'] as const)
			.map((side) => {
				const amount = value[side] ?? 0;
				return typeof amount === 'number' ? `${amount}px` : amount;
			})
			.join(' ');
	}

	const attach: Attachment = (node) => {
		if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) {
			console.warn('[view] Threshold must be between 0 and 1; content remains visible.');
			viewState = undefined;
			pending = false;
			return;
		}
		if (node.hasAttribute('data-view-failed')) {
			pending = false;
			return;
		}
		if (typeof IntersectionObserver !== 'function') {
			console.warn('[view] IntersectionObserver is unavailable; content remains visible.');
			viewState = undefined;
			pending = false;
			return;
		}
		if (typeof window.matchMedia !== 'function') {
			console.warn('[view] Motion preferences are unavailable; content remains visible.');
			viewState = undefined;
			pending = false;
			return;
		}

		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		const updateMotion = () => {
			motionAllowed = !motion.matches;
		};
		const onFocusIn = () => {
			focused = true;
		};
		const onFocusOut = (event: Event) => {
			focused =
				event instanceof FocusEvent &&
				event.relatedTarget instanceof Node &&
				node.contains(event.relatedTarget);
		};
		updateMotion();
		focused = node.matches(':focus-within');

		let stop = () => {};
		let frame = 0;
		let initial = true;
		let lastInView: boolean | undefined;

		function applyEntry(entry: IntersectionObserverEntry): void {
			if (node.hasAttribute('data-view-failed')) {
				ready = false;
				pending = false;
				viewState = undefined;
				stop();
				return;
			}
			if (entry.isIntersecting && entry.intersectionRatio >= threshold) {
				viewState = undefined;
				if (once) stop();
			} else {
				const bounds = entry.rootBounds;
				const midpoint = bounds ? (bounds.top + bounds.bottom) / 2 : window.innerHeight / 2;
				const center = (entry.boundingClientRect.top + entry.boundingClientRect.bottom) / 2;
				viewState = center >= midpoint ? 'before' : 'after';
			}
		}

		try {
			stop = observeView(node, formatMargin(margin), threshold, (entry) => {
				if (node.hasAttribute('data-view-failed')) {
					applyEntry(entry);
					return;
				}
				const inView = entry.isIntersecting && entry.intersectionRatio >= threshold;
				if (!ready) {
					flushSync(() => {
						ready = true;
					});
					node.getBoundingClientRect();
				}
				pending = false;
				if (frame) cancelAnimationFrame(frame);
				if (initial && inView) {
					initial = false;
					// Paint the before-state before revealing an initially visible target.
					frame = requestAnimationFrame(() => {
						frame = requestAnimationFrame(() => {
							frame = 0;
							applyEntry(entry);
						});
					});
				} else {
					frame = 0;
					initial = false;
					applyEntry(entry);
				}
				if (inView && once) stop();
				if (inView !== lastInView) {
					lastInView = inView;
					onViewChange?.(inView);
					if (inView) onInView?.();
					else onOutView?.();
				}
			});
		} catch (error) {
			viewState = undefined;
			pending = false;
			console.warn('[view] Invalid observer configuration; content remains visible.', error);
			return;
		}

		motion.addEventListener('change', updateMotion);
		node.addEventListener('focusin', onFocusIn);
		node.addEventListener('focusout', onFocusOut);

		return () => {
			if (frame) cancelAnimationFrame(frame);
			stop();
			motion.removeEventListener('change', updateMotion);
			node.removeEventListener('focusin', onFocusIn);
			node.removeEventListener('focusout', onFocusOut);
		};
	};

	const attachmentKey = createAttachmentKey();
	let childProps = $derived({
		...restProps,
		class: cn(
			className,
			ready && motionAllowed && !focused
				? viewState === 'before'
					? beforeView
					: viewState === 'after'
						? afterView
						: undefined
				: undefined
		),
		'data-view-state': viewState,
		'data-view-pending': pending || undefined,
		[attachmentKey]: attach
	} satisfies ViewChildProps);
</script>

{#if child}
	{@render child({ props: childProps })}
{:else}
	<div {...childProps}>
		{@render children?.()}
	</div>
{/if}

<style>
	@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
		:global([data-view-pending]:not(:focus-within):not([data-view-failed])) {
			visibility: hidden;
			transition: none !important;
		}
	}
</style>
