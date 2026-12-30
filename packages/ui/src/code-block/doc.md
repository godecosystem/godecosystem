---
title: 'Code Block Components'
description: 'Display plain or highlighted code.'
---

## Usage

Highlighting and Markdown compilation are handled by the consuming application. The optional `@repo/utils/code` helper provides Shiki highlighting.

```svelte
<script lang="ts">
	import * as CodeBlock from '@repo/ui/code-block';
	let wrapped = $state(false);

	const source = "let test = 'hello world';";
</script>

<CodeBlock.Root data-language="typescript" data-filename="example.ts">
	<CodeBlock.Header>
		<span id="example-title">example.ts</span>
		<CodeBlock.Actions>
			<CodeBlock.WrapButton bind:pressed={wrapped} />
			<CodeBlock.CopyButton content={source} />
		</CodeBlock.Actions>
	</CodeBlock.Header>
	<CodeBlock.Content wrap={wrapped} lineNumbers startLine={1} aria-labelledby="example-title">
		<CodeBlock.Line code={source} />
	</CodeBlock.Content>
	<CodeBlock.Caption>Declares a greeting.</CodeBlock.Caption>
</CodeBlock.Root>
```

## Props

### Content

| Property      | Type      | Description                  | Default |
| ------------- | --------- | ---------------------------- | ------- |
| `wrap`        | `boolean` | Wrap long lines.             | `false` |
| `lineNumbers` | `boolean` | Show line numbers.           | `false` |
| `startLine`   | `number`  | First displayed line number. | `1`     |

### Line

| Property    | Type                             | Description                                                       | Default   |
| ----------- | -------------------------------- | ----------------------------------------------------------------- | --------- |
| `code`      | `string \| CodeBlockLineToken[]` | Plain text or highlighted tokens; takes precedence over children. | —         |
| `variant`   | `CodeBlockLineVariant`           | Line style preset.                                                | `default` |
| `hoverable` | `boolean`                        | Highlight the line on hover.                                      | `false`   |

## Parts

| Export                         | Default element | Data slot            |
| ------------------------------ | --------------- | -------------------- |
| `Root` / `CodeBlock`           | `figure`        | `code-block`         |
| `Header` / `CodeBlockHeader`   | `div`           | `code-block-header`  |
| `Content` / `CodeBlockContent` | `pre`           | `code-block-content` |
| `Line` / `CodeBlockLine`       | `span`          | `code-block-line`    |
| `Caption` / `CodeBlockCaption` | `figcaption`    | `code-block-caption` |

`CopyButton` / `CodeBlockCopyButton` uses the shared button, copy tooltip, and browser clipboard API.
Pass the exact source as `content`; success and error messages are announced in a status region. The copied icon and tooltip reset after three seconds; use `timeout` to change the delay in milliseconds, or set it to `0` to disable the copied indicator. Clipboard access requires a secure context and may be denied by the browser.
`WrapButton` / `CodeBlockWrapButton` composes a tooltip toggle;
bind its `pressed` value and pass that value to `Content.wrap`. Its tooltip changes
between "Wrap code" and "Unwrap code". Both default to `size="icon-sm"`, have
accessible labels, and accept the underlying button/toggle props.
The wrap button includes a tooltip provider so standalone code blocks work without an application-level provider.

All components forward native attributes, events, and `data-*` attributes. The
`data-slot` is owned by the component. `data-language` and `data-filename` are supplied
explicitly and are not propagated between elements or interpreted as highlighting inputs.
`Content` creates the inner `code` element with `data-slot="code-block-code"`.
Place `Actions` directly in `Root` when no header is needed, after `Content` and
before any caption. `group-[&>]/code-block:` utilities apply overlay styles only to
direct children of the figure; hover or keyboard focus reveals those actions.
Header actions keep their normal layout and visibility.
Figure-level actions measure the content's vertical scrollbar with a
`ResizeObserver` and offset their right edge by that width. The measurement
excludes borders and updates when the content's scrollport changes; overlay
scrollbars contribute zero width. The measured value is exposed on the actions
as `--code-block-scrollbar-width`. No observer is created for header or standalone
actions.
`CodeBlockLineToken` and `CodeBlockLineVariant` are exported from the same entry point.

## Styling and Accessibility

Every part accepts a merged `class`, native `style`, and a bindable `ref`. `Root`
provides a bordered card-token surface; `Header` and `Caption` provide their own spacing
and separators. These styles can be overridden independently.

`Content` defaults to `overflow-auto`, `whitespace-pre`, and `py-4`. The scrollbar
appears when content overflows. Add `max-h-64` for bounded vertical scrolling, or
set `wrap` to wrap long lines instead.

`Content` is focusable so keyboard users can scroll it. Supply `aria-label` or
`aria-labelledby` to name it. Native `role` and `tabindex` can also be overridden.

Set `lineNumbers` on `Content` to number logical lines, including blank ones.
Line numbers remain visible at the left edge while scrolling horizontally.
`startLine` defaults to `1` and changes the first displayed number when numbering
is enabled. Wrapped continuation rows do not receive extra numbers.

`Line` accepts `code` as a string or an array of tokens with `content`, optional
`style`, and optional `class`. Empty strings or token arrays render a blank line.
When `code` is provided, it takes precedence over children; otherwise custom children
can supply highlighted markup. Text is escaped by Svelte, not rendered as raw HTML.
The line `variant` can be `default`, `added`, `removed`, or `highlighted`.
Set `hoverable` on a `Line` to opt into a variant-specific hover background:
`hover:bg-success/20` for added lines, `hover:bg-destructive/20` for removed lines,
`hover:bg-muted` for highlighted lines, and `hover:bg-muted/50` for default lines.
It defaults to `false`.

```svelte
<CodeBlock.Line variant="added" hoverable code="const greeting = 'Hello world';" />
```

The stories use `getHighlightedLines` from `@repo/utils/code` to produce JSON-compatible
tokens with colors and font styles normalized into `style`. The components themselves do not import Shiki.

```svelte
<script lang="ts">
	import * as CodeBlock from '@repo/ui/code-block';
	import { getHighlightedLines } from '@repo/utils/code';

	const lines = getHighlightedLines('<h1>{greeting}</h1>', 'svelte');
</script>

{#await lines then highlighted}
	<CodeBlock.Content aria-label="Highlighted Svelte example">
		{#each highlighted as line, index (index)}
			<CodeBlock.Line code={line} />
		{/each}
	</CodeBlock.Content>
{:catch error}
	<p role="alert">Highlighting failed: {String(error)}</p>
{/await}
```

Alternatively, await the helper in a server load function and pass the resulting arrays as page data.
The helper defaults to `github-light-high-contrast` and `github-dark-high-contrast`, with inline `light-dark()` colors that follow the computed `color-scheme`. Its light-mode comment color is darkened for readable hover states. The website and Storybook already switch `color-scheme` with their theme, so `Line` needs no additional CSS or token classes. Other consumers must provide that theme CSS and use browsers supporting `light-dark()`. Pass a third argument such as `github-dark` for fixed single-theme styles.

`Caption` must be the first or last direct child of `Root`. Use `Header` for filenames
and actions, not a second caption. `Content` and `Line` also work without a frame.

## Markdown Integration

A consuming Markdown pipeline could interpret a fenced block such as:

````md
```ts title="example.ts" caption="Declares a greeting" showLineNumbers={5}
let test = 'hello world';
```
````

An integration could map the title to `Title` inside `Header`, the caption to `Caption`,
and plain-text logical lines to `Line` inside `Content`, with optional copy/wrap
controls and line numbers. The transform belongs to the consuming pipeline, not
these presentational components. Syntax highlighting is not bundled. HAST requires a renderer or compiler bridge; it is not itself a
Svelte snippet. A future highlighting integration should preserve token spans, inline
styles, classes, and metadata when bridging it to these components. If the highlighting
pipeline emits light/dark CSS variables, its associated theme-switching CSS also belongs
to that integration. Do not render untrusted content through unrestricted raw HTML.

Storybook includes plain text, Shiki-highlighted tokens, line numbers, a custom start
line, hoverable line variants, horizontal scrolling, wrapping with and without numbers, custom styling, and
standalone code.

Every code-block story exposes `lineNumbers` and `startLine` controls, which are
passed to `Content` rather than the root figure. `startLine` changes the displayed
numbers only while `lineNumbers` is enabled.

## Verification

From the repository root:

```sh
bun run typecheck
bun run --cwd packages/ui build-storybook
```

Run `bun run --cwd packages/ui test src/code-block/test/code-block.test.ts` for the focused tests.
