# Utilities

## Code Highlighting

Import `getHighlightedLines` from `@repo/utils/code` to highlight code with Shiki on the server or in the browser.

```typescript
import { getHighlightedLines } from '@repo/utils/code';

const code = '<h1>{greeting}</h1>';
const lines = await getHighlightedLines(code, 'svelte');
```

The asynchronous helper returns JSON-compatible `HighlightedCodeToken[][]`: one array per logical line, with `{ content, style }` tokens accepted directly by `CodeBlock.Line` from `@repo/ui/code-block`. It preserves blank lines and trailing newlines, and normalizes CRLF line endings to LF. Token content is text, not HTML.

By default, tokens include both `github-light-high-contrast` and `github-dark-high-contrast` colors using CSS `light-dark()`, without redundant `--shiki-light` or `--shiki-dark` variables. The light theme's comment color is darkened to keep it readable on hovered card surfaces. Colors switch automatically with the consuming element's computed `color-scheme`; the website and Storybook already set this to `light` or `dark` with their theme. No additional token classes or theme listeners are needed.

Other consumers must set `color-scheme: light` and switch it to `dark` with their theme. `light-dark()` requires modern browsers (Chrome/Edge 123+, Firefox 120+, Safari 17.5+). Pass a bundled Shiki theme as the third argument, for example `getHighlightedLines(code, 'svelte', 'github-dark')`, for fixed, single-theme styles instead.

Languages use Shiki's bundled language names and aliases, including `svelte` and `ts`; use `text` or `plaintext` for unhighlighted text. Unsupported languages and theme-loading failures reject the promise. Shiki caches its highlighter and lazily loads languages and themes; browser builds include those assets as async chunks. Importing `@repo/utils/text` does not load Shiki.

## Text

Import text utilities from `@repo/utils/text`.

- `escapeRegex` escapes text for literal regular-expression matching.
- `stripContent` trims long text, optionally centering a matching substring.
- `getPlatformShortcutLabel` returns `⌘` on macOS and `Ctrl` on other platforms, including Windows and Linux. Server rendering defaults to `Ctrl`.
