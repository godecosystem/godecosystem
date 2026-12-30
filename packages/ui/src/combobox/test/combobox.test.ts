import { fireEvent, render, screen, waitFor, within } from '@testing-library/svelte';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';

import Example from '../examples/example.svelte';
import Fixture from './combobox.test-fixture.svelte';

beforeAll(() => {
	Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
		configurable: true,
		value: vi.fn()
	});
});

afterAll(() => {
	Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
});

it('selects a fruit from the documentation example', async () => {
	render(Example);
	await fireEvent.click(screen.getByRole('button', { name: 'Choose a fruit' }));
	await fireEvent.click(screen.getByRole('option', { name: 'Orange' }));
	expect(screen.getByRole('button', { name: 'Orange' })).not.toBeNull();
});

it('selects a single value and closes by default', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('button', { name: 'Single fruit' }));
	const list = screen.getByRole('listbox', { name: 'Fruit options' });
	expect(list.hasAttribute('aria-multiselectable')).toBe(false);
	expect(screen.getByRole('combobox', { name: 'Search fruit' }).getAttribute('data-slot')).toBe(
		'custom-fruit-search'
	);
	expect(within(list).getByRole('option', { name: 'Pear' }).getAttribute('data-slot')).toBe(
		'custom-fruit-item'
	);
	await fireEvent.click(within(list).getByRole('option', { name: 'Apple' }));
	expect(screen.getByTestId('single').textContent).toBe('apple');
	expect(screen.getByTestId('changes').textContent).toBe('1');
	expect(screen.getByTestId('closes').textContent).toBe('1');
	expect(screen.getByTestId('open').textContent).toBe('false');
	await waitFor(() =>
		expect(screen.queryByRole('dialog', { name: 'Single fruit choices' })).toBeNull()
	);
	await fireEvent.click(screen.getByRole('button', { name: 'Single fruit' }));
	expect(screen.getByRole('option', { name: 'Apple' }).getAttribute('aria-selected')).toBe(
		'true'
	);
	await fireEvent.click(screen.getByRole('option', { name: 'Apple' }));
	expect(screen.getByTestId('single').textContent).toBe('apple');
	expect(screen.getByTestId('changes').textContent).toBe('1');
});

it('toggles multiple values independently while staying open', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('button', { name: 'Multiple fruits' }));
	const list = screen.getByRole('listbox', { name: 'Fruit options' });
	expect(list.getAttribute('aria-multiselectable')).toBe('true');
	const apple = within(list).getByRole('option', { name: 'Apple' });
	const pear = within(list).getByRole('option', { name: 'Pear' });
	expect(apple.getAttribute('aria-selected')).toBe('true');
	expect(pear.getAttribute('aria-selected')).toBe('false');
	await fireEvent.pointerMove(pear);
	expect(apple.getAttribute('aria-selected')).toBe('true');
	expect(pear.getAttribute('aria-selected')).toBe('false');
	expect(apple.getAttribute('data-slot')).toBe('combobox-checkbox-item');
	expect(apple.firstElementChild?.tagName.toLowerCase()).toBe('svg');
	await fireEvent.click(pear);
	expect(screen.getByTestId('multiple').textContent).toBe('apple,pear');
	expect(pear.getAttribute('aria-selected')).toBe('true');
	expect(pear.lastElementChild?.tagName.toLowerCase()).toBe('svg');
	await fireEvent.click(apple);
	expect(screen.getByTestId('multiple').textContent).toBe('pear');
	expect(apple.getAttribute('aria-selected')).toBe('false');
	expect(screen.getByRole('dialog', { name: 'Multiple fruit choices' })).not.toBeNull();
	await fireEvent.click(within(list).getByRole('option', { name: 'Orange' }));
	await waitFor(() =>
		expect(screen.queryByRole('dialog', { name: 'Multiple fruit choices' })).toBeNull()
	);
});

it('reflects externally changed values and filters options', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('button', { name: 'Set multiple externally' }));
	await fireEvent.click(screen.getByRole('button', { name: 'Multiple fruits' }));
	expect(screen.getByRole('option', { name: 'Pear' }).getAttribute('aria-selected')).toBe('true');
	expect(screen.getByRole('option', { name: 'Apple' }).getAttribute('aria-selected')).toBe(
		'false'
	);
	await fireEvent.input(screen.getByRole('combobox', { name: 'Search fruits' }), {
		target: { value: 'nothing' }
	});
	await waitFor(() => expect(screen.getByText('No fruits found')).not.toBeNull());
	expect(screen.getByTestId('multiple').textContent).toBe('pear');
});

it('allows clearing a single selection when enabled', async () => {
	render(Fixture, { allowDeselect: true });
	await fireEvent.click(screen.getByRole('button', { name: 'Set single externally' }));
	await fireEvent.click(screen.getByRole('button', { name: 'Single fruit' }));
	expect(screen.getByRole('option', { name: 'Pear' }).getAttribute('aria-selected')).toBe('true');
	await fireEvent.click(screen.getByRole('option', { name: 'Pear' }));
	expect(screen.getByTestId('single').textContent).toBe('');
});

it('supports keyboard selection and ignores disabled options', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('button', { name: 'Single fruit' }));
	const input = screen.getByRole('combobox', { name: 'Search fruit' });
	const disabled = screen.getByRole('option', { name: 'Orange' });
	await fireEvent.click(disabled);
	expect(screen.getByTestId('single').textContent).toBe('');
	await fireEvent.keyDown(input, { key: 'Enter' });
	expect(screen.getByTestId('single').textContent).toBe('apple');
});
