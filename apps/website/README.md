# Website

The SvelteKit web application in this Bun and Turborepo workspace. It uses Svelte 5, TypeScript, and Tailwind CSS, and consumes shared packages such as `@repo/ui`.

## Structure

- `src/routes/(app)/+page.svelte` is the starter page; its route-group layout is generic.
- `src/routes/+layout.svelte` loads global styles, sets the default SEO metadata, and uses `mode-watcher` to manage the theme.
- `src/lib` contains reusable application components, configuration, and utilities.
- `src/app.css` contains global styles and Tailwind theme configuration.
- `src/app.html` declares the Tailwind CSS layer order before `%sveltekit.head%`, keeping asynchronously loaded component styles from changing utility precedence during hydration.
- `static` contains files served as-is by the application.

SEO configuration is documented in the [`@repo/components` SEO README](../../packages/components/src/seo/readme.md). Shared UI components are documented in the [`@repo/ui` README](../../packages/ui/README.md). Shared utilities and fonts are documented in the [`@repo/utils` README](../../packages/utils/README.md) and [`@repo/fonts` README](../../packages/fonts/README.md).

## Addon documentation

The documentation site reads addon-owned Markdown. Configure tabs, ordered groups, page labels, and icons with `defineDocNavigation` in [`docs.config.ts`](./src/lib/server/config/routes/docs.config.ts).
Tab titles determine the URL and the source repository name: for example, `Router` reads `godeco-router/docs`.
Each addon needs a landing page: use `index.md` with `pages: 'auto'`, or explicitly configure a page with `slug: 'docs/<tab>'`.
Pages can provide a `description` in YAML frontmatter. Explicit page titles come from the config; automatic page titles come from filenames.
Groups can use `pages: 'auto'` or a list ending in `'loadRest'`. Automatically discovered pages are sorted by filename.
Use lowercase kebab-case for file and folder names. Private documentation is not supported by this static site and is rejected.
The addon tabs appear in the documentation header; the sidebar displays the selected addon's configured groups.
Raw source is available by appending `.md` to a documentation URL, including nested pages.

Set `GODECO_MODULES` to the absolute path of the folder containing the addon checkouts, either in the environment or in `apps/website/.env.local`:

```text
GODECO_MODULES=C:\path\to\godeco-workspace\modules
```

Vite copies the configured `docs` folders into a Git-ignored content directory before development and builds, and watches the local sources during development.
Do not edit generated content. Missing addon docs folders and configured pages are omitted with a warning; an addon without its landing page is omitted entirely.
Links in available docs to omitted pages are displayed without a link.
Without `GODECO_MODULES`, Vite fetches the latest stable release selected by GitHub for each public addon repository. Addons with no stable release or no docs are omitted with a warning.
GitHub returns 404 for both missing and inaccessible repositories; their docs are also omitted with a warning. Other GitHub API errors or invalid documentation still fail the build.
Set `GITHUB_TOKEN` if authenticated GitHub API requests are needed. Git is required for release checkouts.
The website's Turbo build cache is disabled because the source documents live outside the site repository.

SvelteKit declares application environment variables in [`src/env.ts`](./src/env.ts). `SITE_BASE_PATH` defaults to an empty path and must otherwise begin with `/` without a trailing slash.
Vite reads build-only variables (`GODECO_MODULES`, `GITHUB_TOKEN`, and `GITHUB_PAGES`) from the environment or `.env` files; `GITHUB_PAGES=true` selects the static adapter.

### File trees

Put a standalone `godeco:tree` marker immediately before a top-level `text` code block to display an interactive file tree on the website. Other Markdown viewers show the code block as plain text.
Use two spaces per level and end folder names with `/`. Top-level folders start expanded; other folders can be expanded interactively.

````markdown
<!-- godeco:tree -->

```text
routes/
  menu/
    +page.tscn
  +layout.tscn
```
````

The website rejects malformed indentation, duplicate sibling names, and invalid folder nesting. File trees are limited to 500 lines and 32 nested levels.

Optionally add a `godeco:tree-options` comment between the marker and the code block:

````markdown
<!-- godeco:tree -->
<!-- godeco:tree-options
{"open": ["routes/menu"], "disabled": ["addons", "routes/menu/example.tscn"]}
-->

```text
addons/
routes/
  menu/
    example.tscn
```
````

Paths are relative to the tree root and omit trailing slashes. `open` expands the listed folders and their ancestors; `disabled` disables listed files or folders and their descendants. Unknown paths and invalid options fail the build.

### Steps

Put a standalone `godeco:steps` marker before an ordered list to display its items as steps. Start each item with a bold title in its own paragraph, followed by any Markdown content. Other Markdown viewers show a normal numbered list.

```markdown
<!-- godeco:steps -->

1. **Install**

    Install the addon.

2. **Enable**

    Enable the addon in project settings.
```

## GitHub Pages deployment

The [Pages workflow](../../.github/workflows/pages.yml) builds and deploys the site on pushes to `main` or `master`, a manual run, or an `addon-release` repository dispatch.
In `godecosystem/godecosystem`, set **Settings > Pages > Source** to **GitHub Actions**.
The workflow uses the base path reported by GitHub Pages, and the static build prerenders each discovered page.

Each addon has a `docs-published.yml` workflow that sends the dispatch when a stable release is published; prereleases are ignored.
Create a fine-grained token with **Contents: read and write** permission for `godecosystem/godecosystem`, and provide it as the `DOCS_DISPATCH_TOKEN` secret to each addon repository, or as an organization secret shared with them.
The destination repository's workflow must be on its default branch for repository dispatches to run.

Commit and push the site and each addon's docs and workflow separately, then publish stable releases containing the docs for all configured addons.
Until a release contains the configured documentation and landing page, its missing pages or addon tab are omitted from the site.
After setup, publishing a stable release triggers a new Pages build. The addon's workflow can also be run manually to retry the notification.
No token or repository settings are created by this project.

## Route metadata

Define route metadata, access, and navigation groups in [`routes.config.ts`](./src/lib/server/config/routes/routes.config.ts). Each filesystem page has a route definition; add its path to a group to expose it through the route context and `llms.txt`. A route can belong to only one group. A group's optional `href` identifies its landing route, and `subGroups` nests groups. Icon names must be Lucide string literals so the build can include the configured icons.

The root server load passes serializable group metadata to the client, where the route context resolves icons and tracks the active route. All routes in this template use `access: 'public'`, and authentication is disabled. To integrate authentication, pass the visitor's login state and roles to `getAllowedNavigation` and enable auth. Access can be `public`, `guest`, `loggedin`, a role name, or a nonempty array of role names; `accessRule` selects `any` (default) or `all` for role matching. With auth disabled, navigation includes only public routes. The sitemap and `llms.txt` include routes visible to logged-out visitors: public and guest routes. `llms.txt` includes only routes assigned to a group.

The root layout renders SEO metadata from route definitions. An optional `seo` object can override `title` and `description` for SEO; otherwise, they use the route's navigation title and search description. Documentation pages render their own metadata from the page title and description in Markdown frontmatter; only one SEO component should be active at a time. Canonical and social URLs use the origin in `app.config.ts` and include the configured deployment base path. The default social image is `static/og.png`.

Configure `mobileSidebarItems` and `headerNavigationItems` in [`navigation.config.ts`](./src/lib/server/config/routes/navigation.config.ts). Entries can reference individual routes, existing groups by dot-separated path, or custom sections containing nested entries:

```typescript
[
	{ type: 'route', href: '/' },
	{ type: 'section', title: 'Explore', items: [{ type: 'group', name: 'Examples' }] }
];
```

Entries follow the configured order. Existing groups include their routes, nested groups, and optional landing link. The server validates references, removes inaccessible routes and empty sections, and sends only the resulting menus to the client. Pass the visitor context and auth setting to `getAllowedNavigation` when integrating authentication; it filters the route groups and both menus with the same access rules. Unresolved dynamic routes are omitted from the menus.

Mobile menu sections remember whether they are open while the app remains loaded, including when the menu closes or the visitor navigates. Reloading the page resets them.

For a dynamic filesystem route such as `test/[id]`, use its group-free route ID `/test/[id]` in the group. To list known parameter values, register a synchronous provider in [`route-entries.config.ts`](./src/lib/server/config/routes/route-entries.config.ts). Each entry supplies a title and an absolute pathname built with SvelteKit's `resolve`, the generated route ID and parameters, and the request URL. The component documentation provider shows this pattern. The group builder expands the entries for navigation and search while retaining the template for active-route fallback. Providers run during a server request, after the template's access policy is checked; all entries inherit that policy.

Routes without a provider remain unresolved and are omitted from navigation and search. Dynamic routes remain excluded from `llms.txt`; the sitemap includes concrete addon documentation URLs from the docs manifest, but not other dynamic routes or registered entries. If prerendering is needed, a route can separately export SvelteKit's `entries` function using the same application data.

Filtering navigation is not authorization: enforce access separately in server hooks, loads, and endpoints. Never put secrets in metadata sent to the client.

## Development and checks

Run commands from the repository root:

```sh
bun run dev
bun run typecheck
bun run lint
bun run format:check
bun run test
bun run build
```

Turborepo runs the corresponding tasks across the workspace. The development command prints the local URL to open in a browser. Run `bun run --cwd apps/website test` for website unit tests.

Run `bun run --cwd apps/website test:e2e` for the website's Playwright tests. On Windows, Playwright uses `.svelte-kit/playwright-temp` for temporary browser profiles to avoid cleanup failures in the system temp directory.
