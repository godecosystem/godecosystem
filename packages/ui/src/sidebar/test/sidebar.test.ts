import * as sidebar from '@repo/ui/sidebar';
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import Example from '../examples/example.svelte';
import CustomTriggerFixture from './sidebar-custom-trigger.test-fixture.svelte';
import SectionsFixture from './sidebar-sections.test-fixture.svelte';
import TriggerFixture from './sidebar-trigger.test-fixture.svelte';
import UngroupedFixture from './sidebar-ungrouped.test-fixture.svelte';
import Fixture from './sidebar.test-fixture.svelte';

const originalAnimate = Object.getOwnPropertyDescriptor(Element.prototype, 'animate');

beforeAll(() => {
	vi.stubGlobal(
		'ResizeObserver',
		class {
			observe() {}
			unobserve() {}
			disconnect() {}
		}
	);
	Object.defineProperty(Element.prototype, 'animate', {
		configurable: true,
		value: () => {
			const animation = { onfinish: () => {}, cancel: () => {} };
			queueMicrotask(() => animation.onfinish());
			return animation;
		}
	});
});

afterAll(() => {
	vi.unstubAllGlobals();
	if (originalAnimate) Object.defineProperty(Element.prototype, 'animate', originalAnimate);
	else Reflect.deleteProperty(Element.prototype, 'animate');
});

afterEach(() => {
	window.localStorage.removeItem('sidebar-test');
	document.cookie = 'sidebar-test=; Path=/; Max-Age=0';
});

describe('Sidebar', () => {
	it('keeps icon navigation available in the collapsed documentation example', async () => {
		const { container } = render(Example);
		const home = screen.getByRole('button', { name: 'Home' });
		expect(home.querySelector('svg')).not.toBeNull();
		await fireEvent.click(screen.getByRole('button', { name: 'Close Sidebar' }));
		expect(container.querySelector('aside')?.getAttribute('data-open')).toBe('false');
		expect(
			screen.getByRole('button', { name: 'Projects' }).querySelector('svg')
		).not.toBeNull();
	});

	it('exports its components and variant helpers', () => {
		expect(sidebar.Sidebar).toBe(sidebar.Root);
		expect(sidebar.SidebarMenuButton).toBe(sidebar.MenuButton);
		expect(sidebar.sidebarMenuButtonVariants()).toContain('flex');
		expect(sidebar.sidebarSectionVariants().surface()).toContain('bg-background');
	});

	it('renders composition, merges classes and collapses groups', async () => {
		const { container } = render(Fixture);
		const aside = container.querySelector('aside');
		expect(aside?.getAttribute('data-side')).toBe('right');
		expect(aside?.classList.contains('border-l-4')).toBe(true);
		for (const slot of ['sidebar-header', 'sidebar-content', 'sidebar-footer']) {
			expect(container.querySelector(`[data-slot="${slot}"]`)?.tagName).toBe('DIV');
		}
		expect(screen.getByText('Header')).not.toBeNull();
		expect(screen.getByText('Footer')).not.toBeNull();
		const label = screen.getByRole('button', { name: 'Navigation' });
		expect(label.classList.contains('custom-label')).toBe(true);
		expect(label.classList.contains('pb-4')).toBe(true);
		expect(label.classList.contains('pb-2')).toBe(false);
		const home = screen.getByRole('button', { name: 'Home' });
		expect(home.getAttribute('type')).toBe('button');
		expect(home.getAttribute('data-active')).toBe('true');
		expect(screen.getByRole('link', { name: 'About' }).getAttribute('href')).toBe('/about');
		const documentsToggle = screen.getByRole('button', { name: 'Documents' });
		const documentsGroup = documentsToggle.closest('[data-slot="sidebar-group"]');
		expect(documentsGroup?.querySelectorAll('[data-slot="collapsible-content"]')).toHaveLength(
			1
		);
		expect(documentsGroup?.querySelectorAll('ul')).toHaveLength(3);
		expect(documentsGroup?.querySelector('[data-testid="single-menu"]')).not.toBeNull();
		await fireEvent.click(label);
		expect(label.getAttribute('aria-expanded')).toBe('false');
		await waitFor(() => expect(screen.queryByRole('button', { name: 'Home' })).toBeNull());
		await fireEvent.click(documentsToggle);
		expect(documentsToggle.getAttribute('aria-expanded')).toBe('false');
		await waitFor(() => expect(screen.queryByRole('button', { name: 'Resumes' })).toBeNull());
	});

	it('renders section children inside custom elements and forwards section props', () => {
		const { container } = render(SectionsFixture);

		for (const [label, id, slot, customClass, content] of [
			[
				'Overview navigation',
				'overview',
				'sidebar-header',
				'custom-header',
				'Overview links'
			],
			['Main navigation', 'main', 'sidebar-content', 'custom-content', 'Main links'],
			['Settings navigation', 'settings', 'sidebar-footer', 'custom-footer', 'Settings links']
		]) {
			const navigation = screen.getByRole('navigation', { name: label });
			expect(navigation.tagName).toBe('NAV');
			expect(navigation.id).toBe(id);
			expect(navigation.getAttribute('data-slot')).toBe(slot);
			expect(navigation.classList.contains(customClass)).toBe(true);
			expect(navigation.textContent).toContain(content);
		}

		expect(container.querySelectorAll('nav')).toHaveLength(3);
	});

	it('renders menus and labels without a group or in a non-collapsible group', () => {
		const { container } = render(UngroupedFixture);
		expect(screen.getByText('Ungrouped').tagName).toBe('DIV');
		expect(screen.getByText('Static group').tagName).toBe('DIV');
		expect(screen.getByText('Standalone label').tagName).toBe('DIV');
		expect(screen.getByText('Standalone item').closest('ul')).not.toBeNull();
		expect(screen.getByRole('button', { name: 'Home' })).not.toBeNull();
		expect(screen.getByRole('button', { name: 'About' })).not.toBeNull();
		expect(container.querySelectorAll('[data-slot="sidebar-menu"]')).toHaveLength(3);
		expect(container.querySelector('[data-slot="collapsible-content"]')).toBeNull();
	});

	it('toggles with the trigger and keyboard shortcut', async () => {
		const { container } = render(Fixture);
		const aside = container.querySelector('aside');
		await fireEvent.click(screen.getByRole('button', { name: 'Close Sidebar' }));
		expect(aside?.getAttribute('data-open')).toBe('false');
		await fireEvent.keyDown(window, { key: '\\', ctrlKey: true });
		expect(aside?.getAttribute('data-open')).toBe('true');
		await fireEvent.keyDown(window, { key: '\\', metaKey: true });
		expect(aside?.getAttribute('data-open')).toBe('false');
	});

	it('can leave the keyboard shortcut to app-level registration', async () => {
		const { container } = render(Fixture, { keyboardShortcuts: false });
		const event = await fireEvent.keyDown(window, { key: '\\', ctrlKey: true });

		expect(event).toBe(true);
		expect(container.querySelector('aside')?.getAttribute('data-open')).toBe('true');
	});

	it.each([{ ctrlKey: true }, { metaKey: true }])(
		'leaves the bold shortcut available without toggling the sidebar (%j)',
		async (modifier) => {
			const { container } = render(Fixture);
			const unhandled = await fireEvent.keyDown(window, { key: 'b', ...modifier });
			expect(unhandled).toBe(true);
			expect(container.querySelector('aside')?.getAttribute('data-open')).toBe('true');
		}
	);

	it('ignores shortcut events already handled by a descendant', async () => {
		const { container } = render(Fixture);
		const target = screen.getByRole('button', { name: 'Home' });
		target.addEventListener('keydown', (event) => event.preventDefault(), { once: true });
		await fireEvent.keyDown(target, { key: '\\', ctrlKey: true });
		expect(container.querySelector('aside')?.getAttribute('data-open')).toBe('true');
	});

	it.each([
		{ key: '\\' },
		{ key: '\\', ctrlKey: true, shiftKey: true },
		{ key: '\\', metaKey: true, altKey: true }
	])('ignores nonmatching shortcut modifiers (%j)', async (event) => {
		const { container } = render(Fixture);
		const unhandled = await fireEvent.keyDown(window, event);
		expect(unhandled).toBe(true);
		expect(container.querySelector('aside')?.getAttribute('data-open')).toBe('true');
	});

	it('customizes trigger button props and reacts to sidebar state in the tooltip', async () => {
		const onclick = vi.fn();
		const { container } = render(TriggerFixture, { onclick });
		const trigger = screen.getByRole('button', { name: 'Close Sidebar' });
		expect(trigger.getAttribute('type')).toBe('button');
		expect(trigger.getAttribute('data-testid')).toBe('custom-trigger');
		expect(trigger.classList.contains('custom-trigger')).toBe(true);
		expect(trigger.classList.contains('size-7')).toBe(true);
		expect(trigger.classList.contains('bg-card')).toBe(true);
		expect(trigger.classList.contains('size-9')).toBe(false);
		expect(trigger.classList.contains('[&_svg]:size-3.5')).toBe(true);
		expect(trigger.classList.contains('[&_svg]:size-4')).toBe(false);
		expect(trigger.querySelector('svg.lucide-panel-left-close')).not.toBeNull();
		expect(trigger.textContent).not.toContain('Collapse Sidebar');
		await fireEvent.focus(trigger);
		expect(
			(await screen.findByText('Collapse Sidebar')).closest('[data-slot="tooltip-content"]')
		).not.toBeNull();
		await fireEvent.click(trigger);
		expect(onclick).toHaveBeenCalledOnce();
		expect(container.querySelector('aside')?.getAttribute('data-open')).toBe('false');
		expect(trigger.getAttribute('aria-label')).toBe('Open Sidebar');
		expect(trigger.querySelector('svg.lucide-panel-left-open')).not.toBeNull();
		expect(
			(await screen.findByText('Expand Sidebar')).closest('[data-slot="tooltip-content"]')
		).not.toBeNull();
	});

	it('does not toggle or call the click handler on a disabled customized trigger', async () => {
		const onclick = vi.fn();
		const { container } = render(TriggerFixture, { disabled: true, onclick });
		const trigger = screen.getByRole('button', { name: 'Close Sidebar' });
		expect(trigger.hasAttribute('disabled')).toBe(true);
		trigger.click();
		expect(onclick).not.toHaveBeenCalled();
		expect(container.querySelector('aside')?.getAttribute('data-open')).toBe('true');
	});

	it('forwards trigger props and reactive state to a custom button', async () => {
		const onclick = vi.fn();
		const { container } = render(CustomTriggerFixture, { onclick });
		const button = screen.getByRole('button', { name: 'Close Sidebar' });
		expect(button.textContent).toBe('Collapse');
		expect(button.classList.contains('bg-card')).toBe(true);
		expect(button.classList.contains('h-7')).toBe(true);
		await fireEvent.focus(button);
		expect(
			(await screen.findByText('Collapse Sidebar')).closest('[data-slot="tooltip-content"]')
		).not.toBeNull();
		await fireEvent.click(button);
		expect(onclick).toHaveBeenCalledOnce();
		expect(container.querySelector('aside')?.getAttribute('data-open')).toBe('false');
		expect(button.textContent).toBe('Expand');
		expect(button.getAttribute('aria-label')).toBe('Open Sidebar');
		expect(
			(await screen.findByText('Expand Sidebar')).closest('[data-slot="tooltip-content"]')
		).not.toBeNull();
	});

	it('forwards disabled state to a custom button', () => {
		const onclick = vi.fn();
		const { container } = render(CustomTriggerFixture, { disabled: true, onclick });
		const button = screen.getByRole('button', { name: 'Close Sidebar' });
		expect(button.hasAttribute('disabled')).toBe(true);
		button.click();
		expect(onclick).not.toHaveBeenCalled();
		expect(container.querySelector('aside')?.getAttribute('data-open')).toBe('true');
	});

	it('does not toggle when collapsing is disabled', async () => {
		const { container } = render(Fixture, { collapsible: false });
		await fireEvent.click(screen.getByRole('button', { name: 'Close Sidebar' }));
		await fireEvent.keyDown(window, { key: '\\', ctrlKey: true });
		expect(container.querySelector('aside')?.getAttribute('data-open')).toBe('true');
	});

	it.each(['localStorage', 'cookie'] as const)(
		'restores and persists %s state',
		async (storage) => {
			if (storage === 'localStorage') window.localStorage.setItem('sidebar-test', 'false');
			else document.cookie = 'sidebar-test=false; Path=/';
			const { container } = render(Fixture, { storage, storageKey: 'sidebar-test' });
			expect(container.querySelector('aside')?.getAttribute('data-open')).toBe('false');
			await fireEvent.click(screen.getByRole('button', { name: 'Open Sidebar' }));
			expect(container.querySelector('aside')?.getAttribute('data-open')).toBe('true');
			expect(
				storage === 'localStorage'
					? window.localStorage.getItem('sidebar-test')
					: document.cookie
			).toContain('true');
		}
	);
});
