import { fireEvent, render, screen } from '@testing-library/svelte';
import { expect, it } from 'vitest';

import Example from '../examples/example.svelte';
import Fixture from './dropdown-menu.test-fixture.svelte';

it('opens the documentation example using a button', async () => {
	render(Example);
	await fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
	expect(screen.getByRole('menuitem', { name: 'Edit profile' })).not.toBeNull();
});

it('opens the menu and displays its action items', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('button', { name: 'Open actions' }));

	expect(screen.getByRole('menuitem', { name: 'Rename' })).not.toBeNull();
	const link = screen.getByRole('menuitem', { name: 'External link' });
	expect(link.getAttribute('href')).toBe('https://example.com');
	expect(link.getAttribute('target')).toBe('_blank');
	expect(link.getAttribute('rel')).toBe('noopener noreferrer');
	const menu = screen.getByTestId('menu-content');
	expect(menu.getAttribute('role')).toBe('menu');
	expect(menu.classList.contains('overflow-y-auto')).toBe(true);
	expect(menu.querySelector('[data-slot="dropdown-menu-header"]')?.textContent).toBe('Actions');
	expect(
		menu.querySelector('[data-slot="dropdown-menu-header"]')?.classList.contains('sticky')
	).toBe(false);
	expect(menu.querySelector('[data-slot="dropdown-menu-footer"]')?.textContent).toContain(
		'Delete'
	);
	expect(
		menu.querySelector('[data-slot="dropdown-menu-footer"]')?.classList.contains('sticky')
	).toBe(false);
});

it('opens a submenu with the keyboard', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('button', { name: 'Open actions' }));
	const trigger = screen.getByRole('menuitem', { name: 'More' });
	trigger.focus();
	await fireEvent.keyDown(trigger, { key: 'ArrowRight' });

	const submenu = await screen.findByTestId('submenu-content');
	expect(submenu.getAttribute('role')).toBe('menu');
	expect(submenu.classList.contains('overflow-y-auto')).toBe(true);
	expect(screen.getByRole('menuitem', { name: 'Duplicate' })).not.toBeNull();
});
