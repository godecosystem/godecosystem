# Godecosystem

**Godecosystem** is the public website and documentation hub for the **Godeco** suite of modular **Godot 4.8** addons—focused, production-ready tools that handle the repetitive infrastructure almost every game needs so you can spend more time building your actual game.

- **Live site**: [godecosystem.github.io/godecosystem](https://godecosystem.github.io/godecosystem/)
- **Documentation**: [Godecosystem docs](https://godecosystem.github.io/godecosystem/docs)

## Why Godeco

- **Pick only what you need**: Every addon lives in its own repository with its own release ZIP and documentation. Use one or combine all five.
- **Bring your own visuals**: Godeco handles behavior, data, and navigation without forcing a theme, menu layout, or UI framework.
- **Built for Godot 4.8**: Inspector-friendly resources, project-owned `.tres` config files outside `addons/`, and plain-language guides written for game developers.

## The Godeco addon suite

| Addon                  | What it solves                                                                                                                                                                                                             | Repository                                                               |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **Godeco Router**      | Folder-based screen navigation, shared `+layout.tscn` wrappers, dynamic routes, and navigation history—switch screens with a single `GodecoRouter.goto()` call.                                                            | [godeco-router](https://github.com/godecosystem/godeco-router)           |
| **Godeco Settings**    | Type-safe game options, automatic config saving, built-in engine integrations (audio buses, FPS, window mode, remappable keybinds), and Apply/Undo editing sessions.                                                       | [godeco-settings](https://github.com/godecosystem/godeco-settings)       |
| **Godeco Commands**    | Typed chat commands, cheat codes, and debug consoles with folder-based discovery, fuzzy autocomplete, history, and structured results while your game owns the UI.                                                         | [godeco-commands](https://github.com/godecosystem/godeco-commands)       |
| **Godeco UI**          | Unstyled `GodecoUiTooltip`, `GodecoUiPopover`, and `GodecoUiDialog` nodes that handle open/close rules, screen-edge clamping, Escape dismissal, and focus trapping while you style them with normal Godot `Control` nodes. | [godeco-ui](https://github.com/godecosystem/godeco-ui)                   |
| **Godeco Git Version** | Automatic numeric versions and customizable build labels stamped from your Git tags, commits, and working tree during editor runs and exports—no Git required for players.                                                 | [godeco-git-version](https://github.com/godecosystem/godeco-git-version) |

## How the documentation site works

Godecosystem is built with SvelteKit, Svelte 5, TypeScript, and Tailwind CSS inside a Bun and Turborepo monorepo.

- **Addon-owned docs**: Documentation lives inside each addon repository's `docs/` folder. During production builds, Vite fetches the latest stable release from each public Godeco addon repository automatically.
- **Live local preview**: Point `GODECO_MODULES` at a local folder containing addon checkouts to preview and hot-reload documentation edits before publishing a release.
- **Purpose-built Markdown components**: Supports interactive file trees (`godeco:tree`), step-by-step guides (`godeco:steps`), GitHub-style alerts, `llms.txt`, and raw `.md` endpoints for every documentation page.
- **Automated deployment**: Publishing a stable release in any addon repository triggers the [GitHub Pages workflow](./.github/workflows/pages.yml) to rebuild and deploy updated docs automatically.

For full documentation authoring, navigation configuration, and GitHub Pages setup details, see [`apps/website/README.md`](./apps/website/README.md).

## Getting started

### Prerequisites

- **Bun** `1.4.5` (or compatible)
- **Node.js** `24` or later
- **Git** (required when fetching documentation from published addon releases)

### Run locally

Install dependencies from the repository root and start the development server:

```sh
bun install
bun run dev
```

Open the local URL printed by the development server.

To read documentation from local addon checkouts instead of GitHub releases, set `GODECO_MODULES` in `apps/website/.env.local` or your environment to the folder containing your `godeco-*` repositories:

```text title="apps/website/.env.local"
GODECO_MODULES=C:\path\to\addon-checkouts
```

## Workspace structure

- [`apps/website`](./apps/website/) — the SvelteKit documentation site and landing page (configured in [`apps/website/vite.config.js`](./apps/website/vite.config.js)).
- [`packages/ui`](./packages/ui/) — shared Svelte UI components, colocated tests, and Storybook stories.
- [`packages/markdown`](./packages/markdown/) — server-side Markdown pipeline and Svelte renderers for addon documentation.
- [`packages/components`](./packages/components/) — shared non-visual components such as SEO metadata.
- [`packages/utils`](./packages/utils/) — shared utility functions.
- [`packages/fonts`](./packages/fonts/) — bundled font faces.
- [`packages/eslint-config`](./packages/eslint-config/) and [`packages/typescript-config`](./packages/typescript-config/) — shared linting and TypeScript presets.

## Common commands

Run these commands from the repository root:

| Command                | Purpose                                    |
| ---------------------- | ------------------------------------------ |
| `bun run dev`          | Start workspace development servers.       |
| `bun run build`        | Build workspace packages and applications. |
| `bun run typecheck`    | Run workspace type checks.                 |
| `bun run test`         | Run shared UI component tests.             |
| `bun run lint`         | Lint workspace packages and applications.  |
| `bun run format:check` | Check workspace formatting.                |
| `bun run storybook`    | Start the shared UI Storybook.             |

Run `bun run --cwd apps/website test` for website unit tests, `bun run --cwd apps/website test:e2e` for Playwright end-to-end tests, and `bun run --cwd packages/ui build-storybook` for a static Storybook build.
