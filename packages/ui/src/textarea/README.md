# Textarea

A styled native multiline text input.

## Files

- `textarea.svelte` - textarea with bindable `value` and `ref`.
- `index.ts` - exports `Textarea`, `Root`, and variant styles and types.
- `textarea.stories.svelte` - variants, disabled, and invalid states.
- `test/` - interaction tests.

## Usage

```svelte
<script lang="ts">
	import { Label } from '@repo/ui/label';
	import { Textarea } from '@repo/ui/textarea';

	let summary = $state('');
</script>

<Label for="summary">Summary</Label>
<Textarea id="summary" bind:value={summary} />
```

The default variant starts small and grows with its content. Use `variant="large"` for a larger auto-sizing textarea.

Native textarea attributes, `class`, and `data-slot` are forwarded. Use `aria-invalid` and an associated description for validation errors.
