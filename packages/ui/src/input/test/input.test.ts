import { Input, InputNumber } from '@repo/ui/input';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';

import NumberFixture from './input-number.test-fixture.svelte';
import PasswordFixture from './input-password.test-fixture.svelte';
import SearchFixture from './input-search.test-fixture.svelte';

describe('Input', () => {
	it('forwards native attributes and updates its bindable value', async () => {
		render(Input, { 'aria-label': 'Name', placeholder: 'Your name' });
		const input = screen.getByRole('textbox', { name: 'Name' });

		expect(input.getAttribute('placeholder')).toBe('Your name');
		await fireEvent.input(input, { target: { value: 'Ada' } });
		expect(input).toHaveProperty('value', 'Ada');
	});

	it('toggles password visibility accessibly', async () => {
		render(PasswordFixture);
		const input = screen.getByLabelText('Password');

		expect(input).toHaveProperty('type', 'password');
		await fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
		expect(input).toHaveProperty('type', 'text');
		expect(
			screen.getByRole('button', { name: 'Hide password' }).getAttribute('aria-pressed')
		).toBe('true');
	});

	it('clears the search input through its accessible control', async () => {
		render(SearchFixture);
		const input = screen.getByRole('searchbox', { name: 'Search' });

		expect(input).toHaveProperty('value', 'career');
		await fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
		expect(input).toHaveProperty('value', '');
	});

	it('steps a bound numeric value and emits input events within its bounds', async () => {
		render(NumberFixture);
		const input = screen.getByRole('spinbutton', { name: 'Amount' });
		const increase = screen.getByRole('button', { name: 'Increase value' });
		const decrease = screen.getByRole('button', { name: 'Decrease value' });
		await fireEvent.click(increase);
		expect(input).toHaveProperty('value', '1.5');
		expect(screen.getByTestId('number-value').textContent).toBe('1.5');
		expect(screen.getByTestId('number-events').textContent).toBe('1');
		expect(screen.getByTestId('number-changes').textContent).toBe('1');
		await fireEvent.click(increase);
		await fireEvent.click(increase);
		expect(input).toHaveProperty('value', '2');
		expect(screen.getByTestId('number-events').textContent).toBe('2');
		expect(screen.getByTestId('number-changes').textContent).toBe('2');
		await fireEvent.click(decrease);
		expect(screen.getByTestId('number-value').textContent).toBe('1.5');
		await fireEvent.input(input, { target: { value: '' } });
		await fireEvent.click(increase);
		expect(screen.getByTestId('number-value').textContent).toBe('0.5');
	});

	it.each([{ disabled: true }, { readonly: true }])(
		'disables both step controls when the input is %s',
		(props) => {
			render(InputNumber, { 'aria-label': 'Amount', value: 1, ...props });
			expect(screen.getByRole('button', { name: 'Increase value' })).toHaveProperty(
				'disabled',
				true
			);
			expect(screen.getByRole('button', { name: 'Decrease value' })).toHaveProperty(
				'disabled',
				true
			);
		}
	);

	it('repeats a held step and stops on release, cancellation, and unmount', async () => {
		const pointerCapture = vi
			.spyOn(Element.prototype, 'setPointerCapture')
			.mockImplementation(() => {});
		vi.useFakeTimers();
		try {
			const { unmount } = render(InputNumber, { 'aria-label': 'Amount', value: 10 });
			const input = screen.getByRole('spinbutton', { name: 'Amount' });
			const increase = screen.getByRole('button', { name: 'Increase value' });
			const decrease = screen.getByRole('button', { name: 'Decrease value' });
			expect(increase.tabIndex).toBe(-1);
			expect(decrease.tabIndex).toBe(-1);
			await fireEvent.pointerDown(increase, { button: 0, pointerId: 1 });
			expect(document.activeElement).toBe(input);
			expect(input).toHaveProperty('value', '11');
			await vi.advanceTimersByTimeAsync(560);
			expect(input).toHaveProperty('value', '14');
			await fireEvent.pointerUp(increase, { pointerId: 1 });
			await fireEvent.click(increase, { detail: 1 });
			await vi.advanceTimersByTimeAsync(500);
			expect(input).toHaveProperty('value', '14');
			await fireEvent.pointerDown(decrease, { button: 0, pointerId: 2 });
			await vi.advanceTimersByTimeAsync(400);
			expect(input).toHaveProperty('value', '12');
			await fireEvent.pointerCancel(decrease, { pointerId: 2 });
			await vi.advanceTimersByTimeAsync(500);
			expect(input).toHaveProperty('value', '12');
			await fireEvent.pointerDown(increase, { button: 0, pointerId: 3 });
			const onInput = vi.fn();
			input.addEventListener('input', onInput);
			unmount();
			await vi.advanceTimersByTimeAsync(600);
			expect(onInput).not.toHaveBeenCalled();
		} finally {
			pointerCapture.mockRestore();
			vi.useRealTimers();
		}
	});
});
