import { expect, test } from 'playwright/test';

test('renders active-route SEO metadata in the server response', async ({ request, baseURL }) => {
	const response = await request.get('/');
	expect(response.ok()).toBe(true);

	const html = await response.text();
	expect(html.match(/<title>/g)).toHaveLength(1);
	expect(html).toContain('<title>Home | SvelteKit Turborepo Starter</title>');
	expect(html.match(/name="description"/g)).toHaveLength(1);
	expect(html).toContain('content="A clean starting point for your next web application."');
	expect(html).toContain(`<link rel="canonical" href="${baseURL}/"`);
	expect(html).toContain('property="og:site_name" content="SvelteKit Turborepo Starter"');

	const example = await request.get('/features/view');
	expect(example.ok()).toBe(true);
	const exampleHtml = await example.text();
	expect(exampleHtml).toContain('<title>View transitions | SvelteKit Turborepo Starter</title>');
	expect(exampleHtml).toContain(
		'content="Explore scroll-triggered transitions with the View component."'
	);
	expect(exampleHtml).toContain(`<link rel="canonical" href="${baseURL}/features/view"`);
});
