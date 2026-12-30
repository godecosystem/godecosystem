import { Search, SearchDialogLink } from '@repo/ui/search-dialog';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';

import Fixture from './search-dialog.test-fixture.svelte';

const originalAnimate = Object.getOwnPropertyDescriptor(Element.prototype, 'animate');

beforeAll(() => {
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
	if (originalAnimate) Object.defineProperty(Element.prototype, 'animate', originalAnimate);
	else Reflect.deleteProperty(Element.prototype, 'animate');
});

it('merges link classes while allowing consumers to override defaults', () => {
	render(SearchDialogLink, {
		href: '/custom',
		title: 'Custom link',
		class: 'px-6 bg-primary'
	});

	const link = screen.getByRole('link', { name: /Custom link/ });
	expect(link.classList.contains('px-6')).toBe(true);
	expect(link.classList.contains('bg-primary')).toBe(true);
	expect(link.classList.contains('px-3')).toBe(false);
	expect(link.classList.contains('bg-card')).toBe(false);
	expect(link.classList.contains('py-2')).toBe(true);
});

it('opens and filters grouped results through the exported dialog components', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('button', { name: /Search/ }));
	expect(screen.getByRole('dialog')).not.toBeNull();
	expect(screen.getByRole('treeitem', { name: /Settings/ })).not.toBeNull();

	await fireEvent.input(screen.getByRole('searchbox'), {
		target: { value: 'profile' }
	});
	expect(screen.getByRole('treeitem', { name: /Profile/ })).not.toBeNull();
	expect(screen.queryByRole('treeitem', { name: /Settings/ })).toBeNull();
});

it('uses tree-styled links and highlights titles and two-line descriptions', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('button', { name: /Search/ }));
	await fireEvent.input(screen.getByRole('searchbox'), {
		target: { value: 'profile' }
	});

	const result = screen.getByRole('treeitem', { name: /Profile/ });
	expect(result.tagName).toBe('A');
	expect(result.getAttribute('href')).toBe('/profile');
	expect(result.getAttribute('data-slot')).toBe('tree-button');
	expect(result.classList.contains('hover:bg-muted')).toBe(true);
	expect(result.parentElement?.classList.contains('mb-4')).toBe(true);
	expect(result.querySelector('[aria-hidden="true"]')?.textContent).toBe('P');
	expect(
		result
			.querySelector('[aria-hidden="true"]')
			?.classList.contains('size-[var(--tree-icon-size,1rem)]')
	).toBe(true);
	expect(result.getAttribute('class')).toContain('var(--tree-icon-size');
	expect(result.parentElement?.getAttribute('class')).toContain('var(--tree-level)');
	expect(result.querySelectorAll('mark')).toHaveLength(2);
	expect(result.querySelector('.line-clamp-2 mark')?.textContent).toBe('profile');
	const description = result.querySelector('.line-clamp-2');
	const header = description?.previousElementSibling;
	expect(header?.contains(result.querySelector('[aria-hidden="true"]'))).toBe(true);
	expect(header?.textContent).toContain('Profile');
});

it('adds space after direct items before nested groups', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('button', { name: /Search/ }));
	expect(
		screen
			.getByRole('treeitem', { name: /Browse documents/ })
			.parentElement?.classList.contains('mb-4')
	).toBe(false);
	expect(
		screen
			.getByRole('treeitem', { name: /Document reference/ })
			.parentElement?.classList.contains('mb-4')
	).toBe(true);
});

it('opens via the shortcut and passes the live search instance to onInit', async () => {
	const onInit = vi.fn<(search: Search) => void>();
	render(Fixture, { onInit });
	const search = onInit.mock.calls[0]?.[0];
	expect(search).toBeInstanceOf(Search);
	expect(search?.open).toBe(false);

	await fireEvent.keyDown(window, { key: 'k', ctrlKey: true });

	expect(screen.getByRole('dialog')).not.toBeNull();
	expect(search?.open).toBe(true);
});

it('can leave the keyboard shortcut to app-level registration', async () => {
	render(Fixture, { keyboardShortcuts: false });
	const event = await fireEvent.keyDown(window, { key: 'k', ctrlKey: true });

	expect(event).toBe(true);
	expect(screen.queryByRole('dialog')).toBeNull();
});

it('does not handle a shortcut already prevented by a descendant', async () => {
	render(Fixture);
	const trigger = screen.getByRole('button', { name: /Search/ });
	trigger.addEventListener('keydown', (event) => event.preventDefault(), {
		once: true
	});

	await fireEvent.keyDown(trigger, { key: 'k', ctrlKey: true });

	expect(screen.queryByRole('dialog')).toBeNull();
});

it('shows nested matches with their linked parent and supports keyboard navigation', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('button', { name: /Search/ }));
	const searchbox = screen.getByRole('searchbox');
	const resumes = screen.getByRole('treeitem', { name: /Manage resumes/ });
	const templates = screen.getAllByRole('treeitem', { name: /Templates/ });
	expect(templates.map((link) => link.getAttribute('href'))).toEqual([
		'/resumes/templates',
		'/cv/templates'
	]);
	expect(resumes.closest('[role="group"]')?.contains(templates[0])).toBe(true);

	await fireEvent.input(searchbox, { target: { value: 'Academic' } });
	expect(screen.getByRole('treeitem', { name: /Manage CVs/ }).getAttribute('href')).toBe('/cv');
	expect(screen.getByRole('treeitem', { name: /Templates/ }).getAttribute('href')).toBe(
		'/cv/templates'
	);
	expect(screen.queryByRole('treeitem', { name: /Manage resumes/ })).toBeNull();
	searchbox.focus();
	await fireEvent.keyDown(searchbox, { key: 'ArrowDown' });
	const documents = screen.getByRole('treeitem', { name: 'Documents' });
	expect(document.activeElement).toBe(documents);
	await fireEvent.keyDown(documents, { key: 'ArrowUp' });
	expect(document.activeElement).toBe(searchbox);
	await fireEvent.keyDown(searchbox, { key: 'ArrowDown' });
	await fireEvent.keyDown(documents, { key: 'ArrowDown' });
	const cvGroup = screen.getByRole('treeitem', { name: 'CVs' });
	expect(document.activeElement).toBe(cvGroup);
	await fireEvent.keyDown(cvGroup, { key: 'ArrowDown' });
	const cv = screen.getByRole('treeitem', { name: /Manage CVs/ });
	expect(document.activeElement).toBe(cv);
	await fireEvent.keyDown(cv, { key: 'ArrowDown' });
	expect(document.activeElement).toBe(screen.getByRole('treeitem', { name: /Templates/ }));
	const template = screen.getByRole('treeitem', { name: /Templates/ });
	const onClick = vi.fn((event: Event) => event.preventDefault());
	template.addEventListener('click', onClick);
	await fireEvent.keyDown(template, { key: 'Enter' });
	expect(onClick).toHaveBeenCalledOnce();
});

it('renders associated group actions in headings and supports keyboard navigation', async () => {
	render(Fixture, { headerActions: true });
	await fireEvent.click(screen.getByRole('button', { name: /Search/ }));
	const searchbox = screen.getByRole('searchbox');
	await fireEvent.input(searchbox, { target: { value: 'Academic' } });

	const cvGroup = screen.getByRole('treeitem', { name: 'CVs' });
	const viewAll = screen.getByRole('link', { name: 'View all CVs' });
	expect(viewAll.getAttribute('href')).toBe('/cv');
	viewAll.addEventListener('click', (event) => event.preventDefault());
	await fireEvent.click(viewAll);
	expect(cvGroup.getAttribute('aria-expanded')).toBe('true');
	expect(screen.queryByRole('link', { name: /^CVs/ })).toBeNull();
	searchbox.focus();
	await fireEvent.keyDown(searchbox, { key: 'ArrowDown' });
	const documents = screen.getByRole('treeitem', { name: 'Documents' });
	expect(document.activeElement).toBe(documents);
	await fireEvent.keyDown(documents, { key: 'ArrowDown' });
	expect(document.activeElement).toBe(cvGroup);
	await fireEvent.keyDown(cvGroup, { key: 'ArrowRight' });
	expect(document.activeElement).toBe(viewAll);
	await fireEvent.keyDown(viewAll, { key: 'ArrowDown' });
	expect(document.activeElement).toBe(screen.getByRole('treeitem', { name: /Templates/ }));
});

it('preserves collapsed browsing groups while reopening matches during search', async () => {
	render(Fixture);
	await fireEvent.click(screen.getByRole('button', { name: /Search/ }));
	const pages = screen.getByRole('treeitem', { name: 'Pages' });
	await fireEvent.click(pages);
	expect(pages.getAttribute('aria-expanded')).toBe('false');
	expect(screen.queryByRole('treeitem', { name: /Settings/ })).toBeNull();

	const searchbox = screen.getByRole('searchbox');
	await fireEvent.input(searchbox, { target: { value: 'profile' } });
	expect(screen.getByRole('treeitem', { name: 'Pages' }).getAttribute('aria-expanded')).toBe(
		'true'
	);
	expect(screen.getByRole('treeitem', { name: /Profile/ })).not.toBeNull();

	await fireEvent.input(searchbox, { target: { value: '' } });
	const restored = screen.getByRole('treeitem', { name: 'Pages' });
	expect(restored.getAttribute('aria-expanded')).toBe('false');
	await fireEvent.keyDown(restored, { key: 'Enter' });
	expect(restored.getAttribute('aria-expanded')).toBe('true');
	expect(screen.getByRole('treeitem', { name: /Settings/ })).not.toBeNull();
});
