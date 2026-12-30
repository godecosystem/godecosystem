<script lang="ts">
	import * as ColorPicker from '../index';
</script>

<ColorPicker.Provider initial="#336699">
	<ColorPicker.Area />
	<ColorPicker.HueSlider />
	<ColorPicker.HexInput id="color-hex" />
	<ColorPicker.RgbInput id="color-rgb" />
	<ColorPicker.HsvInput id="color-hsv" />
	<ColorPicker.Color>Preview</ColorPicker.Color>
</ColorPicker.Provider>
