# Table

Composable semantic table elements and an optional scrolling wrapper.

## Files

- `table.svelte` - table root.
- `table-header.svelte`, `table-body.svelte`, `table-footer.svelte` - table sections.
- `table-row.svelte`, `table-head.svelte`, `table-cell.svelte` - rows and cells.
- `table-caption.svelte` - table caption.
- `table-wrapper.svelte` - styled scroll container.
- `index.ts` - exports the parts.
- `table.stories.svelte` - composed example.
- `test/` - semantic rendering tests.

## Usage

```svelte
<script lang="ts">
	import * as Table from '@repo/ui/table';
</script>

<Table.Wrapper>
	<Table.Root>
		<Table.Caption>Skills</Table.Caption>
		<Table.Header><Table.Row><Table.Head scope="col">Name</Table.Head></Table.Row></Table.Header
		>
		<Table.Body><Table.Row><Table.Cell>TypeScript</Table.Cell></Table.Row></Table.Body>
	</Table.Root>
</Table.Wrapper>
```

Parts forward their native attributes and support bindable `ref`. `Wrapper` applies `class` to the outer container and `scrollClass`, other attributes, and `ref` to the inner scrolling container. Use headings and captions appropriate to the data.
