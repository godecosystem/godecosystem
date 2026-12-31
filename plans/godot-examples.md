# Live Godot examples on the website

This plan describes how addon documentation runs Godot demos in the browser and shows their scene trees and scripts. It is for contributors to this repository and the Godeco addons. All steps are built; see [the host project's README](../apps/godot/README.md).

## Decisions

- One Godot host project in `apps/godot` runs every example, so the engine loads once.
- Demos stay inside their addons, in `addons/<name>/demo/` or `addons/<name>/components/<component>/examples/`, and ship with releases.
- A page with examples loads Godot on page load, shows a progress bar on each one, then runs them all. There is no Run button.
- Local development links to local addons. Production uses published releases only.

## Markdown syntax

A marker comment goes before a normal link, which stays clickable on GitHub:

```md
<!-- godeco:example -->

[Basic tooltip](../../godot/addons/godeco_ui/components/tooltip/examples/basic)
```

The link points to a `.tscn` file, or to a folder containing exactly one. The parser can follow the pattern of the [file tree plugin](../apps/website/src/lib/server/markdown/plugins/remark/file-tree.ts).

## Host project

```text
apps/godot/
  package.json          export script
  project.godot         autoloads and input actions
  export_presets.cfg    "Web" preset, single-threaded
  host/
    host.tscn           main scene, a plain node
    host.gd             JavaScript bridge, one SubViewport per example
  scripts/
    export.ts           links addons, then runs Godot
  addons/               links to addon folders, gitignored
```

The package script is named `export`, not `build`. The [checks workflow](../.github/workflows/checks.yml) runs `bun run build` on a machine without Godot.

## Export

1. Link each addon into `apps/godot/addons/` with a junction on Windows or a symlink elsewhere. This needs no admin rights on Windows.
2. List autoloads in `project.godot` only for the addons that are present.
3. Import the project with headless Godot.
4. Read each scene under `addons/` with a GDScript and write `manifest.json`, containing node names, types, icons, hierarchy and script paths.
5. Export to `apps/website/static/godot/`, which is gitignored.

There is one export for all examples, not one HTML page per scene:

| File         | Contents                                   |
| ------------ | ------------------------------------------ |
| `index.wasm` | The engine                                 |
| `index.js`   | The loader that the Svelte component calls |
| `index.pck`  | All addons, scenes and scripts             |

Godot also writes an `index.html`, which the website does not use. Script source for the code view comes from the `.gd` files and uses the website's existing highlighting.

## Website component

The component lives in `apps/website/src/lib/client/components/godot-example/`.

- A shared module owns one engine and its hidden `<canvas>`, and keeps the engine across client-side navigation.
- Every example on a page is live at once, as described in [All examples live](#all-examples-live).
- Each preview has an outline button at the top right with a tooltip saying that it runs in Godot and how to use the keyboard.
- The source panel is collapsed by default, with the node tree on the left and the selected node's script on the right. They stack on mobile.
- If the export is missing in development, the example shows "Preview unavailable" and a GitHub link.

## All examples live

Godot on the web draws to one canvas, so one engine cannot place a canvas in each example. Instead, each preview shows a copy of its part of that canvas:

1. The host gives each example on the page its own `SubViewport`, stacked in the one canvas. That canvas sits off screen.
2. Each preview has a normal 2D canvas. After each Godot frame, the page copies the example's area into it.
3. The preview sends mouse, wheel and key events through the bridge, and the host passes them to that `SubViewport`.
4. Examples scrolled out of view stop rendering.

This keeps one engine and one download, and previews scroll with the page. Tooltips stay inside their own preview.

The page renders at up to 1.5 times the CSS size and 60 frames per second. A canvas is kept within 4,096 pixels, which many phones cannot exceed, by lowering that scale further on pages with many examples.

### Test results

A throwaway test passed in desktop Chromium, with touch and a pixel ratio of 2 emulated:

- Hover, click, keyboard focus, typing, wheel, cursor shape, tap and swipe work. Two tooltips stayed open in two examples at once.
- Scrolling held 240 fps. Copying took under 0.1 ms per frame with 3 and 14 examples.
- The engine used 55 MB of memory with 3 or 14 examples. Graphics memory was not measured.

Copy and paste, IME, gamepad, real phones, Firefox and Safari are not tested.

## JavaScript bridge

`host.gd` exposes functions to the page through `JavaScriptBridge`, to add, place and remove an example and to pass it input. Godot calls back when it is ready, after each frame, and when a scene cannot be loaded. The page only asks for scenes listed in the manifest.

## Development and production

|                | Development                           | Production                                         |
| -------------- | ------------------------------------- | -------------------------------------------------- |
| Addons         | Local checkouts from `GODECO_MODULES` | Latest stable release of each repository           |
| Godot          | `GODOT_BIN` pointing to 4.8           | 4.8 and its web template installed in CI           |
| Missing export | Placeholder in the example            | Build fails if a released addon cannot be exported |

Addon edits are visible to the host project through the links, so only a re-export is needed. Godot may write `.uid` or `.import` files into the linked source, so use the same Godot version for the addons and the host.

Production never reads `main` or a local checkout, and skips repositories without a release:

1. Download each latest release tag into a temporary folder.
2. Set `GODECO_MODULES` to that folder.
3. Run the Godot export.
4. Run the website build.

This keeps docs, demos and displayed code on the same tag. The [download script](../apps/website/scripts/download-releases.ts) shares its release logic with the addon docs plugin. The [deployment workflow](../.github/workflows/pages.yml) runs these steps, with Godot pinned, checksum-verified and cached.

`godeco-ui` has no published release yet, so production currently has none of its docs. The workflow then skips the export and still deploys. Live examples appear after the first release.

That first release also needs one fix: links to another page's heading, such as `./tooltip.md#signals-and-animations` in the popover and dialog docs, fail the production build because the site prefixes heading ids with `md-`.

## Risks

- A demo that calls `get_tree().quit`, such as the Settings demo, would stop the shared engine. Demos must skip it on web.
- All examples share autoloads, `InputMap`, pause state and saved settings. A demo that pauses the tree pauses every example on the page.
- GitHub Pages cannot set the headers that threaded Godot exports need, so the export stays single-threaded.
- The engine download is the main cost. A smaller custom export template can be considered later.

## Steps

1. **Prototype:** build the host project with `godeco_ui` only, the export script and a bare component. Done.
2. **Manifest and component:** add the progress bar, node tree and code view. Done.
3. **Markdown marker:** connect documentation pages to the component. Done, with one example on the tooltip page.
4. **All live:** run a throwaway test, then build it into the host and component. Done.
5. **CI:** add release downloads and the production export. Done, but not yet run on GitHub.

### Prototype results

- The engine is 30.5 MB raw, about 9.1 MB with gzip and 6.5 MB with Brotli. The pack is 0.1 MB.
- Load time was about 1.4 seconds from a local dev server, so it says little about real visitors.
- The canvas uses resize policy 0: the page sets its pixel size and Godot follows.
- Godot renames the browser tab when it starts, so the runtime restores the title.
