import { describe, expect, it } from 'vitest';

import { findRoute } from './route-lookup';

describe('findRoute', () => {
	const routes = { '/': 'Home', '/test/[id]': 'Test', '/view-example': 'Example' };

	it('uses SvelteKit’s matched route ID for the current dynamic URL', () => {
		expect(findRoute(routes, '/test/42', '/test/42', '/(app)/test/[id]')).toBe('Test');
		expect(findRoute(routes, '/test/43', '/test/42', '/(app)/test/[id]')).toBeNull();
		expect(findRoute(routes, '/test/[id]', '/test/42', '/(app)/test/[id]')).toBe('Test');
	});

	it('handles route groups, base paths, and trailing slashes for the current page', () => {
		expect(findRoute(routes, '/base/test/42/', '/base/test/42/', '/(app)/test/[id]')).toBe(
			'Test'
		);
		expect(findRoute(routes, '/base/', '/base/', '/(app)')).toBe('Home');
		expect(findRoute(routes, '/base/missing', '/base/missing', null)).toBeNull();
	});

	it('prefers a concrete dynamic entry, including under a base path', () => {
		const entries = { ...routes, '/base/test/42': 'Forty-two', '/base/test/43': 'Forty-three' };
		expect(findRoute(entries, '/base/test/42', '/base/test/42', '/(app)/test/[id]')).toBe(
			'Forty-two'
		);
		expect(findRoute(entries, '/base/test/99', '/base/test/99', '/(app)/test/[id]')).toBe(
			'Test'
		);
		expect(findRoute(entries, '/base/test/43', '/base/test/42', '/(app)/test/[id]')).toBe(
			'Forty-three'
		);
	});
});
