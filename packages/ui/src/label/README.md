# Label

An accessible label for a form control, built on Bits UI.

## Files

- `label.svelte` - styled label with bindable `ref`.
- `index.ts` - exports `Label` and `Root`.
- `label.stories.svelte` - labeled input example.
- `test/` - behavior tests.

## Usage

```svelte
<script lang="ts">
	import { Input } from '@repo/ui/input';
	import { Label } from '@repo/ui/label';
</script>

<Label for="name">Name</Label>
<Input id="name" />
```

Associate the label with a control using `for` and a matching `id`. Native label props and `class` are forwarded.
