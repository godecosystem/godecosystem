import { createContext } from 'svelte';

export type SEOContext = {
	origin: string;
	appName: string;
	getPathname: () => string;
};

const [getSEOContext, set] = createContext<SEOContext>();

export { getSEOContext };

export function setSEOContext(values: SEOContext): SEOContext {
	return set(values);
}
