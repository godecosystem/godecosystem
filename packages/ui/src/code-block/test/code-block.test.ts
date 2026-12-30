import { Blob } from 'node:buffer';

import { getHighlightedLines } from '@repo/utils/code';
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { type CodeBlockLineToken, Line } from '../';
import Fixture from './code-block.test-fixture.svelte';

const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');

beforeEach(() => {
	// jsdom's Blob lacks the streaming API used by Shiki's WASM loader.
	vi.stubGlobal('Blob', Blob);
});

it('renders Shiki-highlighted Svelte as escaped, styled CodeBlock tokens', async () => {
	const source = '<h1>{greeting}</h1>';
	const lines = (await getHighlightedLines(source, 'svelte')) satisfies CodeBlockLineToken[][];
	const { container } = render(Line, { code: lines[0] });

	expect(container.querySelector('[data-slot="code-block-line-content"]')?.textContent).toBe(
		source
	);
	expect(container.querySelector('h1')).toBeNull();
	expect(container.querySelector('span[style*="color:"]')).not.toBeNull();
	expect(JSON.parse(JSON.stringify(lines))).toEqual(lines);
	expect(lines.flat().every((token) => token.style.includes('color:light-dark('))).toBe(true);
	expect(lines.flat().some((token) => token.style.includes('--shiki-'))).toBe(false);
	const lightLines = await getHighlightedLines(source, 'svelte', 'github-light-high-contrast');
	const darkLines = await getHighlightedLines(source, 'svelte', 'github-dark-high-contrast');
	const lightColor = lightLines[0]?.[0]?.style.match(/color:(#[\da-f]+)/i)?.[1];
	const darkColor = darkLines[0]?.[0]?.style.match(/color:(#[\da-f]+)/i)?.[1];
	expect(lightColor).toBeDefined();
	expect(darkColor).toBeDefined();
	expect(lines[0]?.[0]?.style).toContain(`color:light-dark(${lightColor}, ${darkColor})`);
	expect(darkLines.flat().map((token) => token.style)).not.toEqual(
		lightLines.flat().map((token) => token.style)
	);
	expect(darkLines.flat().every((token) => !token.style.includes('light-dark('))).toBe(true);
});

it('preserves font styles when a single theme is explicitly requested', async () => {
	const lines = await getHighlightedLines('// A comment', 'typescript', 'material-theme');
	expect(lines.flat().some((token) => token.style.includes('font-style:italic'))).toBe(true);
});

it('keeps default syntax and comment colors readable on card and hover surfaces', async () => {
	const lines = await getHighlightedLines(
		'<!-- A comment -->\n<View beforeView="opacity-0">{greeting}</View>',
		'svelte'
	);
	const luminance = (hex: string) => {
		const channels = [1, 3, 5].map((offset) => {
			const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
			return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
		});
		return channels.reduce(
			(sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index],
			0
		);
	};

	for (const { mode, backgrounds } of [
		{ mode: 'light', backgrounds: ['#f4f4f5', '#eeeeef'] },
		{ mode: 'dark', backgrounds: ['#18181b', '#202024'] }
	]) {
		for (const token of lines.flat().filter((token) => token.content.trim())) {
			const colors = token.style.match(/color:light-dark\((#[\da-f]{6}),\s*(#[\da-f]{6})\)/i);
			const color = colors?.[mode === 'light' ? 1 : 2];
			if (!color) throw new Error(`Missing ${mode} color for ${token.content}`);
			for (const background of backgrounds) {
				const foregroundLuminance = luminance(color);
				const backgroundLuminance = luminance(background);
				const ratio =
					(Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
					(Math.min(foregroundLuminance, backgroundLuminance) + 0.05);
				expect(ratio, `${mode}: ${token.content} on ${background}`).toBeGreaterThanOrEqual(
					4.5
				);
			}
		}
	}
});

it.each(['', '\n', "const greeting = 'hello';\n\nconsole.log(greeting);\n"])(
	'preserves source and blank lines when highlighting %j',
	async (source) => {
		const lines = await getHighlightedLines(source, 'ts');
		expect(lines).toHaveLength(source.split('\n').length);
		expect(lines.map((line) => line.map((token) => token.content).join('')).join('\n')).toBe(
			source
		);
	}
);

it('supports plain text and normalizes CRLF line endings', async () => {
	const lines = await getHighlightedLines('<div>\r\n\r\n</div>\r\n', 'text');
	expect(lines.map((line) => line.map((token) => token.content).join(''))).toEqual([
		'<div>',
		'',
		'</div>',
		''
	]);
});

it('rejects unsupported languages instead of returning unhighlighted code', async () => {
	// @ts-expect-error Exercise invalid input from an untyped caller.
	await expect(getHighlightedLines('code', 'not-a-language')).rejects.toThrow();
});

afterEach(() => {
	vi.unstubAllGlobals();
	if (originalClipboard) Object.defineProperty(navigator, 'clipboard', originalClipboard);
	else Reflect.deleteProperty(navigator, 'clipboard');
});

it('renders code and blank lines, and toggles wrapping', async () => {
	const { container } = render(Fixture);
	const pre = container.querySelector('pre');
	expect(pre?.getAttribute('aria-labelledby')).toBe('filename');
	expect(pre?.hasAttribute('data-numbered')).toBe(true);
	expect(pre?.getAttribute('style')).toContain('counter-reset: line 41');
	const lines = container.querySelectorAll('[data-slot="code-block-line"]');
	expect(lines).toHaveLength(3);
	expect(lines[0]?.querySelector('.keyword')?.textContent).toBe('const');
	expect(lines[1]?.textContent?.trim()).toBe('');
	expect(lines[1]?.textContent).toContain('\n');
	expect(lines[2]?.getAttribute('data-variant')).toBe('added');
	await fireEvent.click(screen.getByRole('button', { name: 'Wrap code' }));
	expect(pre?.hasAttribute('data-wrap')).toBe(true);
	expect(screen.getByRole('button', { name: 'Wrap code' }).getAttribute('aria-pressed')).toBe(
		'true'
	);
});

it('copies the exact source and reports clipboard failures', async () => {
	const writeText = vi
		.fn()
		.mockResolvedValueOnce(undefined)
		.mockRejectedValueOnce(new Error('Permission denied'));
	Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
	render(Fixture);
	const copy = screen.getByRole('button', { name: 'Copy code' });
	await fireEvent.click(copy);
	await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Copied!'));
	expect(writeText).toHaveBeenCalledWith('const x = 1;\n\nconsole.log(x);');
	await fireEvent.click(copy);
	await waitFor(() =>
		expect(screen.getByRole('status').textContent).toBe('Copy failed: Permission denied')
	);
});

it('resets the copied state after the timeout and allows another copy', async () => {
	const writeText = vi.fn().mockResolvedValue(undefined);
	Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
	render(Fixture, { timeout: 100 });
	const copy = screen.getByRole('button', { name: 'Copy code' });

	await fireEvent.click(copy);
	await waitFor(() => expect(copy.querySelector('.lucide-check')).not.toBeNull());
	await fireEvent.click(copy);
	expect(writeText).toHaveBeenCalledTimes(2);
	await waitFor(() => expect(copy.querySelector('.lucide-copy')).not.toBeNull());
	expect(screen.getByRole('status').textContent).toBe('');
});

it('respects a caller that cancels the copy', async () => {
	const writeText = vi.fn().mockResolvedValue(undefined);
	Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
	render(Fixture, { oncopyclick: (event) => event.preventDefault() });
	await fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));
	expect(writeText).not.toHaveBeenCalled();
});
