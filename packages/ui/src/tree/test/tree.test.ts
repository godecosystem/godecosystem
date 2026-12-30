import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { expect, it, vi } from 'vitest';

import Example from '../examples/example.svelte';
import ControlsFixture from './tree-controls.test-fixture.svelte';
import Fixture from './tree.test-fixture.svelte';

vi.mock('svelte/transition', async (importOriginal) => ({
	...(await importOriginal<typeof import('svelte/transition')>()),
	slide: () => ({ duration: 0 })
}));

function installMatchMedia() {
	vi.stubGlobal(
		'ResizeObserver',
		class {
			observe() {}
			disconnect() {}
		}
	);
	vi.stubGlobal(
		'matchMedia',
		vi.fn((query: string) => ({
			matches: false,
			media: query,
			onchange: null,
			addListener: vi.fn(),
			removeListener: vi.fn(),
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
			dispatchEvent: vi.fn()
		}))
	);
}

it('opens files and folders in the documentation example', async () => {
	installMatchMedia();
	render(Example);

	expect(screen.getByRole('treeitem', { name: 'button.svelte' })).not.toBeNull();
	expect(screen.getByRole('treeitem', { name: 'logo.svg' })).not.toBeNull();
	await fireEvent.click(screen.getByRole('treeitem', { name: 'button.svelte' }));
	expect(screen.getByText('Opened button.svelte')).not.toBeNull();
	const folder = screen.getByRole('treeitem', { name: 'src' });
	await fireEvent.click(folder);
	expect(folder.getAttribute('aria-expanded')).toBe('false');
});

it('renders a valid tree and toggles nested groups', async () => {
	installMatchMedia();
	render(Fixture);

	expect(screen.getByRole('tree', { name: 'Project files' })).not.toBeNull();
	const src = screen.getByRole('treeitem', { name: 'src' });
	const components = screen.getByRole('treeitem', { name: 'components' });
	expect(src.getAttribute('aria-expanded')).toBe('true');
	expect(components.getAttribute('aria-expanded')).toBe('false');

	await fireEvent.click(src);
	expect(src.getAttribute('aria-expanded')).toBe('false');
	expect(screen.queryByRole('treeitem', { name: 'app.ts' })).toBeNull();

	await fireEvent.click(src);
	const remountedComponents = screen.getByRole('treeitem', { name: 'components' });
	await fireEvent.click(remountedComponents);
	await waitFor(() => {
		expect(remountedComponents.getAttribute('aria-expanded')).toBe('true');
		expect(screen.getByRole('treeitem', { name: 'button.svelte' })).not.toBeNull();
	});
});

it('allows tree animations to be disabled', async () => {
	installMatchMedia();
	render(Fixture, { animate: false });
	await fireEvent.click(screen.getByRole('treeitem', { name: 'src' }));
	const content = document.getElementById('src-content');
	expect(content?.hasAttribute('data-tree-animation')).toBe(false);
});

it('does not observe layout when animation is disabled', async () => {
	installMatchMedia();
	const observe = vi.fn();
	vi.stubGlobal(
		'ResizeObserver',
		class {
			observe = observe;
			disconnect() {}
		}
	);
	render(Fixture, { animate: false });
	await fireEvent.click(screen.getByRole('treeitem', { name: 'src' }));
	await fireEvent.click(screen.getByRole('treeitem', { name: 'src' }));
	expect(observe).not.toHaveBeenCalled();
});

it('applies custom animation classes only when the group changes state', async () => {
	installMatchMedia();
	render(Fixture, { animationClass: 'data-[state=closed]:animate-pulse' });
	const content = document.getElementById('src-content');
	expect(content?.classList.contains('data-[state=closed]:animate-pulse')).toBe(false);
	await fireEvent.click(screen.getByRole('treeitem', { name: 'src' }));
	expect(content?.classList.contains('data-[state=closed]:animate-pulse')).toBe(true);
});

it('preserves the group completion callback', async () => {
	installMatchMedia();
	const onOpenChangeComplete = vi.fn();
	render(Fixture, { onOpenChangeComplete });
	await fireEvent.click(screen.getByRole('treeitem', { name: 'src' }));
	await waitFor(() => expect(onOpenChangeComplete).toHaveBeenLastCalledWith(false));
	await fireEvent.click(screen.getByRole('treeitem', { name: 'src' }));
	await waitFor(() => expect(onOpenChangeComplete).toHaveBeenLastCalledWith(true));
});

it('applies the press translation only to default button rows', () => {
	installMatchMedia();
	render(Fixture);
	expect(
		screen.getByRole('treeitem', { name: 'src' }).classList.contains('active:translate-y-px')
	).toBe(true);
	expect(
		screen.getByRole('treeitem', { name: 'app.ts' }).classList.contains('active:translate-y-px')
	).toBe(true);
});

it('does not apply the press translation to custom child rows', () => {
	installMatchMedia();
	render(ControlsFixture, { onControl: vi.fn() });
	expect(
		screen.getByRole('treeitem', { name: 'Jobs' }).classList.contains('active:translate-y-px')
	).toBe(false);
	expect(
		screen
			.getByRole('treeitem', { name: 'Engineer' })
			.classList.contains('active:translate-y-px')
	).toBe(false);
});

it('supports selection, disabled leaves, and keyboard navigation', async () => {
	installMatchMedia();
	render(Fixture);

	const app = screen.getByRole('treeitem', { name: 'app.ts' });
	await fireEvent.click(app);
	expect(app.getAttribute('aria-selected')).toBe('true');
	expect(screen.getByLabelText('Selected files').textContent).toBe('app');

	const readme = screen.getByRole('treeitem', { name: 'README.md' });
	await fireEvent.click(readme);
	expect(readme.getAttribute('aria-selected')).not.toBe('true');
	expect(screen.getByLabelText('Selected files').textContent).toBe('app');

	app.focus();
	await fireEvent.keyDown(app, { key: 'ArrowUp' });
	expect(document.activeElement).toBe(screen.getByRole('treeitem', { name: 'components' }));
});

it('keeps row controls out of the tab order and isolates their clicks', async () => {
	installMatchMedia();
	const onControl = vi.fn();
	render(ControlsFixture, { onControl });

	const jobs = screen.getByRole('treeitem', { name: 'Jobs' });
	const include = screen.getByRole('button', { name: 'Include jobs' });
	expect(include.getAttribute('tabindex')).toBe('-1');

	await fireEvent.click(include);
	expect(onControl).toHaveBeenCalledWith('include jobs');
	expect(jobs.getAttribute('aria-expanded')).toBe('true');

	await fireEvent.click(screen.getByRole('button', { name: 'Open engineer' }));
	expect(screen.getByLabelText('Opened rows').textContent).toBe('');

	await fireEvent.keyDown(include, { key: ' ' });
	expect(jobs.getAttribute('aria-expanded')).toBe('true');
});

it('moves between rows and their controls like a treegrid', async () => {
	installMatchMedia();
	render(ControlsFixture, { onControl: vi.fn() });

	const jobs = screen.getByRole('treeitem', { name: 'Jobs' });
	const control = (name: string) => screen.getByRole('button', { name });
	jobs.focus();

	await fireEvent.keyDown(jobs, { key: 'ArrowRight' });
	expect(document.activeElement).toBe(control('Include jobs'));
	await fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' });
	expect(document.activeElement).toBe(control('Open jobs'));
	await fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' });
	expect(document.activeElement).toBe(control('Open jobs'));

	await fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
	expect(document.activeElement).toBe(control('Open engineer'));
	expect(screen.getByRole('treeitem', { name: 'Engineer' }).getAttribute('tabindex')).toBe('0');
	await fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
	expect(document.activeElement).toBe(screen.getByRole('treeitem', { name: 'Designer' }));

	const engineer = screen.getByRole('treeitem', { name: 'Engineer' });
	engineer.focus();
	await fireEvent.keyDown(engineer, { key: 'ArrowRight' });
	await fireEvent.keyDown(document.activeElement!, { key: 'ArrowLeft' });
	expect(document.activeElement).toBe(engineer);

	const projects = screen.getByRole('treeitem', { name: 'Projects' });
	projects.focus();
	await fireEvent.keyDown(projects, { key: 'ArrowRight' });
	expect(projects.getAttribute('aria-expanded')).toBe('false');
	expect(document.activeElement).toBe(control('Include projects'));
	await fireEvent.keyDown(document.activeElement!, { key: 'ArrowLeft' });
	await fireEvent.keyDown(projects, { key: 'ArrowLeft' });
	expect(document.activeElement).toBe(projects);
	await fireEvent.keyDown(projects, { key: 'Enter' });
	expect(projects.getAttribute('aria-expanded')).toBe('true');
});

it('requires controls to be inside a row', async () => {
	const { default: Control } = await import('../tree-control.svelte');
	expect(() => render(Control, { child: (() => {}) as never })).toThrow(/Tree.Control/);
});
