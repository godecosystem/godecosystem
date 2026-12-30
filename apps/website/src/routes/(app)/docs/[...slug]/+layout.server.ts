import { error } from '@sveltejs/kit';

import { getDocNavigation } from '#lib/server/addon-docs/index.js';

import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ params }) => {
	const tabs = getDocNavigation();
	const tab = tabs.find((item) => item.slug === params.slug.split('/')[0]);
	if (!tab) error(404, 'Addon not found');
	return { tabs, tab };
};
