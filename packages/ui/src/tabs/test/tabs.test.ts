import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, expect, it } from 'vitest';

import Fixture from './tabs.test-fixture.svelte';

afterEach(cleanup);

it('renders the indicator as decoration rather than an additional tab panel', () => {
	render(Fixture, { showIndicator: true });
	const indicator = document.querySelector('[data-slot="tabs-list-indicator"]');
	expect(indicator?.getAttribute('aria-hidden')).toBe('true');
	expect(indicator?.getAttribute('role')).toBeNull();
	expect(screen.getAllByRole('tabpanel')).toHaveLength(1);
	expect(screen.getByRole('tabpanel', { name: 'Blocks' }).textContent).toBe('Block palette');
});

it('shows the indicator only when requested and responds to prop changes', async () => {
	const { container, rerender } = render(Fixture);
	const indicator = () => container.querySelector('[data-slot="tabs-list-indicator"]');
	expect(indicator()).toBeNull();
	await rerender({ showIndicator: true });
	expect(indicator()?.parentElement?.getAttribute('data-slot')).toBe('tabs-list');
	await rerender({ showIndicator: false });
	expect(indicator()).toBeNull();
});

it('preserves manual keyboard activation and binds the selected tab value', async () => {
	render(Fixture);
	const blocks = screen.getByRole('tab', { name: 'Blocks' });
	const properties = screen.getByRole('tab', { name: 'Properties' });
	blocks.focus();
	await fireEvent.keyDown(blocks, { key: 'ArrowRight' });
	expect(document.activeElement).toBe(properties);
	expect(blocks.getAttribute('aria-selected')).toBe('true');
	await fireEvent.keyDown(properties, { key: 'Enter' });
	expect(screen.getByRole('tabpanel', { name: 'Properties' }).textContent).toBe(
		'Block properties'
	);
	expect(screen.getByLabelText('Selected tab').textContent).toBe('properties');
	expect(screen.getByRole('tab', { name: 'Page' })).toHaveProperty('disabled', true);
});
