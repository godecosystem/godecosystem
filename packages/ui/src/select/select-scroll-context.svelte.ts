import { createContext } from 'svelte';

export type SelectScrollState = {
	readonly canScrollUp: boolean;
	readonly canScrollDown: boolean;
};

class SelectScrollContext implements SelectScrollState {
	viewport = $state<HTMLElement | null>(null);
	scroller = $state<HTMLElement | null>(null);
	canScrollUp = $state(false);
	canScrollDown = $state(false);
	#timer: ReturnType<typeof setTimeout> | undefined;
	#direction: -1 | 1 | undefined;

	update = () => {
		if (!this.viewport) return;
		this.canScrollUp = this.viewport.scrollTop > 1;
		this.canScrollDown =
			this.viewport.scrollTop + this.viewport.clientHeight < this.viewport.scrollHeight - 1;
		if (
			(this.#direction === -1 && !this.canScrollUp) ||
			(this.#direction === 1 && !this.canScrollDown)
		)
			this.stop();
	};

	start = (direction: -1 | 1, delay: (tick: number) => number = () => 50) => {
		if (this.#timer !== undefined) return;
		if ((direction === -1 && !this.canScrollUp) || (direction === 1 && !this.canScrollDown))
			return;
		this.#direction = direction;
		let tick = 0;
		const scroll = () => {
			this.viewport?.scrollBy({ top: direction * 12 });
			this.update();
			if (this.#direction !== undefined) this.#timer = setTimeout(scroll, delay(++tick));
		};
		this.#timer = setTimeout(scroll, delay(tick));
	};

	stop = (direction?: -1 | 1) => {
		if (direction !== undefined && this.#direction !== direction) return;
		clearTimeout(this.#timer);
		this.#timer = undefined;
		this.#direction = undefined;
	};
}

const [getSelectScrollContext, setSelectScrollContext] = createContext<SelectScrollContext>();

export { getSelectScrollContext };

function keepHighlightedVisible(viewport: HTMLElement, scroller: HTMLElement) {
	const contentElement = viewport.closest<HTMLElement>('[role="listbox"]');
	const doc = viewport.ownerDocument;
	const defaultView = doc.defaultView;
	if (!contentElement || !defaultView)
		throw new Error('Select scroller must be mounted inside a select listbox');
	const content: HTMLElement = contentElement;
	const win: Window & typeof globalThis = defaultView;

	let alignHighlight = true;
	let frame: number | undefined;

	function align() {
		frame = undefined;
		if (!alignHighlight) return;
		const item = scroller.querySelector<HTMLElement>('[role="option"][data-highlighted]');
		if (!item) return;

		const viewportRect = viewport.getBoundingClientRect();
		const itemRect = item.getBoundingClientRect();
		let top = viewportRect.top;
		let bottom = viewportRect.bottom;
		for (const section of scroller.querySelectorAll<HTMLElement>(
			'[data-slot="select-header"], [data-slot="select-footer"]'
		)) {
			const rects = [
				section.getBoundingClientRect(),
				...Array.from(section.children)
					.filter(
						(child) =>
							!child.matches(
								'[data-slot="select-header-fade"], [data-slot="select-footer-fade"]'
							)
					)
					.map((child) => child.getBoundingClientRect())
			];
			if (section.dataset.slot === 'select-header') {
				top = Math.max(top, ...rects.map((rect) => rect.bottom));
			} else {
				bottom = Math.min(bottom, ...rects.map((rect) => rect.top));
			}
		}
		if (itemRect.top < top) viewport.scrollTop -= top - itemRect.top;
		else if (itemRect.bottom > bottom) viewport.scrollTop += itemRect.bottom - bottom;
	}

	function scheduleAlign() {
		if (alignHighlight && frame === undefined) frame = win.requestAnimationFrame(align);
	}

	function onKeydown(event: KeyboardEvent) {
		const target = event.target;
		if (!(target instanceof win.Element)) return;
		if (
			!content.contains(target) &&
			target.closest('[aria-controls]')?.getAttribute('aria-controls') !== content.id
		)
			return;
		alignHighlight = true;
		scheduleAlign();
	}

	function onPointerScroll(event: Event) {
		if (
			event instanceof win.PointerEvent &&
			event.type === 'pointermove' &&
			!event.movementX &&
			!event.movementY
		)
			return;
		alignHighlight = false;
		if (frame !== undefined) win.cancelAnimationFrame(frame);
		frame = undefined;
	}

	const resizeObserver = new win.ResizeObserver(scheduleAlign);
	function observeSections() {
		resizeObserver.disconnect();
		resizeObserver.observe(viewport);
		resizeObserver.observe(scroller);
		for (const section of scroller.querySelectorAll<HTMLElement>(
			'[data-slot="select-header"], [data-slot="select-footer"]'
		)) {
			resizeObserver.observe(section);
			for (const child of section.children) resizeObserver.observe(child);
		}
	}
	const mutationObserver = new win.MutationObserver((mutations) => {
		if (mutations.some((mutation) => mutation.type === 'childList')) observeSections();
		scheduleAlign();
	});
	observeSections();
	mutationObserver.observe(scroller, {
		subtree: true,
		childList: true,
		attributes: true,
		attributeFilter: ['data-highlighted']
	});
	doc.addEventListener('keydown', onKeydown, true);
	viewport.addEventListener('pointermove', onPointerScroll);
	viewport.addEventListener('pointerdown', onPointerScroll);
	viewport.addEventListener('wheel', onPointerScroll, { passive: true });
	viewport.addEventListener('touchmove', onPointerScroll, { passive: true });
	scheduleAlign();
	return () => {
		if (frame !== undefined) win.cancelAnimationFrame(frame);
		resizeObserver.disconnect();
		mutationObserver.disconnect();
		doc.removeEventListener('keydown', onKeydown, true);
		viewport.removeEventListener('pointermove', onPointerScroll);
		viewport.removeEventListener('pointerdown', onPointerScroll);
		viewport.removeEventListener('wheel', onPointerScroll);
		viewport.removeEventListener('touchmove', onPointerScroll);
	};
}

export function provideSelectScrollContext() {
	const context = setSelectScrollContext(new SelectScrollContext());
	$effect(() => {
		const viewport = context.viewport;
		const scroller = context.scroller;
		if (!viewport || !scroller) {
			context.canScrollUp = false;
			context.canScrollDown = false;
			return;
		}
		const observer = new ResizeObserver(context.update);
		observer.observe(viewport);
		observer.observe(scroller);
		viewport.addEventListener('scroll', context.update);
		const stopAligning = keepHighlightedVisible(viewport, scroller);
		context.update();
		return () => {
			stopAligning();
			observer.disconnect();
			viewport.removeEventListener('scroll', context.update);
			context.stop();
		};
	});
	return context;
}
