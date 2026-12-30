<script lang="ts">
	import { type Snippet } from 'svelte';

	import { type ColorPicker, setColorPicker } from './color-picker-context.svelte';
	import { type ColorInput } from './utils';

	type Props = {
		initial?: ColorInput;
		oninit?: (picker: ColorPicker) => void;
		children?: Snippet;
	};

	let { initial, oninit, children }: Props = $props();

	const colorPicker = setColorPicker(() => initial);

	$effect(() => {
		oninit?.(colorPicker);
	});
</script>

{@render children?.()}
