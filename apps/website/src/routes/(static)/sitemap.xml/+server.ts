import { routeDefinitions } from '#lib/server/config/routes/routes.config.ts';
import { getAbsoluteSiteUrl } from '#lib/server/config/site-url.ts';
import { isSeoRoute } from '#lib/server/route-data/seo.ts';

import type { RequestHandler } from './$types';

export const prerender = true;

export const GET = (() => {
	const urls = Object.entries(routeDefinitions)
		.filter(([path, route]) =>
			isSeoRoute(path, route.access, 'devOnly' in route && route.devOnly)
		)
		.map(([path]) => {
			const location = getAbsoluteSiteUrl(path);
			return `<url><loc>${escapeXml(location)}</loc></url>`;
		});

	const xml = `
	<?xml version="1.0" encoding="UTF-8" ?>
	<urlset
		xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
		xmlns:xhtml="http://www.w3.org/1999/xhtml"
		xmlns:mobile="http://www.google.com/schemas/sitemap-mobile/1.0"
		xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
		xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
		xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"
	>
	${urls.join('\n')}
	</urlset>`.trim();

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/xml'
		}
	});
}) satisfies RequestHandler;

function escapeXml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}
