import { getDocSlugs, loadDoc } from '#lib/server/addon-docs/index.js';

import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = getDocSlugs;
export const load: PageServerLoad = ({ params }) => loadDoc(params.slug);
