import { describe, expect, it } from 'vitest';

import { getBasePath } from './env';

describe('site base path', () => {
	it('defaults to the root and accepts a non-root base path', () => {
		expect(getBasePath(undefined)).toBe('');
		expect(getBasePath('')).toBe('');
		expect(getBasePath('/docs')).toBe('/docs');
	});

	it('rejects paths without a leading slash or with a trailing slash', () => {
		for (const value of ['docs', '/', '/docs/']) {
			expect(() => getBasePath(value)).toThrow('SITE_BASE_PATH');
		}
	});
});
