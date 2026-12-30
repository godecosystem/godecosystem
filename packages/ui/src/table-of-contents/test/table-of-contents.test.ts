import { render, screen, waitFor } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { TOCContext } from '../index';
import Fixture from './table-of-contents.test-fixture.svelte';

afterEach(() => {
	window.history.replaceState(null, '', '/');
	vi.unstubAllGlobals();
});

describe('TableOfContents', () => {
	it('passes the live context to onInit without rerunning it on context changes', async () => {
		const onInit = vi.fn((toc: TOCContext) => {
			void toc.activeKey;
		});
		const { rerender } = render(Fixture, { onInit });
		const toc = onInit.mock.calls[0]?.[0];
		expect(toc?.activeKey).toBe('overview');

		window.history.replaceState(null, '', '/#reference');
		window.dispatchEvent(new HashChangeEvent('hashchange'));
		await waitFor(() => expect(toc?.activeKey).toBe('reference'));
		expect(onInit).toHaveBeenCalledOnce();

		const nextOnInit = vi.fn<(toc: TOCContext) => void>();
		await rerender({ onInit: nextOnInit });
		expect(nextOnInit).toHaveBeenCalledExactlyOnceWith(toc);
	});

	it('normalizes heading depth and follows an encoded fragment with ancestor highlighting', async () => {
		window.history.replaceState(null, '', '/#install%20guide');
		render(Fixture);
		const current = screen.getByRole('link', { name: 'Install guide' });
		await waitFor(() => expect(current.getAttribute('aria-current')).toBe('location'));
		expect(current.getAttribute('href')).toBe('#install%20guide');
		expect(current.getAttribute('data-level')).toBe('2');
		expect(
			screen.getByRole('link', { name: 'Overview' }).hasAttribute('data-active-parent')
		).toBe(true);
		expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('50');

		window.history.replaceState(null, '', '/#reference');
		window.dispatchEvent(new HashChangeEvent('hashchange'));
		await waitFor(() =>
			expect(
				screen.getByRole('link', { name: 'Reference' }).getAttribute('aria-current')
			).toBe('location')
		);
		expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('100');
	});

	it('replaces seeds with eligible article headings and disconnects observers on unmount', async () => {
		const disconnect = vi.fn();
		vi.stubGlobal(
			'IntersectionObserver',
			class {
				observe = vi.fn();
				disconnect = disconnect;
			}
		);
		const { unmount } = render(Fixture, { live: true });
		await waitFor(() =>
			expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual([
				'Article heading',
				'Article detail'
			])
		);
		expect(screen.queryByRole('link', { name: 'Overview' })).toBeNull();
		disconnect.mockClear();
		unmount();
		expect(disconnect).toHaveBeenCalled();
	});
});
