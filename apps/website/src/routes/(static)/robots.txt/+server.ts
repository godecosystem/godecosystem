import { getAbsoluteSiteUrl } from '#lib/server/config/site-url.ts';

import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () => {
	const sitemap = getAbsoluteSiteUrl('sitemap.xml');
	const body = `User-agent: *
Disallow:
Sitemap: ${sitemap}
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
