import { resolve } from '$app/paths';
import { getRequestEvent } from '$app/server';

import { getDocNavigation } from '#lib/server/addon-docs/index.js';
import type { RoutePath } from '#lib/shared/route-data/index.js';

export const routeEntries: Partial<Record<RoutePath, () => { title: string; path: string }[]>> = {
	'/docs/[...slug]': () =>
		getDocNavigation().flatMap((tab) =>
			tab.pages.map((doc) => ({
				title: `${tab.title}: ${doc.title}`,
				path: new URL(
					resolve('/(app)/docs/[...slug]', {
						slug: [tab.slug, doc.slug].filter(Boolean).join('/')
					}),
					getRequestEvent().url
				).pathname
			}))
		)
};
