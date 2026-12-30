import { getPlatformShortcutLabel } from '@repo/utils/text';
import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => vi.unstubAllGlobals());

it.each([
	['Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Ctrl'],
	['Mozilla/5.0 (X11; Linux x86_64)', 'Ctrl'],
	['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', '⌘'],
	['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 'Ctrl']
])('labels the platform modifier for %s', (userAgent, expected) => {
	vi.stubGlobal('navigator', { userAgent });
	expect(getPlatformShortcutLabel()).toBe(expected);
});

it('defaults to Ctrl without a browser navigator', () => {
	vi.stubGlobal('navigator', undefined);
	expect(getPlatformShortcutLabel()).toBe('Ctrl');
});
