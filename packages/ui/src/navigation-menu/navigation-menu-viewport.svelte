<script lang="ts">
	import {
		autoUpdate,
		computePosition,
		flip,
		limitShift,
		type Middleware,
		offset,
		type Placement,
		platform,
		shift
	} from '@floating-ui/dom';
	import { NavigationMenu as NavigationMenuPrimitive } from 'bits-ui';
	import { untrack } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	import { cn } from '..';
	import {
		getNavigationMenuContext,
		type NavigationMenuAlign,
		type NavigationMenuPositionProps,
		type NavigationMenuSide
	} from './navigation-menu-context.svelte';

	type PointerHandlers = Pick<
		HTMLAttributes<HTMLDivElement>,
		'onpointerenter' | 'onpointerleave'
	>;

	type Position = {
		x: number;
		y: number;
		side: NavigationMenuSide;
		align: NavigationMenuAlign;
		arrowX?: number;
		arrowY?: number;
		uncentered: boolean;
	};

	let {
		ref = $bindable(null),
		class: className,
		anchor = 'trigger',
		side = 'bottom',
		sideOffset = 16,
		align = 'center',
		alignOffset = 0,
		collisionPadding = 8,
		arrowPadding = 8,
		showArrow = true,
		arrowClasses,
		...restProps
	}: NavigationMenuPrimitive.ViewportProps & NavigationMenuPositionProps = $props();

	const menu = getNavigationMenuContext();

	let positioner = $state<HTMLDivElement | null>(null);
	let arrowRef = $state<HTMLDivElement | null>(null);
	let trigger = $state<HTMLElement | null>(null);
	let popupSize = $state<{
		width: number;
		height: number;
		borderX: number;
		borderY: number;
	} | null>(null);
	// Outer space available to the popup on its resolved side, inside the collision padding.
	let available = $state<{ width: number; height: number } | null>(null);
	let position = $state<Position | null>(null);
	let instant = $state(true);

	const placedSide = $derived(position?.side ?? side);
	const placedAlign = $derived(position?.align ?? align);
	const clampedSize = $derived(
		popupSize && {
			width: available ? Math.min(popupSize.width, available.width) : popupSize.width,
			height: available ? Math.min(popupSize.height, available.height) : popupSize.height
		}
	);
	// Space inside the popup border, exposed to content for width caps and scrolling.
	const innerAvailable = $derived(
		available && {
			width: Math.max(0, available.width - (popupSize?.borderX ?? 0)),
			height: Math.max(0, available.height - (popupSize?.borderY ?? 0))
		}
	);

	function splitViewportProps(props: Record<string, unknown>) {
		const { onpointerenter, onpointerleave, ...viewportProps } = props;
		return { pointer: { onpointerenter, onpointerleave } as PointerHandlers, viewportProps };
	}

	function roundByDPR(value: number) {
		const dpr = window.devicePixelRatio || 1;
		return Math.round(value * dpr) / dpr;
	}

	// Track the active trigger; keep the previous one while the popup animates out.
	$effect(() => {
		const value = menu?.value;
		const root = menu?.root;
		if (!value || !root) return;
		const active = Array.from(
			root.querySelectorAll<HTMLElement>('[data-navigation-menu-trigger]')
		).find((node) => node.dataset.value === value);
		if (active) trigger = active;
	});

	const reference = $derived(
		anchor === 'list'
			? (trigger?.closest<HTMLElement>('[data-navigation-menu-list]') ?? trigger)
			: trigger
	);

	// Bits writes the measured content size to the viewport as CSS vars. Use that target size
	// (not the animating size) so positioning never feeds back into measurement.
	$effect(() => {
		const viewport = ref;
		if (!viewport) {
			popupSize = null;
			return;
		}

		const read = () => {
			const width = parseFloat(
				viewport.style.getPropertyValue('--bits-navigation-menu-viewport-width')
			);
			const height = parseFloat(
				viewport.style.getPropertyValue('--bits-navigation-menu-viewport-height')
			);
			if (Number.isNaN(width) || Number.isNaN(height)) return;

			const styles = getComputedStyle(viewport);
			const borderX =
				parseFloat(styles.borderLeftWidth) + parseFloat(styles.borderRightWidth);
			const borderY =
				parseFloat(styles.borderTopWidth) + parseFloat(styles.borderBottomWidth);
			const next = { width: width + borderX, height: height + borderY, borderX, borderY };
			if (
				popupSize?.width !== next.width ||
				popupSize?.height !== next.height ||
				popupSize?.borderX !== borderX ||
				popupSize?.borderY !== borderY
			) {
				popupSize = next;
			}
		};

		read();
		const observer = new MutationObserver(read);
		observer.observe(viewport, { attributes: true, attributeFilter: ['style'] });
		return () => observer.disconnect();
	});

	$effect(() => {
		const target = trigger;
		const anchorElement = reference;
		const floating = positioner;
		const arrowElement = arrowRef;
		const targetSize = popupSize;
		if (!target || !anchorElement || !floating || !targetSize) return;

		const placement = (align === 'center' ? side : `${side}-${align}`) as Placement;
		const padding = collisionPadding;
		// Only flip the side; horizontal overflow is handled by shift so the alignment stays stable.
		const flipMiddleware = flip({ padding, crossAxis: false, flipAlignment: false });
		const shiftMiddleware = shift({
			padding,
			limiter: limitShift({
				offset: () =>
					arrowElement
						? Math.max(arrowElement.offsetWidth, arrowElement.offsetHeight) / 2 +
							padding
						: 0
			})
		});
		const middleware: Middleware[] = [
			offset({ mainAxis: sideOffset, alignmentAxis: alignOffset }),
			...(align === 'center'
				? [shiftMiddleware, flipMiddleware]
				: [flipMiddleware, shiftMiddleware])
		];

		// Space for the popup on a side. It depends only on the anchor and window, never on the
		// popup's own size, so clamping the popup to it cannot feed back into another resize.
		const availableFor = (resolvedSide: NavigationMenuSide) => {
			const rect = anchorElement.getBoundingClientRect();
			const { clientWidth, clientHeight } = document.documentElement;
			const fullWidth = clientWidth - padding * 2;
			const fullHeight = clientHeight - padding * 2;
			const space = {
				bottom: {
					width: fullWidth,
					height: clientHeight - rect.bottom - sideOffset - padding
				},
				top: { width: fullWidth, height: rect.top - sideOffset - padding },
				right: {
					width: clientWidth - rect.right - sideOffset - padding,
					height: fullHeight
				},
				left: { width: rect.left - sideOffset - padding, height: fullHeight }
			}[resolvedSide];
			return { width: Math.max(0, space.width), height: Math.max(0, space.height) };
		};

		const setAvailable = (next: { width: number; height: number }) => {
			if (available?.width !== next.width || available?.height !== next.height) {
				available = next;
			}
		};
		untrack(() => setAvailable(availableFor(position?.side ?? side)));

		// Point the arrow at the active trigger (which may differ from the anchor). If the arrow
		// cannot reach the trigger without hitting the popup's corners, nudge the popup just enough
		// (within the collision padding) and clamp whatever remains. `x`/`y` are relative to the
		// positioner's containing block, which is not the window when an ancestor is transformed
		// (e.g. Storybook docs), so `origin` converts them to viewport coordinates.
		const placeArrow = (
			x: number,
			y: number,
			resolvedSide: NavigationMenuSide,
			origin: { x: number; y: number }
		) => {
			if (!arrowElement) return { x, y, uncentered: false };
			const rect = target.getBoundingClientRect();
			const vertical = resolvedSide === 'top' || resolvedSide === 'bottom';
			const originOffset = vertical ? origin.x : origin.y;
			const arrowSize = vertical ? arrowElement.offsetWidth : arrowElement.offsetHeight;
			const popupLength = vertical ? floating.offsetWidth : floating.offsetHeight;
			const viewportLength = vertical
				? document.documentElement.clientWidth
				: document.documentElement.clientHeight;
			const min = arrowPadding;
			const max = Math.max(min, popupLength - arrowPadding - arrowSize);
			const triggerCenter = vertical
				? rect.left + rect.width / 2
				: rect.top + rect.height / 2;

			let start = (vertical ? x : y) + originOffset;
			const ideal = triggerCenter - start - arrowSize / 2;
			const nudge = ideal < min ? ideal - min : ideal > max ? ideal - max : 0;
			if (nudge) {
				const lowest = Math.min(padding, viewportLength - padding - popupLength);
				const highest = Math.max(lowest, viewportLength - padding - popupLength);
				const nudged = Math.min(Math.max(start + nudge, lowest), highest);
				start = roundByDPR(nudged);
			}

			const offset = triggerCenter - start - arrowSize / 2;
			const clamped = Math.min(Math.max(offset, min), max);
			start -= originOffset;
			return {
				x: vertical ? start : x,
				y: vertical ? y : start,
				arrowX: vertical ? roundByDPR(clamped) : undefined,
				arrowY: vertical ? undefined : roundByDPR(clamped),
				uncentered: Math.abs(clamped - offset) > 0.5
			};
		};

		let disposed = false;
		let run = 0;
		const update = () => {
			const id = ++run;
			Promise.all([
				computePosition(anchorElement, floating, {
					strategy: 'fixed',
					placement,
					middleware
				}),
				platform.getElementRects({
					reference: anchorElement,
					floating,
					strategy: 'fixed'
				})
			]).then(([result, rects]) => {
				if (disposed || id !== run) return;
				const anchorRect = anchorElement.getBoundingClientRect();
				const origin = {
					x: anchorRect.left - rects.reference.x,
					y: anchorRect.top - rects.reference.y
				};
				const [resolvedSide, resolvedAlign] = result.placement.split('-') as [
					NavigationMenuSide,
					NavigationMenuAlign | undefined
				];
				setAvailable(availableFor(resolvedSide));
				position = {
					side: resolvedSide,
					align: resolvedAlign ?? 'center',
					...placeArrow(roundByDPR(result.x), roundByDPR(result.y), resolvedSide, origin)
				};
			});
		};

		const cleanup = autoUpdate(anchorElement, floating, update);
		return () => {
			disposed = true;
			cleanup();
		};
	});

	// Reset placement whenever the positioner unmounts so the next open starts in place.
	$effect(() => {
		if (positioner) return;
		position = null;
		available = null;
		instant = true;
	});

	// Skip top/left transitions for the first placement after opening (Base UI's `data-instant`).
	$effect(() => {
		if (!position || !instant) return;
		let frame = requestAnimationFrame(() => {
			frame = requestAnimationFrame(() => (instant = false));
		});
		return () => cancelAnimationFrame(frame);
	});
</script>

<NavigationMenuPrimitive.Viewport bind:ref {...restProps}>
	{#snippet child({ props })}
		{@const { pointer, viewportProps } = splitViewportProps(props)}
		<div
			bind:this={positioner}
			data-slot="navigation-menu-positioner"
			data-state={props['data-state']}
			data-side={placedSide}
			data-align={placedAlign}
			data-instant={instant ? '' : undefined}
			class={cn(
				'fixed top-0 left-0 z-50 transition-[top,left] duration-300 ease-out data-instant:transition-none data-[state=closed]:pointer-events-none',
				// Hover bridge across the side offset gap so the pointer can travel from trigger to popup.
				'before:absolute',
				'data-[side=bottom]:before:inset-x-0 data-[side=bottom]:before:bottom-full data-[side=bottom]:before:h-(--navigation-menu-side-offset)',
				'data-[side=top]:before:inset-x-0 data-[side=top]:before:top-full data-[side=top]:before:h-(--navigation-menu-side-offset)',
				'data-[side=left]:before:inset-y-0 data-[side=left]:before:left-full data-[side=left]:before:w-(--navigation-menu-side-offset)',
				'data-[side=right]:before:inset-y-0 data-[side=right]:before:right-full data-[side=right]:before:w-(--navigation-menu-side-offset)'
			)}
			style:left="{position?.x ?? 0}px"
			style:top="{position?.y ?? 0}px"
			style:width={clampedSize ? `${clampedSize.width}px` : undefined}
			style:height={clampedSize ? `${clampedSize.height}px` : undefined}
			style:visibility={position ? undefined : 'hidden'}
			style:--navigation-menu-side-offset="{sideOffset}px"
			style:--navigation-menu-collision-padding="{collisionPadding}px"
			style:--navigation-menu-available-width={innerAvailable
				? `${innerAvailable.width}px`
				: undefined}
			style:--navigation-menu-available-height={innerAvailable
				? `${innerAvailable.height}px`
				: undefined}
			{...pointer}
		>
			<div
				{...viewportProps}
				data-slot="navigation-menu-viewport"
				data-side={placedSide}
				class={cn(
					'text-popover-foreground bg-popover relative box-content overflow-hidden rounded-md border shadow-lg duration-300',
					'h-[min(var(--bits-navigation-menu-viewport-height),var(--navigation-menu-available-height,100dvh))] w-[min(var(--bits-navigation-menu-viewport-width),var(--navigation-menu-available-width,100vw))] transition-[width,height] in-data-instant:transition-none',
					'data-[state=open]:animate-in data-[state=open]:fade-in',
					'data-[state=closed]:animate-out data-[state=closed]:fade-out',
					'data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2',
					'data-[side=bottom]:slide-out-to-top-2 data-[side=top]:slide-out-to-bottom-2 data-[side=left]:slide-out-to-right-2 data-[side=right]:slide-out-to-left-2',
					className
				)}
			></div>
			{#if showArrow}
				<div
					bind:this={arrowRef}
					aria-hidden="true"
					data-slot="navigation-menu-arrow"
					data-state={props['data-state']}
					data-side={placedSide}
					data-align={placedAlign}
					data-uncentered={position?.uncentered ? '' : undefined}
					class={cn(
						// The wrapper is never rotated, so enter/exit translations stay on the side axis
						// and the arrow scales/fades around its own centre.
						'group/navigation-menu-arrow absolute z-20 size-2.5 origin-center duration-300',
						'transition-[left,top] ease-out in-data-instant:transition-none',
						// Centre the arrow on the popup's inner border edge so it covers the border. Offsets
						// are relative to the arrow's own size, so any `size-*` stays flush.
						'data-[side=bottom]:top-0 data-[side=bottom]:-translate-y-[calc(50%-1px)]',
						'data-[side=top]:bottom-0 data-[side=top]:translate-y-[calc(50%-1px)]',
						'data-[side=right]:left-0 data-[side=right]:-translate-x-[calc(50%-1px)]',
						'data-[side=left]:right-0 data-[side=left]:translate-x-[calc(50%-1px)]',
						'data-[state=open]:animate-in data-[state=open]:fade-in',
						'data-[state=closed]:animate-out data-[state=closed]:fade-out',
						'data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2',
						'data-[side=bottom]:slide-out-to-top-2 data-[side=top]:slide-out-to-bottom-2 data-[side=left]:slide-out-to-right-2 data-[side=right]:slide-out-to-left-2',
						arrowClasses
					)}
					style:left={position?.arrowX != null ? `${position.arrowX}px` : undefined}
					style:top={position?.arrowY != null ? `${position.arrowY}px` : undefined}
				>
					<div
						class={cn(
							'bg-popover size-full origin-center rotate-45 border',
							// Show only the half facing the anchor.
							'group-data-[side=bottom]/navigation-menu-arrow:[clip-path:polygon(0_0,100%_0,0_100%)]',
							'group-data-[side=top]/navigation-menu-arrow:[clip-path:polygon(100%_0,100%_100%,0_100%)]',
							'group-data-[side=right]/navigation-menu-arrow:[clip-path:polygon(0_0,0_100%,100%_100%)]',
							'group-data-[side=left]/navigation-menu-arrow:[clip-path:polygon(0_0,100%_0,100%_100%)]'
						)}
					></div>
				</div>
			{/if}
		</div>
	{/snippet}
</NavigationMenuPrimitive.Viewport>
