import { fireEvent, render, screen } from '@testing-library/svelte';
import { expect, it, vi } from 'vitest';

import Example from '../examples/example.svelte';
import Fixture from './collapsible.test-fixture.svelte';

vi.mock('svelte/transition', async (importOriginal) => ({
	...(await importOriginal<typeof import('svelte/transition')>()),
	slide: () => ({ duration: 0 })
}));

it('opens the documentation example with a button', async () => {
	render(Example);
	await fireEvent.click(screen.getByRole('button', { name: 'Show details' }));
	expect(screen.getByRole('button', { name: 'Hide details' }).getAttribute('aria-expanded')).toBe(
		'true'
	);
	expect(
		screen.getByText('Everything you need to get started with your project.')
	).not.toBeNull();
});

it('opens and closes content through its trigger', async () => {
	render(Fixture);
	const trigger = screen.getByRole('button', { name: 'Toggle details' });
	expect(trigger.getAttribute('aria-expanded')).toBe('false');
	expect(screen.getByText('Details').getAttribute('hidden')).toBe('until-found');
	await fireEvent.click(trigger);
	expect(trigger.getAttribute('aria-expanded')).toBe('true');
	expect(screen.getByText('Details')).not.toBeNull();
	await fireEvent.click(trigger);
	expect(trigger.getAttribute('aria-expanded')).toBe('false');
});

it('forwards forceMount when hiddenUntilFound is disabled', () => {
	render(Fixture, { forceMount: true, hiddenUntilFound: false });
	expect(screen.getByText('Details').hasAttribute('hidden')).toBe(false);
});

it('lets hiddenUntilFound take precedence over forceMount', () => {
	render(Fixture, { forceMount: true });
	expect(screen.getByText('Details').getAttribute('hidden')).toBe('until-found');
});

it('replaces the default animation classes when customized', () => {
	render(Fixture, { animationClass: 'custom-animation' });
	const content = screen.getByText('Details');
	expect(content.classList.contains('custom-animation')).toBe(true);
	expect(content.classList.contains('data-[state=open]:animate-collapsible-down')).toBe(false);
});

it('keeps force-mounted custom content under the consumer’s visibility control', async () => {
	render(Fixture, { forceMount: true, hiddenUntilFound: false, customChild: true });
	const content = screen.getByText('Details');
	const trigger = screen.getByRole('button', { name: 'Toggle details' });
	expect(content.hasAttribute('hidden')).toBe(true);
	await fireEvent.click(trigger);
	expect(content.hasAttribute('hidden')).toBe(false);
	await fireEvent.click(trigger);
	expect(screen.getByText('Details')).toBe(content);
	expect(content.hasAttribute('hidden')).toBe(true);
});
