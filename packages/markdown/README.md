# Markdown

`@repo/markdown` processes Markdown into a serializable HAST tree and renders that tree with Svelte 5 components. It is intended for applications that load Markdown on the server and render it without injecting HTML.

## Get started

Add the workspace dependency to the consuming application's `package.json`:

```json
{
	"dependencies": {
		"@repo/markdown": "workspace:*"
	}
}
```

Read Markdown in a server load function and return only the data the page needs:

```typescript title="src/routes/example/+page.server.ts"
import { readFile } from 'node:fs/promises';

import { toHast } from '@repo/markdown';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const source = await readFile('content/example.md', 'utf8');
	return { document: await toHast(source) };
};
```

```svelte title="src/routes/example/+page.svelte"
<script lang="ts">
	import { MarkdownRenderer } from '@repo/markdown/renderer';

	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<MarkdownRenderer document={data.document} />
```

The file path is relative to the app's working directory; choose a trusted path instead of using an unchecked URL parameter. Keep processing imports from `@repo/markdown` in server-only code so the browser does not download the parser or Shiki. The renderer revalidates the tree before rendering.

The default components use Tailwind utilities, `@repo/ui`, and the application's theme colors. Configure Tailwind to scan both packages. For the website's `src/app.css`:

```css title="src/app.css"
@source '../../../packages/markdown/src/**/*.{ts,svelte}';
@source '../../../packages/ui/src/**/*.{ts,svelte}';
```

## Process Markdown

The package root exports these async operations with the default configuration:

| Operation              | Result                                                                        |
| ---------------------- | ----------------------------------------------------------------------------- |
| `readMetadata(source)` | Synchronously parsed and validated leading YAML frontmatter                   |
| `validate(source)`     | A discriminated success result or validation diagnostics                      |
| `normalize(source)`    | Consistently formatted body Markdown, without frontmatter                     |
| `extractText(source)`  | Plain text, including code, link labels, image alt text, and table cells      |
| `toHast(source)`       | A sanitized, JSON-serializable HAST tree                                      |
| `process(source)`      | Source, metadata, normalized Markdown, plain text, HAST, and document version |

Each operation validates the source independently. `validate` checks source and remark processing, but does not run the rehype pipeline; `toHast` and `process` also validate the compiled tree. Validation failures from the other operations throw `MarkdownValidationError`, whose `diagnostics` contain a code, message, and available source position. Unexpected errors, including plugin errors, propagate.

`readMetadata` checks parsing, source length, and frontmatter only; it does not validate the body or run plugins.

```typescript
import { MarkdownValidationError, process } from '@repo/markdown';

const source = '# Hello';

try {
	const result = await process(source);
	// Store or return the fields your application needs.
} catch (error) {
	if (error instanceof MarkdownValidationError) {
		console.error(error.diagnostics);
	} else {
		throw error;
	}
}
```

`process` returns:

- `rawMarkdown`: the original source.
- `bodyMarkdown`: the original source with leading YAML frontmatter removed.
- `metadata`: JSON-compatible YAML frontmatter, or an empty object.
- `cleanMarkdown`: normalized body Markdown, not HTML.
- `pureText`: extracted text with block and table-cell separators.
- `hast`: the sanitized tree, without source positions or plugin data.
- `documentVersion`: the tree contract version; compare with `DOCUMENT_VERSION` when storing processed documents.

Treat source as authoritative and regenerate derived fields when changing versions or processing options. Do not trust client-submitted derived content or use frontmatter as application configuration without separate validation and authorization.

### Configure the processor

Use `createMarkdownProcessor(options)` for a configured instance. Its methods match the default exports:

```typescript
import {
	createMarkdownProcessor,
	defaultRehypePlugins,
	defaultRemarkPlugins
} from '@repo/markdown';

const markdown = createMarkdownProcessor({
	syntaxHighlighting: false,
	remarkPlugins: [...defaultRemarkPlugins],
	rehypePlugins: [...defaultRehypePlugins],
	limits: { maxSourceLength: 50_000 }
});

const source = '# Hello';
const document = await markdown.toHast(source);
```

GFM is enabled by default. `remarkPlugins` and `rehypePlugins` replace their respective defaults; spread the default arrays to extend them, or pass `[]` to omit them. The default rehype plugins generate heading slugs and recognize GitHub-style alerts. `format` accepts remark-stringify options, and `bridge` accepts remark-rehype options other than raw HTML passthrough. These option objects merge with their defaults by key, not recursively. The baseline is exported as `defaultMarkdownConfig` from the package root and `@repo/markdown/config`.

Syntax highlighting is enabled by default for recognized fenced-code languages, using Shiki's `github-light` and `github-dark` themes. The renderer switches colors with the `.dark` class. Unknown or unspecified languages remain plain text; disabling highlighting also leaves fence controls and line selection available. The remark and rehype plugin entry points are `@repo/markdown/plugins/remark` and `@repo/markdown/plugins/rehype`.

Plugins and processor options are trusted application code, not user input. Mandatory tree validation, ID normalization, and sanitization remain in place when plugin arrays are replaced.

## Supported Markdown and safety

The default pipeline supports GitHub-flavored Markdown, tables, task lists, footnotes, fenced code, and leading YAML frontmatter. Frontmatter must be a JSON-compatible mapping; malformed YAML, duplicate keys, aliases, and unsupported values are rejected. Frontmatter is not rendered. TOML frontmatter is not supported.

GitHub-style alerts use a marker on the first line of a blockquote:

```md
> [!NOTE]
> Useful **information** for readers.
```

The supported markers are `ALERT`, `NOTE`, `TIP`, `IMPORTANT`, `WARNING`, and `CAUTION`, each rendered with a title, icon, and shared UI alert variant. `ALERT` uses the default variant; `IMPORTANT` uses the important variant. Add a plain-text custom title after any marker, such as `> [!NOTE][Custom Title]`. Titles must be nonempty and cannot contain square brackets or line breaks.

Alert bodies can contain Markdown blocks. Ordinary blockquotes and unknown markers remain unchanged. The `rehypeAlerts` plugin is exported from `@repo/markdown/plugins/rehype`; include it when replacing the default rehype plugins if alerts are needed.

By default, arbitrary HTML, MDX components, imports, expressions, unsafe URL schemes, and unsupported elements or attributes are rejected rather than executed. Applications can explicitly register components for trusted Markdown as described below. The validated `CodeGroup`, `Steps`, and `Example` syntaxes below are supported. Attribute-free `<sub>`, `<sup>`, `<ins>`, and `<u>` are supported, as are `<h1>` through `<h6>` and their uppercase aliases. A heading may have a bare `ignoreId` attribute to suppress its generated ID and permalink, for example `<h2 ignoreId>Example</h2>`. Literal HTML and braces can be written inside code; escape literal braces in prose.

Links allow HTTP, HTTPS, mailto, tel, and relative URLs; images allow HTTP, HTTPS, and relative URLs. External images can contact their hosts when rendered. The processor does not fetch them, so applications needing a stricter media policy must validate or rewrite URLs themselves.

The renderer accepts `unknown` and checks the tree, supported tags, attributes, URLs, and limits before creating elements. Text is escaped by Svelte; no raw HTML rendering is used. Only disabled task-list checkboxes are allowed. Custom plugins, renderer components, and resolvers are trusted code and must not introduce unsafe behavior.

Generated heading IDs use ordinary GitHub-style slugs, such as `signals-and-animations`, without an added prefix. IDs are normalized, avoid collisions within one document, and have local references updated. Multiple documents on one page can still collide with each other or with host-page IDs; handle namespacing at the application level. Use explicit DOM queries rather than implicit `window` properties to find elements.

The default limits are 100,000 UTF-16 source code units, 20,000 tree nodes, and depth 64. `createMarkdownProcessor` accepts positive integer overrides through `limits`. When increasing limits, pass the same values to `<MarkdownRenderer limits={...} />`. Applications must also enforce their own request-body limits and authorization.

### Fenced code

````md
```ts title="example.ts" caption="Update the greeting" showLineNumbers{10} diffRemove{1} diffAdd{2} highlight{3}
const before = 'Hello';
const greeting = 'Hello, world';
console.log(greeting);
```
````

- `title` and `caption` accept quoted strings.
- `showLineNumbers` starts at 1; `showLineNumbers{10}` starts at 10.
- `highlight`, `diffAdd`, and `diffRemove` accept one-based line numbers and ascending ranges, such as `highlight{1-3,5}`. They refer to positions in the fence, not displayed line numbers.
- Different line-selection options cannot overlap. Malformed, duplicate, or unknown options produce validation errors.

The renderer provides copy and wrap controls. Line selection changes presentation, not the copied source. See [`syntax.md`](./src/md-examples/syntax.md) for more examples.

### Code groups

Group related fenced blocks into accessible tabs without importing a component:

````md
<CodeGroup value="npm">
	```sh title="npm"
	npm install
	```

    ```sh title="bun"
    bun install
    ```

</CodeGroup>
````

Every group must contain at least one code fence, each with a unique, nonempty `title`. The optional `value` selects a title; otherwise the first tab is selected. All fence options, highlighting, copy, and wrap controls remain available.

To synchronize groups, create a shared value context in an ancestor Svelte component or layout and pass its ID as `contextId="package-manager"` on each group. The context controls selection instead of `value`; its initial value and every selected value should match a title in each group. A missing context is an error. For persistence and setup, see the [Code Group documentation](../ui/src/code-group/README.md).

### Composable examples

`Example.Root`, `Example.Preview`, `Example.Controls`, and `Example.Source` render the corresponding [`@repo/ui/example` parts](../ui/src/example/README.md). They accept no attributes or expressions and do not need a provider. Their children can contain Markdown, fenced code, and explicitly registered components.

For a collapsible source, register the existing collapsible parts and a preview component in the registry shared by the processor and renderer:

```typescript title="src/lib/markdown-components.ts"
import { defineMarkdownComponents } from '@repo/markdown/registry';
import { Button } from '@repo/ui/button';
import * as Collapsible from '@repo/ui/collapsible';

export const markdownComponents = defineMarkdownComponents({
	'@repo/ui/button': { Button: { component: Button } },
	'@repo/ui/collapsible': {
		Root: { component: Collapsible.Root },
		Trigger: { component: Collapsible.Trigger },
		Content: { component: Collapsible.Content }
	}
});
```

The Markdown can then compose them without importing the website:

````md
import { Button } from '@repo/ui/button';
import { Root as Collapse, Trigger as Toggle, Content } from '@repo/ui/collapsible';

<Example.Root>
<Example.Preview>
<Button>Save</Button>
</Example.Preview>

<Example.Source>
<Collapse>
<Toggle>View source</Toggle>
<Content>

```svelte
<Button>Save</Button>
```

</Content>
</Collapse>
</Example.Source>
</Example.Root>
````

`Example.Source` is a layout part, not an automatic collapsible; compose it as above when a dropdown is wanted. The closed content requires JavaScript to open. `Example.Controls` is also presentational: controls and previews do not automatically share state. For live prop controls, register a Svelte example component that owns the state and renders both the controls and preview. Registration is an explicit trust boundary, not permission to execute arbitrary Markdown.

### Include file source

`FileReader` is disabled by default. To enable it, create a server-side processor with an explicit map of allowed paths to file contents. For example, Vite can import an individual file as raw text:

```typescript title="src/lib/server/markdown.ts"
import { markdownComponents } from '$lib/markdown-components';
import { createMarkdownProcessor } from '@repo/markdown';

import buttonSource from './examples/button.svelte?raw';

export const markdown = createMarkdownProcessor({
	components: markdownComponents,
	fileReader: { files: { './examples/button.svelte': buttonSource } }
});
```

Replace the fenced code inside `Content` with:

```md
<FileReader file="./examples/button.svelte" title="button.svelte" showLineNumbers />
```

The path is an exact key in the supplied map, not a filesystem lookup or a path resolved relative to the Markdown document. Absolute paths, traversal, unlisted files, expressions, and unknown attributes are rejected. Only include files safe to publish: any Markdown processed with that instance can request any file in its map. Use separate maps or processor instances for different document permissions, and keep the map and raw imports server-side.

`title` is optional and defaults to the path; `showLineNumbers` is optional. The file extension selects a supported Shiki language, and unknown extensions render as plain text. File contents use the normal code block renderer with syntax highlighting, copy, and wrap controls. Markdown plus all included files must fit the configured source length limit. Normalization preserves the `FileReader` directive; text extraction includes its content. Missing or invalid files produce validation errors.

### Steps

Use `Steps` to group titled steps. Put opening and closing tags on separate lines, with blank lines around Markdown blocks:

````md
<Steps start="2">
<Step title="Install">

Install the dependencies:

```sh
bun install
```

</Step>

<Step title="Start">

Run the development server.

</Step>
</Steps>
````

`start` is optional and defaults to 1; when supplied, it must be a quoted safe integer. Each `Step` must be a direct child of `Steps` and have a nonempty plain-text `title`. Step bodies support Markdown blocks, including code groups and nested steps. Expressions such as `start={2}` are not supported.

### Registered components for trusted Markdown

Applications can register components and their permitted props once in a shared module. The processor and renderer both need this registry, so do not put it under SvelteKit's `server` directory.

```typescript title="src/lib/shared/config/markdown/markdown-components.config.ts"
import { defineMarkdownComponents } from '@repo/markdown/registry';
import { Badge } from '@repo/ui/badge';

export const markdownComponents = defineMarkdownComponents({
	'@repo/ui/badge': {
		Badge: {
			component: Badge,
			props: { variant: { enum: ['default', 'success', 'outline'] } }
		}
	}
});
```

Configure a separate server processor. Plugin arrays replace the defaults; spread them to extend the defaults or supply your own array to override them.

```typescript title="src/lib/server/markdown/markdown.config.ts"
import {
	createMarkdownProcessor,
	defaultRehypePlugins,
	defaultRemarkPlugins
} from '@repo/markdown';

import { markdownComponents } from '#lib/shared/config/markdown/markdown-components.config.js';

export const markdown = createMarkdownProcessor({
	components: markdownComponents,
	remarkPlugins: [...defaultRemarkPlugins],
	rehypePlugins: [...defaultRehypePlugins],
	limits: { maxSourceLength: 50_000 }
});
```

Process a trusted source with `markdown.toHast(source)` in a server load, and pass the result and `markdownComponents` to `<MarkdownRenderer document={data.document} components={markdownComponents} />`. The registry is application code; component functions are not sent in server load data. The [website example](../../apps/website/src/lib/server/markdown/example.md) demonstrates a registered Badge and an interactive component.

```md
import { Badge } from '@repo/ui/badge'

Status: <Badge variant="success">Ready</Badge>
```

Imports are declarations resolved against the registry, not executable JavaScript. Named imports and aliases are supported; default imports, namespace imports, side-effect imports, exports, expressions, spreads, and event-handler attributes are rejected. Components must be imported to be used. Their behavior, including click handlers, belongs in the registered Svelte component.

Only listed props are accepted. String rules accept `{ type: 'string' }` or an `enum` as above; number and boolean rules use `{ type: 'number' }` and `{ type: 'boolean' }`. Values are quoted strings in Markdown, except a bare boolean prop means `true`. Rules may set `required: true`. `href` and `src` values are subject to the same URL scheme checks as native links and images. Event-handler props, `children`, `ref`, and HTML injection props cannot be registered. Component children are rendered as Markdown.

Use the configured processor and renderer only for authorized, trusted content. An attacker who can supply a document to a renderer with a registry can invoke its registered components, so do not pass untrusted HAST to that renderer. Component implementations, prop rules, and plugins are trusted application code. The default processor and renderer continue to reject component imports and component-bearing trees.

## Customize rendering

`@repo/markdown/renderer` exports `MarkdownRenderer`, the default renderer map, and `defineNodeResolver`. `@repo/markdown/components` exports the default presentation components. Direct component overrides receive validated native attributes and a Svelte `children` snippet; they are merged with the defaults.

```svelte
<script lang="ts">
	import { H2 } from '@repo/markdown/components';
	import { defineNodeResolver, MarkdownRenderer } from '@repo/markdown/renderer';

	let { document }: { document: unknown } = $props();

	const renderers = {
		h1: H2,
		hr: defineNodeResolver(() => ({ kind: 'omit' }))
	};
</script>

<MarkdownRenderer {document} {renderers} headingOptions={{ showPermalink: false }} />
```

The example renders level-one headings with the level-two component and omits horizontal rules. `headingOptions` configures the default heading renderers; custom overrides decide how to use it.

For context-dependent rendering, a resolver receives the validated node, its parent node and element name, and heading options. Return `native` for the allowed HTML element, `omit` to drop the subtree, `component` for an attribute-based component, or `node-component` for a component receiving `MarkdownComponentProps` including the HAST node. `elementAttributes` converts validated HAST properties to native attributes; do not use it to bypass validation of untrusted trees.

## Verification

From the repository root:

```sh
bun run --cwd packages/markdown check
bun run --cwd packages/markdown lint
bun run --cwd packages/markdown test
```

The tests cover processing, unsafe inputs, client-side component rendering, and server-rendered output. They do not currently run real-browser hydration tests.
