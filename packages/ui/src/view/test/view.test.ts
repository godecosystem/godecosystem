import { render } from '@testing-library/svelte';
import { tick } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { observeView } from '../observer';
import View from '../view.svelte';
import ViewFixture from './view-fixture.svelte';

class MockObserver implements IntersectionObserver {
	static instances: MockObserver[] = [];
	readonly root = null;
	readonly rootMargin: string;
	readonly scrollMargin = '0px';
	readonly thresholds: readonly number[];
	readonly targets = new Set<Element>();

	constructor(
		private readonly callback: IntersectionObserverCallback,
		options?: IntersectionObserverInit
	) {
		this.rootMargin = options?.rootMargin ?? '0px';
		this.thresholds =
			typeof options?.threshold === 'number'
				? [options.threshold]
				: (options?.threshold ?? [0]);
		MockObserver.instances.push(this);
	}

	observe(node: Element): void {
		this.targets.add(node);
	}

	unobserve(node: Element): void {
		this.targets.delete(node);
	}

	disconnect(): void {
		this.targets.clear();
	}

	takeRecords(): IntersectionObserverEntry[] {
		return [];
	}

	notify(node: Element, position: 'in' | 'before' | 'after' | 'partial' = 'in'): void {
		if (!this.targets.has(node)) return;
		const rect =
			position === 'in' || position === 'partial'
				? node.getBoundingClientRect()
				: new DOMRect(0, position === 'before' ? window.innerHeight + 100 : -200, 100, 100);
		this.callback(
			[
				{
					target: node,
					boundingClientRect: rect,
					intersectionRect: rect,
					rootBounds: null,
					intersectionRatio: position === 'in' ? 1 : position === 'partial' ? 0.25 : 0,
					isIntersecting: position === 'in' || position === 'partial',
					time: 0
				}
			],
			this
		);
	}
}

describe('view tracking', () => {
	beforeEach(() => {
		MockObserver.instances = [];
		vi.stubGlobal('IntersectionObserver', MockObserver);
		vi.stubGlobal('matchMedia', () => ({
			matches: false,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn()
		}));
	});

	describe('View component', () => {
		beforeEach(() => {
			MockObserver.instances = [];
			vi.stubGlobal('IntersectionObserver', MockObserver);
		});

		afterEach(() => {
			vi.unstubAllGlobals();
		});

		it('renders and observes a div with children and forwarded attributes by default', async () => {
			const { container, unmount } = render(ViewFixture, { defaultElement: true });
			const div = container.querySelector('#view');
			expect(container.children).toHaveLength(1);
			expect(div?.tagName).toBe('DIV');
			expect(div?.textContent?.trim()).toBe('Default content');
			if (!div) throw new Error('Expected div');
			expect(MockObserver.instances[0].targets.has(div)).toBe(true);
			MockObserver.instances[0].notify(div, 'before');
			await tick();
			expect(div.classList.contains('opacity-0')).toBe(true);
			MockObserver.instances[0].notify(div, 'after');
			await tick();
			expect(div.classList.contains('opacity-50')).toBe(true);
			MockObserver.instances[0].notify(div);
			await tick();
			expect(div.classList.contains('opacity-100')).toBe(true);
			unmount();
			expect(MockObserver.instances[0].targets.size).toBe(0);
		});

		it('forwards state classes and the attachment to its child without a wrapper', async () => {
			const { container, unmount } = render(ViewFixture);
			const button = container.querySelector('button');
			expect(container.children).toHaveLength(1);
			expect(button?.classList.contains('opacity-100')).toBe(true);
			expect(button?.classList.contains('view-base')).toBe(true);
			expect(button?.id).toBe('custom-view');
			expect(button?.classList.contains('opacity-0')).toBe(false);
			expect(MockObserver.instances[0].rootMargin).toBe('0px 0px -10px 0px');
			expect(button && MockObserver.instances[0].targets.has(button)).toBe(true);
			if (!button) throw new Error('Expected button');
			MockObserver.instances[0].notify(button, 'before');
			await tick();
			expect(button.classList.contains('opacity-0')).toBe(true);
			expect(button.classList.contains('opacity-100')).toBe(false);
			MockObserver.instances[0].notify(button);
			await tick();
			expect(button.classList.contains('opacity-100')).toBe(true);
			expect(button.classList.contains('opacity-0')).toBe(false);
			unmount();
			expect(MockObserver.instances[0].targets.size).toBe(0);
		});

		it('shares observers and releases only the unmounted target', () => {
			const first = render(ViewFixture);
			const second = render(ViewFixture);
			const firstButton = first.container.querySelector('button');
			const secondButton = second.container.querySelector('button');
			expect(MockObserver.instances).toHaveLength(1);
			expect(MockObserver.instances[0].targets.size).toBe(2);
			first.unmount();
			expect(firstButton && MockObserver.instances[0].targets.has(firstButton)).toBe(false);
			expect(secondButton && MockObserver.instances[0].targets.has(secondButton)).toBe(true);
			second.unmount();
			expect(MockObserver.instances[0].targets.size).toBe(0);
		});

		it('shares equivalent margins but separates different thresholds and margins', () => {
			render(ViewFixture, { margin: { top: 0, bottom: '0%' }, threshold: 0 });
			render(ViewFixture, { margin: {}, threshold: 0 });
			render(ViewFixture, { margin: {}, threshold: 0.5 });
			render(ViewFixture, { margin: { bottom: -10 }, threshold: 0 });
			expect(MockObserver.instances).toHaveLength(3);
			expect(MockObserver.instances[0].targets.size).toBe(2);
		});

		it('does not disconnect other targets when one view completes', () => {
			const frames: FrameRequestCallback[] = [];
			vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
				frames.push(callback);
				return frames.length;
			});
			const first = render(ViewFixture, { once: true });
			const second = render(ViewFixture);
			const firstButton = first.container.querySelector('button');
			const secondButton = second.container.querySelector('button');
			expect(firstButton).not.toBeNull();
			expect(secondButton).not.toBeNull();
			if (!firstButton || !secondButton) return;
			const observer = MockObserver.instances[0];
			observer.notify(firstButton);
			frames.shift()?.(0);
			frames.shift()?.(0);
			expect(observer.targets.has(firstButton)).toBe(false);
			expect(observer.targets.has(secondButton)).toBe(true);
		});

		it('accepts conditional and nested class values for each state', async () => {
			const { container } = render(ViewFixture, {
				beforeView: ['opacity-0', { 'translate-y-4': true, 'scale-0': false }],
				afterView: ['opacity-50', false, ['-translate-y-4']]
			});
			const button = container.querySelector('button');
			if (!button) throw new Error('Expected button');
			MockObserver.instances[0].notify(button, 'before');
			await tick();
			expect(button.classList.contains('opacity-0')).toBe(true);
			expect(button.classList.contains('translate-y-4')).toBe(true);
			expect(button.classList.contains('scale-0')).toBe(false);
			expect(button.classList.contains('opacity-50')).toBe(false);
			MockObserver.instances[0].notify(button, 'after');
			await tick();
			expect(button.classList.contains('opacity-0')).toBe(false);
			expect(button.classList.contains('opacity-50')).toBe(true);
			expect(button.classList.contains('-translate-y-4')).toBe(true);
		});

		it('converts named margins to observer offsets', () => {
			render(ViewFixture, { margin: { top: 12, right: '2px', bottom: '-10%' } });
			expect(MockObserver.instances[0].rootMargin).toBe('12px 2px -10% 0px');
		});

		it('defaults to a half-visible threshold and 15% root margins', () => {
			render(ViewFixture, { defaults: true });
			expect(MockObserver.instances[0].rootMargin).toBe('-15% 0px -15% 0px');
			expect(MockObserver.instances[0].thresholds).toEqual([0.5]);
		});

		it('shares the default observer with matching explicit margins', () => {
			const first = render(ViewFixture, { defaults: true });
			const second = render(ViewFixture, { margin: { top: '-15%', bottom: '-15%' } });
			const original = MockObserver.instances[0];
			expect(original.targets.size).toBe(2);
			expect(MockObserver.instances).toHaveLength(1);
			first.unmount();
			expect(original.targets.size).toBe(1);
			second.unmount();
			expect(original.targets.size).toBe(0);
		});

		it('updates the observer when named margins change', async () => {
			const { rerender } = render(ViewFixture, { margin: { bottom: -10 } });
			const original = MockObserver.instances[0];
			await rerender({ margin: { top: '5%', bottom: -20 } });
			expect(original.targets.size).toBe(0);
			expect(MockObserver.instances.at(-1)?.rootMargin).toBe('5% 0px -20px 0px');
		});

		it('keeps other views observed when one changes its settings', async () => {
			const first = render(ViewFixture);
			const second = render(ViewFixture);
			const firstButton = first.container.querySelector('button');
			const secondButton = second.container.querySelector('button');
			const original = MockObserver.instances[0];
			await first.rerender({ margin: { bottom: -20 } });
			expect(firstButton && original.targets.has(firstButton)).toBe(false);
			expect(secondButton && original.targets.has(secondButton)).toBe(true);
			expect(firstButton && MockObserver.instances[1].targets.has(firstButton)).toBe(true);
		});

		it('stops observing after entry in once mode', () => {
			const frames: FrameRequestCallback[] = [];
			vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
				frames.push(callback);
				return frames.length;
			});
			const { container } = render(ViewFixture, { once: true });
			const button = container.querySelector('button');
			expect(button).not.toBeNull();
			if (!button) return;
			MockObserver.instances[0].notify(button);
			frames.shift()?.(0);
			frames.shift()?.(0);
			expect(MockObserver.instances[0].targets.size).toBe(0);
		});

		it('calls visibility callbacks for the initial state and subsequent changes only', () => {
			const calls: string[] = [];
			const { container } = render(View, {
				margin: { bottom: -10 },
				onViewChange: (inView) => calls.push(`change:${inView}`),
				onInView: () => calls.push('in'),
				onOutView: () => calls.push('out')
			});
			const target = container.querySelector('div');
			if (!target) throw new Error('Expected div');
			const observer = MockObserver.instances[0];
			observer.notify(target, 'partial');
			observer.notify(target, 'before');
			observer.notify(target);
			observer.notify(target);
			observer.notify(target, 'after');
			observer.notify(target);
			expect(calls).toEqual([
				'change:false',
				'out',
				'change:true',
				'in',
				'change:false',
				'out',
				'change:true',
				'in'
			]);
			expect(target.getAttributeNames()).not.toContain('onviewchange');
		});

		it('reports an initial intersection immediately and stops callbacks in once mode', () => {
			const frames: FrameRequestCallback[] = [];
			vi.stubGlobal('matchMedia', () => ({
				matches: true,
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			}));
			vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
				frames.push(callback);
				return frames.length;
			});
			const onViewChange = vi.fn();
			const onInView = vi.fn();
			const onOutView = vi.fn();
			const { container } = render(ViewFixture, {
				once: true,
				onViewChange,
				onInView,
				onOutView
			});
			const button = container.querySelector('button');
			if (!button) throw new Error('Expected button');
			const observer = MockObserver.instances[0];
			observer.notify(button);
			observer.notify(button, 'after');
			expect(onViewChange).toHaveBeenCalledExactlyOnceWith(true);
			expect(onInView).toHaveBeenCalledOnce();
			expect(onOutView).not.toHaveBeenCalled();
			expect(observer.targets.has(button)).toBe(false);
			expect(frames).toHaveLength(1);
		});

		it('cancels the initial reveal when the child unmounts', () => {
			vi.stubGlobal('requestAnimationFrame', () => 1);
			const cancel = vi.fn();
			vi.stubGlobal('cancelAnimationFrame', cancel);
			const { container, unmount } = render(ViewFixture);
			const button = container.querySelector('button');
			expect(button).not.toBeNull();
			if (!button) return;
			MockObserver.instances[0].notify(button);
			unmount();
			expect(cancel).toHaveBeenCalledWith(1);
		});

		it('reveals content when IntersectionObserver is unavailable', async () => {
			vi.stubGlobal('IntersectionObserver', undefined);
			const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
			const onViewChange = vi.fn();
			const { container } = render(ViewFixture, { onViewChange });
			await Promise.resolve();
			expect(container.querySelector('button')?.hasAttribute('data-view-state')).toBe(false);
			expect(warn).toHaveBeenCalledOnce();
			expect(onViewChange).not.toHaveBeenCalled();
			vi.restoreAllMocks();
		});

		it('reveals content and reports an invalid threshold', async () => {
			const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
			const { container } = render(ViewFixture, { threshold: 2 });
			await Promise.resolve();
			expect(container.querySelector('button')?.hasAttribute('data-view-state')).toBe(false);
			expect(warn).toHaveBeenCalledOnce();
			expect(MockObserver.instances).toHaveLength(0);
			vi.restoreAllMocks();
		});
	});

	afterEach(() => {
		document.body.replaceChildren();
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it('notifies later subscribers for an already observed element', async () => {
		const node = document.createElement('div');
		document.body.append(node);
		const first = vi.fn();
		const second = vi.fn();
		const stopFirst = observeView(node, '0px', 0, first);
		MockObserver.instances[0].notify(node);
		const stopSecond = observeView(node, '0px 0px 0px 0px', 0, second);
		await Promise.resolve();
		expect(first).toHaveBeenCalledOnce();
		expect(second).toHaveBeenCalledOnce();
		stopFirst();
		expect(MockObserver.instances[0].targets.has(node)).toBe(true);
		stopSecond();
		expect(MockObserver.instances[0].targets.size).toBe(0);
	});

	it('does not mask an invalid margin when a similar valid observer exists', () => {
		class ValidatingObserver extends MockObserver {
			constructor(
				callback: IntersectionObserverCallback,
				options?: IntersectionObserverInit
			) {
				if (options?.rootMargin === '1.px') throw new SyntaxError('Invalid margin');
				super(callback, options);
			}
		}
		vi.stubGlobal('IntersectionObserver', ValidatingObserver);
		const node = document.createElement('div');
		const stop = observeView(node, '1px', 0, () => {});
		expect(() => observeView(node, '1.px', 0, () => {})).toThrow('Invalid margin');
		stop();
	});
});
