import { resolve } from '$app/paths';
import { json } from '@sveltejs/kit';

import { getDocNavigation, getDocSearchTexts } from '#lib/server/addon-docs/index.js';
import { projectDocSearchTexts } from '#lib/server/addon-docs/navigation.js';
import { siteAccessContext, siteAuthEnabled } from '#lib/server/config/routes/navigation.config.js';
import { getAllowedRouteGroups } from '#lib/server/route-data/index.js';

import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = async ({ url }) => {
	const groups = getAllowedRouteGroups(siteAccessContext, siteAuthEnabled);
	const group = groups.find((item) => item.title === 'Documentation');
	const texts = projectDocSearchTexts(
		group,
		getDocNavigation(),
		(tab, page) =>
			new URL(
				resolve('/(app)/docs/[...slug]', { slug: [tab, page].filter(Boolean).join('/') }),
				url
			).pathname,
		await getDocSearchTexts()
	);
	return json(texts);
};
