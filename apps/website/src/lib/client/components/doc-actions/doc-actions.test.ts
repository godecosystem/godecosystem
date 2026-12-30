import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

import DocActions from './doc-actions.svelte';

const props = {
	github: 'https://github.com/godecosystem/godeco-commands',
	title: 'Commands',
	pagePath: '/base/docs/commands/installation',
	markdownPath: '/base/docs/commands/installation.md',
	source: '# Installation\n\nInstall the addon.'
};

afterEach(() => {
	vi.restoreAllMocks();
	Reflect.deleteProperty(navigator, 'clipboard');
});

describe('documentation actions', () => {
	it('copies the current Markdown and links to the repository', async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
		render(DocActions, { props });

		expect(screen.getByRole('link', { name: 'View Commands on GitHub' }).getAttribute('href'))
			.toBe(props.github);
		await fireEvent.click(screen.getByRole('button', { name: 'Copy Page' }));
		await waitFor(() => expect(writeText).toHaveBeenCalledWith(props.source));
		expect(screen.getByRole('button', { name: 'Copied!' })).toBeTruthy();
	});

	it('reports clipboard failures to the user', async () => {
		const writeText = vi.fn().mockRejectedValue(new Error('Permission denied'));
		const log = vi.spyOn(console, 'error').mockImplementation(() => {});
		Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
		render(DocActions, { props });

		await fireEvent.click(screen.getByRole('button', { name: 'Copy Page' }));
		expect((await screen.findByRole('alert')).textContent).toContain(
			'Could not copy. Check clipboard permissions and copy manually.'
		);
		expect(log).toHaveBeenCalled();
	});
});
