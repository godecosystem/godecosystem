import * as codeGroup from '@repo/ui/code-group';
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, describe, expect, it } from 'vitest';

import Fixture from './code-group.test-fixture.svelte';

afterEach(() => {
	cleanup();
	window.localStorage.removeItem('code-group-test');
	document.cookie = 'code-group-test=; Path=/; Max-Age=0';
});

describe('CodeGroup', () => {
	it('exports its compound components', () => {
		expect(codeGroup.CodeGroup).toBe(codeGroup.Root);
		expect(codeGroup.CodeGroupList).toBe(codeGroup.List);
		expect(codeGroup.CodeGroupTrigger).toBe(codeGroup.Trigger);
		expect(codeGroup.CodeGroupContent).toBe(codeGroup.Content);
		expect(codeGroup.CodeGroupIndicator).toBe(codeGroup.Indicator);
	});

	it('shows the indicator only when requested and responds to prop changes', async () => {
		const { container, rerender } = render(Fixture);
		const indicator = () => container.querySelector('[data-slot="code-group-indicator"]');
		expect(indicator()).toBeNull();
		await rerender({ showIndicator: true });
		expect(indicator()?.parentElement?.getAttribute('data-slot')).toBe('code-group-list');
		expect(indicator()?.getAttribute('aria-hidden')).toBe('true');
		expect(indicator()?.classList.contains('bg-background')).toBe(true);
		await rerender({ showIndicator: false });
		expect(indicator()).toBeNull();
	});

	it('supports a custom code-group indicator', () => {
		render(Fixture, { customIndicator: true });
		const indicator = screen.getByTestId('custom-indicator');
		expect(indicator.getAttribute('data-slot')).toBe('code-group-indicator');
		expect(indicator.classList.contains('bg-primary')).toBe(true);
		expect(indicator.classList.contains('bg-background')).toBe(false);
	});

	it('preserves automatic keyboard activation by default', async () => {
		render(Fixture);
		const typescript = screen.getByRole('tab', { name: 'TypeScript' });
		typescript.focus();
		await fireEvent.keyDown(typescript, { key: 'ArrowRight' });
		expect(screen.getByRole('tab', { name: 'JavaScript' }).getAttribute('aria-selected')).toBe(
			'true'
		);
	});

	it('switches code-block content with the selected language', async () => {
		render(Fixture);

		expect(screen.getByRole('tabpanel', { name: 'TypeScript' }).textContent).toContain(
			"const greeting: string = 'Hello';"
		);
		await fireEvent.click(screen.getByRole('tab', { name: 'JavaScript' }));
		expect(screen.getByRole('tabpanel', { name: 'JavaScript' }).textContent).toContain(
			"const greeting = 'Hello';"
		);
		expect(screen.getByRole('tab', { name: 'JavaScript' }).getAttribute('aria-selected')).toBe(
			'true'
		);
	});

	it.each(['localStorage', 'cookie'] as const)(
		'restores and persists the selected value with %s',
		async (storage) => {
			if (storage === 'localStorage') {
				window.localStorage.setItem('code-group-test', 'javascript');
			} else {
				document.cookie = 'code-group-test=javascript; Path=/';
			}

			render(Fixture, { storage });
			expect(screen.getByRole('tabpanel', { name: 'JavaScript' })).not.toBeNull();
			await fireEvent.click(screen.getByRole('tab', { name: 'TypeScript' }));
			expect(
				storage === 'localStorage'
					? window.localStorage.getItem('code-group-test')
					: document.cookie
			).toContain('typescript');
		}
	);

	it('does not persist the selected value by default', async () => {
		render(Fixture);
		await fireEvent.click(screen.getByRole('tab', { name: 'JavaScript' }));

		expect(window.localStorage.getItem('code-group-test')).toBeNull();
		expect(document.cookie).not.toContain('code-group-test=');
	});
});
