extends SceneTree
## Recolors the extracted editor themes to match the website (apps/website/src/app.css).
## godot --headless --path apps/godot --script res://scripts/style_themes.gd

const PALETTES: Dictionary[String, Dictionary] = {
	"res://dark_theme.tres": {
		"background": Color("09090b"),
		"foreground": Color("e4e4e7"),
		"card": Color("101013"),
		"muted": Color("18181b"),
		"muted_foreground": Color("9f9fa9"),
		"border": Color("27272a"),
		"border_active": Color("3f3f47"),
		"ring": Color("71717b"),
		"primary": Color("50a2ff"),
	},
	"res://light_theme.tres": {
		"background": Color("f7f7f7"),
		"foreground": Color("27272a"),
		"card": Color("fafafa"),
		"muted": Color("f0f0f1"),
		"muted_foreground": Color("52525c"),
		"border": Color("e4e4e7"),
		"border_active": Color("d4d4d8"),
		"ring": Color("71717b"),
		"primary": Color("155dfc"),
	},
}

var _theme: Theme
var _colors: Dictionary


func _initialize() -> void:
	for path: String in PALETTES:
		_theme = load(path) as Theme
		_colors = PALETTES[path]
		_style_surfaces()
		_style_controls()
		_style_text()
		_style_shared()
		var error: Error = ResourceSaver.save(_theme, path)
		print(path, ": ", error_string(error))
	quit()


func _color(token: String) -> Color:
	return _colors[token]


## Replaces a style with a copy, because the editor shares one style between many items.
func _box(type: String, item: String, bg: Color, border: Color, width: int = 1) -> void:
	var source: StyleBox = _theme.get_stylebox(item, type)
	var box := StyleBoxFlat.new()
	if source is StyleBoxFlat:
		box = source.duplicate() as StyleBoxFlat
	else:
		for side: int in 4:
			box.set_content_margin(side as Side, source.get_content_margin(side as Side))
	box.draw_center = bg.a > 0.0
	box.bg_color = bg
	box.border_color = border
	box.set_border_width_all(width)
	box.shadow_size = 0
	_theme.set_stylebox(item, type, box)


func _style_surfaces() -> void:
	for type: String in [
		"Panel", "PanelContainer", "PopupPanel", "TooltipPanel", "PopupMenu", "AcceptDialog"
	]:
		_box(type, "panel", _color("card"), _color("border"))
	_box("TabContainer", "panel", _color("card"), _color("border"))
	_box("ItemList", "panel", _color("card"), _color("border"))
	_box("PopupMenu", "hover", _color("muted"), _color("muted"), 0)


## Buttons follow the website's outline button, and fields its inputs.
func _style_controls() -> void:
	for type: String in ["Button", "OptionButton", "MenuButton"]:
		_box(type, "normal", _color("card"), _color("border"))
		_box(type, "hover", _color("muted"), _color("border"))
		_box(type, "pressed", _color("muted"), _color("border_active"))
		_box(type, "hover_pressed", _color("muted"), _color("border_active"))
		_box(type, "disabled", Color(_color("card"), 0.5), Color(_color("border"), 0.5))
		_box(type, "focus", Color.TRANSPARENT, Color(_color("ring"), 0.5), 2)
	for type: String in ["LineEdit", "TextEdit", "CodeEdit"]:
		_box(type, "normal", _color("background"), _color("border"))
		_box(type, "read_only", _color("muted"), _color("border"))
		_box(type, "focus", Color.TRANSPARENT, _color("ring"))
	_box("ProgressBar", "background", _color("border"), _color("border"), 0)
	_box("ProgressBar", "fill", _color("primary"), _color("primary"), 0)


func _style_text() -> void:
	for type: String in _theme.get_color_type_list():
		for item: String in _theme.get_color_list(type):
			var color: Color = _theme.get_color(item, type)
			var is_text: bool = item.begins_with("font") or item == "default_color"
			# Colored text, outlines and shadows keep their editor value.
			if not is_text or color.s > 0.2 or "outline" in item or "shadow" in item:
				continue
			var muted: bool = (
				"disabled" in item or "placeholder" in item or "readonly" in item
				or "uneditable" in item
			)
			_theme.set_color(item, type, _color("muted_foreground" if muted else "foreground"))


## The website has square corners, and its own blue in place of the editor's.
func _style_shared() -> void:
	for type: String in _theme.get_stylebox_type_list():
		for item: String in _theme.get_stylebox_list(type):
			var box: StyleBoxFlat = _theme.get_stylebox(item, type) as StyleBoxFlat
			if box:
				box.set_corner_radius_all(0)
				box.bg_color = _accent(box.bg_color)
				box.border_color = _accent(box.border_color)
	for type: String in _theme.get_color_type_list():
		for item: String in _theme.get_color_list(type):
			_theme.set_color(item, type, _accent(_theme.get_color(item, type)))


func _accent(color: Color) -> Color:
	var is_blue: bool = color.s > 0.5 and color.h > 0.55 and color.h < 0.68
	return Color(_color("primary"), color.a) if is_blue else color
