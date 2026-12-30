import { getDocNavigation } from '#lib/server/addon-docs/index.js';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({ tabs: getDocNavigation() });
