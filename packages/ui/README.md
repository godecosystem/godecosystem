# UI

`@repo/ui` is the shared Svelte 5 component library for this workspace. It provides styled controls, layout primitives, and feedback components built with Tailwind CSS and Bits UI. Components are imported from their individual subpaths; the package root exports the `cn` class-merging helper.

## Components

- [Alert](./src/alert/README.md) - inline messages and status updates
- [Alert dialog](./src/alert-dialog/README.md) - confirmation dialogs for important actions
- [Badge](./src/badge/README.md) - status and category labels
- [Breadcrumb](./src/breadcrumb/README.md) - hierarchical navigation for the current page
- [Button](./src/button/README.md) - actions and links
- [Button group](./src/button-group/README.md) - visually grouped actions
- [Calendar](./src/calendar/README.md) - date selection and month/year navigation
- [Card](./src/card/README.md) - composed content containers
- [Carousel](./src/carousel/README.md) - accessible sliding content
- [Checkbox](./src/checkbox/README.md) - boolean input
- [Code block](./src/code-block/README.md) - formatted code with clipboard actions
- [Code group](./src/code-group/README.md) - accessible tabs for related code examples
- [Collapsible](./src/collapsible/README.md) - expandable content
- [Combobox](./src/combobox/README.md) - searchable single- and multiple-selection control
- [Color picker](./src/color-picker/README.md) - composed color selection and channel inputs
- [Command](./src/command/README.md) - searchable command list
- [Copy button](./src/copy-button/README.md) - copies text to the clipboard
- [Dialog](./src/dialog/README.md) - modal dialogs
- [Data table](./src/data-table/README.md) - sortable, filterable tabular data
- [Dropdown menu](./src/dropdown-menu/README.md) - contextual action menus
- [Example](./src/example/README.md) - composable preview, controls, and source layout
- [Form](./src/form/README.md) - composable TanStack form fields
- [Gradient fade](./src/gradient-fade/README.md) - decorative directional fade
- [Highlighter](./src/highlighter/README.md) - text match highlighting
- [Input](./src/input/README.md) - text, password, and search inputs
- [Input group](./src/input-group/README.md) - inputs with contextual addons
- [Label](./src/label/README.md) - accessible form labels
- [Marker](./src/marker/README.md) - labeled visual dividers
- [Navigation menu](./src/navigation-menu/README.md) - navigation links and submenus
- [Notification](./src/notification/README.md) - provider-scoped notification lists
- [Popover](./src/popover/README.md) - anchored contextual content
- [Progress bar](./src/progress-bar/README.md) - determinate progress indicator
- [Save status](./src/save-status/README.md) - scoped save indicators and concurrent status tracking
- [Search dialog](./src/search-dialog/README.md) - searchable command dialog
- [Select](./src/select/README.md) - single- and multiple-choice selection
- [Separator](./src/separator/README.md) - visual or semantic content divider
- [Sheet](./src/sheet/README.md) - side-positioned modal panel
- [Sidebar](./src/sidebar/README.md) - collapsible navigation
- [Slider](./src/slider/README.md) - accessible horizontal and vertical value control
- [Sonner](./src/sonner/README.md) - toast notifications
- [Steps](./src/steps/README.md) - ordered instructions with numbered headings
- [Switch](./src/switch/README.md) - binary setting control
- [Table](./src/table/README.md) - semantic tabular content
- [Table of contents](./src/table-of-contents/README.md) - article heading navigation
- [Tabs](./src/tabs/README.md) - accessible tabbed panels
- [Textarea](./src/textarea/README.md) - multiline text input
- [Toggle](./src/toggle/README.md) - independent pressed-state button
- [Toggle group](./src/toggle-group/README.md) - grouped single- and multiple-selection buttons
- [Tooltip](./src/tooltip/README.md) - contextual hints
- [Tree](./src/tree/README.md) - accessible list-based trees with expansion and selection
- [View](./src/view/README.md) - wrapperless in-view transitions

## Using the package

Add `@repo/ui` as a workspace dependency of the consuming app, then import the components you need:

```svelte
<script lang="ts">
	import { Button } from '@repo/ui/button';
	import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/card';
</script>

<Card>
	<CardHeader><CardTitle>Example</CardTitle></CardHeader>
	<CardContent><Button>Continue</Button></CardContent>
</Card>
```

The consuming app must configure Tailwind to scan the UI sources and provide the theme colors used by the components. See [`apps/website/src/app.css`](../../apps/website/src/app.css) for the workspace's Tailwind imports, `@source` directive, and theme tokens. Use the individual component READMEs for composition, state, and accessibility details.

## View transitions

For wrapperless, SSR-aware transitions, see the [View guide](./src/view/README.md).

## Storybook

Run `bun run storybook` from the monorepo root or `packages/ui` to browse the component stories at `http://localhost:6006`, or run `bun run build-storybook` from `packages/ui` to produce a static build in `packages/ui/storybook-static`. Storybook uses the website's stylesheet and provides a light/dark theme switch, a tooltip provider, and a shared toaster mounted in the preview document's body.

Each UI component must have Storybook stories showcasing all of its options, including relevant variants, sizes, states, and composition. Keep stories in the component directory and update them when the component's public options change.

Run `bun run test` from `packages/ui` to run the Vitest unit tests. Each component keeps its TypeScript tests and fixtures in its own `test/` directory.

## Writing component READMEs

Place a `README.md` in each component directory and keep it in sync with its implementation and barrel exports. Include:

1. A title and short description of the component and its purpose.
2. A **Files** section listing the component's source files and what each does, including its `index.ts` barrel.
3. A **Usage** section with a complete Svelte example importing from the `@repo/ui/<component>` subpath. Show how multipart components fit together.
4. Relevant variants, defaults, state bindings, accessibility requirements, and any required providers or application-level setup.

Only reference files and examples that exist, and update the package export map and component list when adding or removing a component.

The website's component documentation lives in each component's `doc.md`. Add an `examples/example.svelte` file for the live preview; the website displays this same file as its source. Keep the example independent of website-specific code.

Start each document with a minimal **Usage** example without class overrides. Follow it with a **Props** table using the columns **Property**, **Type**, **Description**, and **Default**, or a **Parts** table when the component primarily composes native elements. Group props by component part and use the actual public types and defaults. Keep accessibility, advanced composition, and inherited primitive props in clearly named sections or concise notes; document only supported options.

Descriptions should explain the property's behavior rather than repeat its type values. Register named finite types in the website's [type values](../../apps/website/src/lib/client/components/component-docs/type-values.ts) so their options appear in the props table; derive values from component definitions where possible.
