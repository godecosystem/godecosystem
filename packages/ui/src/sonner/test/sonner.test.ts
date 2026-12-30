import { render, screen } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { toast, Toaster } from '../index';

describe('Sonner', () => {
	afterEach(() => {
		toast.dismiss();
		vi.unstubAllGlobals();
	});

	it('displays notifications with the configured theme', async () => {
		vi.stubGlobal(
			'matchMedia',
			vi.fn(() => ({
				matches: false,
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			}))
		);
		const { container } = render(Toaster, { theme: 'dark' });
		toast.success('Saved successfully');
		expect(await screen.findByText('Saved successfully')).not.toBeNull();
		expect(
			container.querySelector('[data-sonner-toaster]')?.getAttribute('data-sonner-theme')
		).toBe('dark');
	});
});
