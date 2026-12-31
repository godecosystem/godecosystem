# Godot example host

This project runs the live addon demos on the website. It is for contributors to this repository. The design is in [the plan](../../plans/godot-examples.md).

## Setup

You need Godot 4.8 with its web export templates. Add both paths to `apps/website/.env.local`:

```ini title="apps/website/.env.local"
GODOT_BIN=C:\path\to\Godot_v4.8-stable_win64.exe
GODECO_MODULES=C:\path\to\godeco-workspace\modules
```

## Export

Run this from the repository root, and again after changing an addon or a file in `host/`:

```sh
bun run --cwd apps/godot export
```

The script links the addons into `addons/` and writes the export to `apps/website/static/godot/`. An addon whose repository is not in `GODECO_MODULES` is skipped. Then start the website with `bun run dev` and open `/docs/ui/components/tooltip`. Reload the page after a new export.

## Add an example to a doc

Put the marker before a link to a scene, or to a folder with exactly one scene, in an addon's Markdown. On GitHub it stays a normal link.

```md title="docs/components/tooltip.md"
<!-- godeco:example -->

[Basic tooltip](../../godot/addons/godeco_ui/components/tooltip/examples/basic)
```

Every example on a page runs live when it scrolls into view. To show a new addon, add it to the `addons` list in `scripts/export.ts`.

## How the previews work

A page can only run one Godot engine comfortably, so there is one for the whole browser tab:

- `host/host.gd` gives each example its own `SubViewport` and stacks them in one canvas.
- The canvas is kept off screen, and the website copies each part into that example's own canvas.
- The website forwards pointer, wheel and keyboard input to the matching `SubViewport`. The page keeps the wheel until a visitor clicks into an example, and Escape releases the keyboard.
- Examples render at up to 1.5 times the CSS size and 60 frames per second. The engine starts when the first preview approaches the screen; scenes are instantiated as their previews approach it.
- Offscreen scenes pause rendering and processing but keep their state until their components unmount. Navigating away frees those scenes and their SubViewports.
- Only visible previews occupy the shared canvas. It shrinks to 1 by 1 pixels when none are visible.
- Resizing keeps the last preview image until Godot has rendered the new resolution, rather than displaying a cleared canvas.

The engine and the single exported `.pck` bundle stay loaded for the browser tab. This avoids repeated startup, but is not per-example downloading, and WebAssembly memory does not necessarily shrink after scenes are freed.

The website side is in `apps/website/src/lib/client/components/godot-example/`.

## Preview themes

Previews follow the website's light or dark mode. `light_theme.tres` and `dark_theme.tres` started as the Godot editor's `Light` and default dark themes (`Modern` style), and `scripts/style_themes.gd` recolors them to match the website. A theme that an example sets itself still wins.

After changing colors in `apps/website/src/app.css`, update the palettes in that script, run it from the repository root and export again:

```sh
godot --headless --path apps/godot --script res://scripts/style_themes.gd
```

Both files were extracted once from Godot 4.8 at 100% editor scale with a temporary `EditorScript`. They keep only the types in Godot's default theme and drop the font fallbacks to stay small, so previews cannot show scripts such as Chinese or Arabic.

## Production

`.github/workflows/pages.yml` downloads the latest release of each addon repository, exports the examples from them, and builds the docs from the same copies. It installs Godot only when `godeco-ui` or `godeco-commands` has a release, and checks the downloads against pinned checksums. To change the Godot version, update the version, both checksums and the cache key there.

## Scene trees

The export also writes `manifest.json`, which holds the node tree of every scene under `addons/`. The website shows it under **View Source**, where a node's script icon opens its code. The export copies those `.gd` files to `sources/`.

Node icons are Godot's editor icons, downloaded from the engine's repository for the version of `GODOT_BIN`. The first export needs a network connection; later ones use the copies in `.godot/editor-icons/`. The icons are MIT licensed, so Godot's license is copied next to them.
