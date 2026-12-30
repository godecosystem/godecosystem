import { CopyButton, CopyButtonTooltip } from '@repo/ui/copy-button';
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { afterEach, expect, it, vi } from 'vitest';

const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');

afterEach(() => {
	if (originalClipboard) Object.defineProperty(navigator, 'clipboard', originalClipboard);
	else Reflect.deleteProperty(navigator, 'clipboard');
	vi.restoreAllMocks();
});

it('copies with the default tooltip trigger and resets the indicator', async () => {
	const writeText = vi.fn().mockResolvedValue(undefined);
	Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
	render(CopyButtonTooltip, { content: 'Example', timeout: 100 });
	const button = screen.getByRole('button', { name: 'Copy to clipboard' });

	await fireEvent.click(button);
	await waitFor(() => expect(button.querySelector('.lucide-check')).not.toBeNull());
	expect(writeText).toHaveBeenCalledWith('Example');
	await waitFor(() => expect(button.querySelector('.lucide-copy')).not.toBeNull());
});

it('announces clipboard failures accessibly', async () => {
	const writeText = vi.fn().mockRejectedValue(new Error('Permission denied'));
	Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
	vi.spyOn(console, 'error').mockImplementation(() => {});
	render(CopyButton, { content: 'Example' });

	await fireEvent.click(screen.getByRole('button', { name: 'Copy' }));

	const button = await screen.findByRole('button', {
		name: 'Could not copy. Check clipboard permissions and copy manually.'
	});
	expect(button.querySelector('.lucide-x')).not.toBeNull();
	expect(writeText).toHaveBeenCalledWith('Example');
});
