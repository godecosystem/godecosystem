<script lang="ts">
	import * as InputGroup from '@repo/ui/input-group';

	import { getColorPicker } from './color-picker-context.svelte';
	import { type Hex } from './utils';

	let { id }: { id?: string } = $props();

	const colorPicker = getColorPicker();
	const uid = $props.id();
	const errorId = `${uid}-hex-error`;

	const isValidHex = (value: string): value is Hex => /^#[0-9a-fA-F]{6}$/.test(value);
	const toCandidate = (value: string) => `#${value.trim().replace(/^#/, '')}`;

	let draft = $state(colorPicker.hex.replace(/^#/, ''));
	let isFocused = $state(false);
	let invalid = $state(false);

	$effect(() => {
		const clean = colorPicker.hex.replace(/^#/, '');
		if (!isFocused && !invalid) draft = clean;
	});

	function handleBlur() {
		isFocused = false;
		invalid = draft.trim() !== '' && !isValidHex(toCandidate(draft));
	}
</script>

<InputGroup.Root data-slot="color-picker-hex-input">
	<InputGroup.Addon>#</InputGroup.Addon>
	<InputGroup.Input
		{id}
		aria-label="Hex color"
		aria-invalid={invalid || undefined}
		aria-describedby={invalid ? errorId : undefined}
		name="hex-color"
		type="text"
		placeholder="000000"
		onfocus={() => (isFocused = true)}
		onblur={handleBlur}
		bind:value={
			() => draft,
			(value) => {
				draft = value;
				const candidate = toCandidate(value);
				if (isValidHex(candidate)) {
					colorPicker.hex = candidate;
					invalid = false;
				}
			}
		}
	/>
</InputGroup.Root>

{#if invalid}
	<p
		id={errorId}
		role="alert"
		data-slot="color-picker-hex-error"
		class="text-destructive text-sm font-medium"
	>
		Enter a 6-digit hex color (0-9, A-F).
	</p>
{/if}
