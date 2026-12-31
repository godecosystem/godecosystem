extends Node

## Runs each example in its own SubViewport, stacked in the one canvas.
## The website owns the layout, sizes the canvas and copies each part into its preview.


class Slot:
	var viewport: SubViewport
	var view: TextureRect
	var hovered: bool = false


const DARK_THEME: Theme = preload("res://dark_theme.tres")
const LIGHT_THEME: Theme = preload("res://light_theme.tres")

var _window: JavaScriptObject
# Callbacks must stay referenced, or JavaScript can no longer call them.
var _callbacks: Array[JavaScriptObject] = []
var _slots: Dictionary[int, Slot] = {}
## The example that receives the keyboard.
var _active: int = -1


func _ready() -> void:
	if not OS.has_feature("web"):
		return
	Engine.max_fps = 60
	_window = JavaScriptBridge.get_interface("window")
	_expose("godecoAdd", _on_add)
	_expose("godecoRemove", _on_remove)
	_expose("godecoPlace", _on_place)
	_expose("godecoVisible", _on_visible)
	_expose("godecoPointer", _on_pointer)
	_expose("godecoHover", _on_hover)
	_expose("godecoFocus", _on_focus)
	_expose("godecoBlur", _on_blur)
	_expose("godecoTheme", _on_theme)
	RenderingServer.frame_post_draw.connect(func() -> void: _window.godecoFrame())
	_window.godecoOnReady()


func _expose(function_name: String, method: Callable) -> void:
	var callback: JavaScriptObject = JavaScriptBridge.create_callback(method)
	_callbacks.append(callback)
	_window[function_name] = callback


## [dark]
## Merged into the default theme, so it also reaches popups and controls outside an example's
## own branch, while themes set by an example still win.
func _on_theme(args: Array) -> void:
	var source: Theme = DARK_THEME if bool(args[0]) else LIGHT_THEME
	var target: Theme = ThemeDB.get_default_theme()
	target.default_font = source.default_font
	target.default_font_size = source.default_font_size
	target.merge_with(source)


## [id, scene path]
func _on_add(args: Array) -> void:
	var id: int = int(args[0])
	var path: String = str(args[1])
	var scene: PackedScene = load(path) as PackedScene
	var root: Node = scene.instantiate() if scene else null
	if root == null:
		_window.godecoOnError(id, "Could not load %s" % path)
		return

	var slot := Slot.new()
	slot.viewport = SubViewport.new()
	slot.viewport.transparent_bg = true
	slot.viewport.gui_embed_subwindows = true
	slot.viewport.size_2d_override_stretch = true
	slot.viewport.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(slot.viewport)
	slot.viewport.add_child(root)

	slot.view = TextureRect.new()
	slot.view.texture = slot.viewport.get_texture()
	slot.view.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	slot.view.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var material := CanvasItemMaterial.new()
	material.blend_mode = CanvasItemMaterial.BLEND_MODE_PREMULT_ALPHA
	slot.view.material = material
	add_child(slot.view)
	_slots[id] = slot


## [id]
func _on_remove(args: Array) -> void:
	var id: int = int(args[0])
	var slot: Slot = _slots.get(id)
	if slot == null:
		return
	slot.viewport.queue_free()
	slot.view.queue_free()
	_slots.erase(id)
	if _active == id:
		_active = -1


## [id, css width, css height, canvas y, canvas width, canvas height]
func _on_place(args: Array) -> void:
	var slot: Slot = _slots.get(int(args[0]))
	if slot == null:
		return
	var pixels := Vector2i(int(args[4]), int(args[5]))
	if slot.viewport.size != pixels:
		slot.viewport.size = pixels
	var logical_size := Vector2i(int(args[1]), int(args[2]))
	if slot.viewport.size_2d_override != logical_size:
		slot.viewport.size_2d_override = logical_size
	slot.view.position = Vector2(0, float(args[3]))
	slot.view.size = Vector2(pixels)


## [id, visible]
func _on_visible(args: Array) -> void:
	var slot: Slot = _slots.get(int(args[0]))
	if slot == null:
		return
	slot.viewport.render_target_update_mode = (
		SubViewport.UPDATE_ALWAYS if bool(args[1]) else SubViewport.UPDATE_DISABLED
	)
	slot.viewport.process_mode = Node.PROCESS_MODE_INHERIT if bool(args[1]) else Node.PROCESS_MODE_DISABLED
	slot.view.visible = bool(args[1])


## [id, type, x, y, button, button mask, wheel delta, double click]
func _on_pointer(args: Array) -> void:
	var id: int = int(args[0])
	var slot: Slot = _slots.get(id)
	if slot == null:
		return
	var type: String = str(args[1])
	var position := Vector2(float(args[2]), float(args[3]))
	var event: InputEventMouse
	if type == "move":
		event = InputEventMouseMotion.new()
	else:
		var click := InputEventMouseButton.new()
		click.button_index = int(args[4]) as MouseButton
		click.pressed = type == "down"
		click.factor = float(args[6])
		click.double_click = bool(args[7])
		event = click
		if click.pressed:
			_active = id
	event.button_mask = int(args[5]) as MouseButtonMask
	event.position = position
	event.global_position = position
	slot.viewport.push_input(event, true)
func _on_hover(args: Array) -> void:
	var slot: Slot = _slots.get(int(args[0]))
	if slot == null or slot.hovered == bool(args[1]):
		return
	slot.hovered = bool(args[1])
	if slot.hovered:
		slot.viewport.notify_mouse_entered()
	else:
		slot.viewport.notify_mouse_exited()


## [id, from keyboard]
func _on_focus(args: Array) -> void:
	var id: int = int(args[0])
	var slot: Slot = _slots.get(id)
	if slot == null:
		return
	_active = id
	if bool(args[1]) and slot.viewport.gui_get_focus_owner() == null:
		_focus_first_control(slot.viewport.get_child(0))


## Godot does not move to a first control by itself when Tab is pressed.
func _focus_first_control(root: Node) -> void:
	var control: Control = root as Control
	if control == null:
		return
	if control.focus_mode != Control.FOCUS_ALL:
		control = control.find_next_valid_focus()
	if control:
		control.grab_focus()


## [id]
func _on_blur(args: Array) -> void:
	var slot: Slot = _slots.get(int(args[0]))
	if slot:
		slot.viewport.gui_release_focus()


## The engine canvas receives the keys, and they belong to the last used example.
func _input(event: InputEvent) -> void:
	if event is InputEventKey and _slots.has(_active):
		_slots[_active].viewport.push_input(event, true)
		get_viewport().set_input_as_handled()
