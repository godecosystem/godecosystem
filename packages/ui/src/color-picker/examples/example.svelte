<script lang="ts">
	import * as ColorPicker from '@repo/ui/color-picker';
</script>

<ColorPicker.Provider initial="#3B82F6">
	<div class="space-y-3">
		<ColorPicker.Area />
		<ColorPicker.HueSlider />
		<ColorPicker.HexInput id="brand-color" />
		<ColorPicker.RgbInput id="brand-rgb" />
		<ColorPicker.HsvInput id="brand-hsv" />
		<ColorPicker.Color><div class="p-3">Preview</div></ColorPicker.Color>
	</div>
</ColorPicker.Provider>
