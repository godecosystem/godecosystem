# SvelteKit Turborepo Starter

A Bun-managed monorepo starter for building SvelteKit web applications with Svelte, TypeScript, Tailwind CSS, and shared workspace packages.

## Getting started

Install dependencies from the repository root and start the development server:

```sh
bun install
bun run dev
```

Use the local URL printed by the development server.

The website configures its SvelteKit adapter and `vitePreprocess` in [`apps/website/vite.config.js`](./apps/website/vite.config.js).

## Workspace

- [`apps/website`](./apps/website/) contains the SvelteKit web application.
- [`packages/components`](./packages/components/) contains shared non-visual components such as SEO.
- [`packages/ui`](./packages/ui/) contains reusable Svelte components and Storybook stories.
- [`packages/markdown`](./packages/markdown/) processes Markdown on the server and renders it with Svelte components.
- [`packages/utils`](./packages/utils/) contains shared utility functions.
- [`packages/fonts`](./packages/fonts/) provides bundled font faces.
- [`packages/eslint-config`](./packages/eslint-config/) and [`packages/typescript-config`](./packages/typescript-config/) provide shared tooling configuration.

## Common commands

Run these commands from the repository root:

| Command                | Purpose                                    |
| ---------------------- | ------------------------------------------ |
| `bun run dev`          | Start workspace development servers.       |
| `bun run build`        | Build workspace packages and applications. |
| `bun run typecheck`    | Run workspace type checks.                 |
| `bun run test`         | Run existing UI component tests.           |
| `bun run lint`         | Lint workspace packages and applications.  |
| `bun run format:check` | Check workspace formatting.                |
| `bun run storybook`    | Start the shared UI Storybook.             |

The root `test` command runs the UI component tests. Each shared UI component includes a README, Storybook stories, a public barrel, and colocated tests.

Use `bun run --cwd packages/ui build-storybook` to create a static Storybook build.
