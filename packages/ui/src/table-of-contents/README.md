# Table of Contents

Composable Svelte 5 navigation for an article's headings, with active-section and
ancestor highlighting, native fragment links, and an optional radial section indicator.

## Files

- `toc-provider.svelte`: provider lifecycle and reactive options
- `toc-context.svelte.ts`: heading scanning, hierarchy, fragment state, and observers
- `toc-nav.svelte`, `toc-list.svelte`, `toc-item.svelte`, `toc-link.svelte`: navigation composition
- `toc-radial-progress.svelte`: section-progress indicator
- `toc-debug.svelte`: development observer overlays
- `index.ts`: public components, context, and entry types
- `table-of-contents.stories.svelte`: seeded, custom, live, and empty examples
- `test/`: seeded fragment navigation and live article lifecycle tests

## Usage

Import from `@repo/ui/table-of-contents`. The [barrel](index.ts)
exports its components, context getter, and entry types. See the
[Storybook stories](table-of-contents.stories.svelte) for additional compositions.

Use the consuming application's existing Tailwind scanning and shared theme setup.
See the [UI guide](../../README.md) for shared setup.
No service, credential, or application feature switch is required.

## Live article

Place navigation and article under one provider. The provider renders its snippet
without adding a wrapper element. Attach the context to the article, not to a wrapper
that also contains the navigation's headings.

```svelte
<script lang="ts">
	import * as TOC from '@repo/ui/table-of-contents';
</script>

<TOC.Provider selectors={['h2', 'h3']}>
	{#snippet children({ toc })}
		<div class="flex items-start gap-8">
			<TOC.Nav class="sticky top-4 w-56 shrink-0">
				<div class="flex items-center gap-2 font-semibold">
					<TOC.RadialProgress />
					<span>On this page</span>
				</div>
				<TOC.List />
			</TOC.Nav>

			<article class="min-w-0" {@attach toc.attachContainerElement}>
				<h2 id="overview" class="scroll-mt-20">Overview</h2>
				<p>Introduction to the article.</p>
				<h3 id="installation" class="scroll-mt-20">Installation</h3>
				<p>Installation instructions.</p>
				<h2 id="reference" class="scroll-mt-20">Reference</h2>
				<p>Reference material.</p>
			</article>
		</div>
	{/snippet}
</TOC.Provider>
```

Headings must already have stable, document-unique IDs; the component does not generate
slugs. Only matching descendants of the attached element are scanned. Headings without
IDs and headings with `data-ignore-toc="true"` are excluded. Duplicate scanned IDs are
ignored after the first occurrence and produce a warning once per ID per context.
Labels use trimmed `textContent`, not HTML.

Entries remain in document order. Their `level` is normalized hierarchy depth, starting
at 1, rather than the original heading tag number. For example, an `h2` followed by an
`h4` produces levels 1 and 2. The default list is flat HTML; indentation and ancestor
highlighting represent that hierarchy visually.

Use `scroll-margin-top` on headings for sticky-header offsets. `observerOptions.rootMargin`
adjusts the tracking region, not the anchor's scroll destination.

## Seeded navigation and SSR

Supply `initialEntries` to render links before a browser heading scan, or to render a
static navigation without attaching an article:

```svelte
<script lang="ts">
	import * as TOC from '@repo/ui/table-of-contents';

	const entries: TOC.TOCSeedEntry[] = [
		{ id: 'overview', text: 'Overview', tagLevel: 2 },
		{ id: 'installation', text: 'Installation', tagLevel: 3 },
		{ id: 'reference', text: 'Reference', tagLevel: 2 }
	];
</script>

<TOC.Provider initialEntries={entries}>
	<TOC.Nav>
		<TOC.List />
	</TOC.Nav>
</TOC.Provider>
```

A seed requires `id` and `text`. Optional `tagLevel` takes precedence over `level`;
both describe heading rank before hierarchy normalization. Omitted or non-finite
ranks become 1; finite ranks are floored and clamped to 1-6. Seed IDs and labels are
trimmed, empty IDs and duplicate IDs are skipped, and an empty label falls back to
the ID. Seeded entries have `heading: null`.

Attaching an article replaces seeds with scanned headings, even when the scan is
empty. Seeds are not merged with the article. Keep seed IDs, labels, and order aligned
with the article to avoid navigation changes after hydration.

Without seeds, server-rendered navigation is empty until the client scan. Static,
unattached navigation has no scroll observation; matching URL fragments can still
select an entry after mounting. Without a matching fragment, the first entry is active.

## Components and customization

| Export           | Behavior                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------- |
| `Provider`       | Owns context and observers; optional `children({ toc })` snippet.                           |
| `Nav`            | Native `<nav>` with default `aria-label="Table of contents"`; accepts HTML attributes.      |
| `List`           | Native `<ul>`; renders every entry as an `Item` containing a `Link` by default.             |
| `Item`           | Native `<li>` accepting HTML attributes and children.                                       |
| `Link`           | Native `<a>` requiring `entry`; encodes its ID for `href` and defaults to the entry's text. |
| `RadialProgress` | SVG progressbar reporting active section index, not distance scrolled through the article.  |
| `Debug`          | Development-only observer-region overlays; renders nothing outside development.             |

Each component also has a `TOC`-prefixed alias, such as `TOCProvider` and `TOCLink`.
The barrel also exports `getTOCContext`, `TOCContext`, `TOCProps`, `TOCSeedEntry`, and the `TOCEntry`
type (an alias for the internal `TOCItem` type).

`RadialProgress` accepts an optional `context: TOCContext` prop for rendering outside
the provider subtree, such as in a page-contributed header snippet:

```svelte
<TOC.RadialProgress context={toc} />
```

An explicit context takes precedence and remains reactive when replaced. Without
the prop, the component uses its nearest provider, resolved during initialization.
Removing the prop falls back to that inherited context. If neither is available,
the component throws an error. Passing a context reuses its state without creating
another provider or additional observers.

`List` accepts either `item({ entry })` to replace each default row or
`children({ entries })` to replace all list contents. `children` takes precedence.
Custom snippets must preserve valid `<ul>` / `<li>` markup:

```svelte
<TOC.List>
	{#snippet item({ entry })}
		<TOC.Item>
			<TOC.Link {entry} class="flex items-center gap-2">
				<span aria-hidden="true">{entry.index + 1}.</span>
				{entry.text}
			</TOC.Link>
		</TOC.Item>
	{/snippet}
</TOC.List>
```

For manual filtering, iterate `entries` inside `children({ entries })` and key rows
by `entry.id`. Filtering rendered rows does not change the context's active index or
progress calculation.

Components expose `data-slot` values such as `toc-nav`, `toc-list`, and `toc-link`.
Links additionally expose:

- `data-level` and CSS `--toc-level`: normalized depth.
- `data-active`: present on the active entry.
- `data-active-parent`: present on highlighted ancestors.
- `aria-current="location"`: present only on the active entry.

Navigation and links retain native keyboard and fragment-navigation behavior.
Override the navigation's accessible label when multiple TOCs appear on a page.
`Link` owns `href` and `aria-current`; its type excludes overrides for those attributes.

## Provider options

| Prop                           | Default                                | Meaning                                                                                        |
| ------------------------------ | -------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `selectors`                    | `['h1', 'h2', 'h3', 'h4', 'h5', 'h6']` | Heading tags to scan. An empty array scans none.                                               |
| `initialEntries`               | `[]`                                   | Seeded entries used while no container is attached.                                            |
| `highlightParentLevels`        | `5`                                    | Number of nearest ancestors to highlight, from 0 through 5.                                    |
| `observerOptions`              | Browser observer defaults              | `IntersectionObserverInit` for heading tracking.                                               |
| `detectIfReachedBottom`        | `true`                                 | Observe the article's last element child to select the final heading.                          |
| `reachedBottomObserverOptions` | `{ threshold: 1 }`                     | Separate observer options for that last child. With an array, the largest threshold is used.   |
| `clearHashOnScroll`            | `true`                                 | Clear a matching fragment when observer callbacks determine its target has left the region.    |
| `replaceHash`                  | Native `history.replaceState`          | Optional `(url: URL) => void \| Promise<void>` router-aware replacement for fragment clearing. |
| `onInit`                       | None                                   | Receives the live `TOCContext` on the client and whenever the callback changes.                |

Changes to selectors, seeds, hierarchy options, or observer settings trigger a rebuild.
Changing `clearHashOnScroll` affects subsequent callbacks without rebuilding observers.

## Context and lifecycle

The provider's `toc` snippet argument, `onInit` callback, and `getTOCContext()` expose the same context.
Call `getTOCContext()` during descendant component initialization, inside a provider.
Use only one attached article per provider.

Use `onInit` to access the context outside the provider's subtree:

```svelte
<script lang="ts">
	import * as TOC from '@repo/ui/table-of-contents';

	let toc = $state<TOC.TOCContext>();
</script>

{#if toc}
	<p>Active section: {toc.activeItem?.text ?? 'None'}</p>
{/if}
<TOC.Provider
	initialEntries={[{ id: 'overview', text: 'Overview' }]}
	onInit={(context) => (toc = context)}
>
	<TOC.Nav><TOC.List /></TOC.Nav>
</TOC.Provider>
```

The callback runs after the provider mounts, not during server rendering. If the
provider is conditionally removed, clear any saved reference in the owning component;
the provider destroys its context on unmount.

- `tocEntries`: reactive `[id, entry][]` pairs in article or seed order.
- `hasEntries`: whether any entries exist.
- `activeKey`, `activeItem`: selected ID and entry, or `null` for an empty TOC.
- `activeIndex`: zero-based selected index; 0 for an empty TOC.
- `routeHashKey`: decoded fragment if it matches a registered entry, otherwise `null`.
- `reachedBottom`: whether the last-child observer meets its configured threshold.
- `attachContainerElement`: Svelte attachment for the article.
- `update()`: rescan the attached article and recreate observers.
- `syncHash()`: reread the current URL fragment.
- `destroy()`: disconnect observers and reset entries; provider unmount handles cleanup.

An entry contains `index`, `level`, `text`, `id`, `heading`, `parents`, optional
`prevId`, and optional `isIntersectingPriority`. Treat entries as read-only snapshots;
rebuild from the source rather than mutating context entries.

The component does not watch DOM mutations. After inserting, removing, renaming, or
reordering headings, call `toc.update()` after Svelte has committed the DOM, for example
after `await tick()` in the owning component's content-update handler.

Active selection prioritizes a matching fragment, then the final entry when the bottom
is detected, then the last intersecting heading in document order, then the most recent
entry, and finally the first entry. With `clearHashOnScroll={false}`, a matching fragment
continues to take priority even while scrolling elsewhere.

The provider listens for `hashchange` and `popstate`. Code that changes the fragment via
`history.pushState` or `history.replaceState` without either event must also arrange to
call `toc.syncHash()`. Automatic clearing uses `replaceState`, retaining the current
history state and avoiding a new history entry.

Router applications must pass `replaceHash` to keep their internal URL synchronized.
For SvelteKit 3, use `replaceHash={(url) => goto(url, { replace: true, reset: false,
state: page.state })}`, importing `goto` from `$app/navigation` and `page` from
`$app/state`. `reset: false` preserves scroll and focus. Do not use shallow routing
here: it changes `page.shallow.url`, not the current page URL used to detect repeated
fragment links. Without this adapter, the router may treat a repeated fragment link as
already active after native URL clearing. The callback must replace the URL without
adding a history entry and preserve application state. Async replacements are awaited,
and duplicate observer clears are ignored while a replacement is pending.

Tracked headings receive `data-toc-fragment-target="true"` when their ID matches
the fragment, or `"false"` otherwise. Use this attribute for fragment highlights
instead of native `:target`: `replaceState` can clear the URL while the browser
retains its previous CSS target. This is separate from the scroll-driven active
entry. Attributes are refreshed on rebuild and removed when tracking ends.

## Progress and current limitations

`RadialProgress` computes `round(activeIndex / (entryCount - 1) * 100)`. Empty and
single-entry lists report 0%. This is section progress, not a reading-time estimate or
continuous scroll percentage; reaching the last heading reports 100%.

Bottom detection supplements heading tracking for short trailing sections: requiring
the entire last element child to intersect prevents a partially visible ending from
selecting the final heading too early. Taller final blocks rely on heading tracking;
they do not need to satisfy that threshold.

Scroll-direction tracking starts at the attached article and walks up its ancestors.
It uses the nearest element with vertical overflow (`auto`, `scroll`, or `overlay`)
and content taller than its client height, falling back to the window if none exists.
This does not change the configured intersection observer roots.

Current behavior to account for:

- **Batched upward crossings can miss a fallback update.** Scroll position is saved
  inside the per-entry observer loop, so only the first entry in a callback batch can
  detect upward movement. Later exiting entries can leave the recent-section fallback
  stale when no heading intersects.
- **Debug overlays assume the viewport.** They translate root margins into fixed
  insets; they do not represent a custom root's bounds.

## Stories and verification

Storybook's **UI/Table of Contents** includes Default List, Custom Items, Manual
Composition, Live Content, Empty, Explicit Progress Context, and Direct Context stories.
The seeded stories demonstrate rendering; Live Content attaches a real article for browser scrolling.

From the repository root:

```sh
bun run storybook
bun run typecheck
```

Run the colocated tests with `bun run --cwd packages/ui test src/table-of-contents/test`.
