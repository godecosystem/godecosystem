# SEO

Head metadata for pages: title, canonical URL, Open Graph and Twitter tags, and JSON-LD.

## Files

- `seo-provider.svelte.ts`: `setSEOContext` / `getSEOContext`. The app sets `origin`, `appName`, and a `getPathname` getter once in its root layout.
- `seo.svelte`: Writes metadata into `<svelte:head>`. Props: `title` (required; rendered as `title | appName`, or just `appName` when empty), `description`, `image`, `type` (`website` | `article` | `product` | `profile`, default `website`), `publishedTime`, `modifiedTime`, `appTitlePrefix` (default: a spaced pipe), and `appTitleSuffix`. Must be rendered below a component that called `setSEOContext`.
- `index.ts`: Barrel export (`SEO`, `setSEOContext`, `getSEOContext`, `SEOContext`)

## Usage

The website's root layout renders the default metadata, except on documentation pages that render their own instance. Replace the default instance when adding page-specific metadata to avoid duplicate head tags. The website uses its configured public origin for canonical and social URLs, including during prerendering.

```svelte
<script lang="ts">
	import { page } from '$app/state';
	import { SEO, setSEOContext } from '@repo/components/seo';

	setSEOContext({
		origin: 'https://example.com',
		appName: 'Example',
		getPathname: () => page.url.pathname
	});
</script>

<SEO title="Home" description="Welcome to Example." />
```
