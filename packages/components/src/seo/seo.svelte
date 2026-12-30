<script lang="ts">
	import { getSEOContext } from './seo-provider.svelte';

	export type OpenGraphType =
		| 'website'
		| 'article'
		| 'book'
		| 'profile'
		| 'product'
		| 'music.song'
		| 'music.album'
		| 'music.playlist'
		| 'music.radio_station'
		| 'video.movie'
		| 'video.episode'
		| 'video.tv_show'
		| 'video.other';

	export type SeoSchemaType =
		| 'WebSite'
		| 'WebPage'
		| 'AboutPage'
		| 'ContactPage'
		| 'CollectionPage'
		| 'Article'
		| 'NewsArticle'
		| 'BlogPosting'
		| 'ProfilePage'
		| 'Product'
		| 'Organization'
		| 'LocalBusiness'
		| 'FAQPage'
		| 'HowTo'
		| 'VideoObject'
		| 'Event'
		| (string & {});

	type Props = {
		title: string;
		description?: string;
		image?: string;
		imageAlt?: string;
		type?: OpenGraphType;
		schemaType?: SeoSchemaType;
		noindex?: boolean;
		locale?: string;
		author?: string;
		publishedTime?: string;
		modifiedTime?: string;
		appTitleSuffix?: string;
		appTitlePrefix?: string;
	};

	const OG_TO_SCHEMA_MAP: Record<OpenGraphType, SeoSchemaType> = {
		website: 'WebSite',
		article: 'Article',
		book: 'Book',
		profile: 'ProfilePage',
		product: 'Product',
		'music.song': 'MusicRecording',
		'music.album': 'MusicAlbum',
		'music.playlist': 'MusicPlaylist',
		'music.radio_station': 'RadioStation',
		'video.movie': 'Movie',
		'video.episode': 'TVEpisode',
		'video.tv_show': 'TVSeries',
		'video.other': 'VideoObject'
	};

	let {
		title,
		description,
		image,
		imageAlt,
		type = 'website',
		schemaType,
		noindex = false,
		locale = 'en_US',
		author,
		publishedTime,
		modifiedTime,
		appTitleSuffix = '',
		appTitlePrefix = ' | '
	}: Props = $props();

	const seoCtx = getSEOContext();

	const url = $derived(seoCtx.origin + seoCtx.getPathname());

	const fullTitle = $derived(
		(title ? title + appTitlePrefix : '') + seoCtx.appName + appTitleSuffix
	);

	// Ensures relative paths like "/og.png" become full URLs for social crawlers
	const absoluteImage = $derived(
		image ? (image.startsWith('http') ? image : seoCtx.origin + image) : undefined
	);

	const resolvedSchemaType = $derived(schemaType ?? OG_TO_SCHEMA_MAP[type] ?? 'WebPage');

	const jsonLd = $derived({
		'@context': 'https://schema.org',
		'@type': resolvedSchemaType,
		name: fullTitle,
		...(type === 'article' && { headline: title }),
		url,
		...(description && { description }),
		...(absoluteImage && { image: absoluteImage }),
		...(author && { author: { '@type': 'Person', name: author } }),
		...(publishedTime && { datePublished: publishedTime }),
		...(modifiedTime && { dateModified: modifiedTime })
	});
</script>

<svelte:head>
	<!-- Indexing -->
	{#if noindex}
		<meta name="robots" content="noindex, nofollow" />
	{/if}

	<!-- Site & Canonical -->
	<meta property="og:site_name" content={seoCtx.appName} />
	<meta property="og:locale" content={locale} />
	<meta property="og:url" content={url} />
	<link rel="canonical" href={url} />

	<!-- Type & Cards -->
	<meta property="og:type" content={type} />
	<meta name="twitter:card" content={absoluteImage ? 'summary_large_image' : 'summary'} />

	<!-- Title -->
	{#if fullTitle}
		<title>{fullTitle}</title>
		<meta property="og:title" content={fullTitle} />
		<meta name="twitter:title" content={fullTitle} />
	{/if}

	<!-- Description -->
	{#if description}
		<meta name="description" content={description} />
		<meta property="og:description" content={description} />
		<meta name="twitter:description" content={description} />
	{/if}

	<!-- Image -->
	{#if absoluteImage}
		<meta property="og:image" content={absoluteImage} />
		<meta name="twitter:image" content={absoluteImage} />
		{#if imageAlt}
			<meta property="og:image:alt" content={imageAlt} />
			<meta name="twitter:image:alt" content={imageAlt} />
		{/if}
	{/if}

	<!-- Article Metadata -->
	{#if author}
		<meta name="author" content={author} />
	{/if}
	{#if publishedTime}
		<meta property="article:published_time" content={publishedTime} />
	{/if}
	{#if modifiedTime}
		<meta property="article:modified_time" content={modifiedTime} />
	{/if}

	<!-- Structured Data -->
	<svelte:element this={"script"} type="application/ld+json">
		{JSON.stringify(jsonLd, null, '\t')}
	</svelte:element>
</svelte:head>
