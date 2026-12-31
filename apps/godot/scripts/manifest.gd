extends SceneTree

## Writes the node tree of every addon scene to the JSON file named after `--`.
## Reads each scene file as saved, so it lists the same nodes as the editor's Scene dock.


class NodeInfo:
	var type: String
	var script_path: String


func _initialize() -> void:
	var arguments: PackedStringArray = OS.get_cmdline_user_args()
	if arguments.size() != 1:
		_fail("Expected an output path after --")
		return
	var scenes: Dictionary[String, Dictionary] = {}
	for path: String in _find_scenes("res://addons"):
		var scene: PackedScene = load(path) as PackedScene
		if scene == null:
			_fail("Could not load %s" % path)
			return
		scenes[path] = _read_tree(scene.get_state())
	var file: FileAccess = FileAccess.open(arguments[0], FileAccess.WRITE)
	if file == null:
		_fail("Could not write %s" % arguments[0])
		return
	file.store_string(JSON.stringify(scenes))
	file.close()
	quit()


func _fail(message: String) -> void:
	push_error(message)
	quit(1)


func _find_scenes(folder: String) -> PackedStringArray:
	var scenes: PackedStringArray = []
	for file: String in DirAccess.get_files_at(folder):
		if file.ends_with(".tscn"):
			scenes.append(folder.path_join(file))
	for child: String in DirAccess.get_directories_at(folder):
		scenes.append_array(_find_scenes(folder.path_join(child)))
	return scenes


func _read_tree(state: SceneState) -> Dictionary:
	var nodes: Dictionary[String, Dictionary] = {}
	for index: int in state.get_node_count():
		var info: NodeInfo = _read_node(state, index)
		# An empty type means the entry only overrides a node inside an instanced scene.
		if info.type.is_empty():
			continue
		var path: String = String(state.get_node_path(index))
		var node: Dictionary = _add_node(nodes, path)
		node["name"] = String(state.get_node_name(index))
		node["classes"] = _class_chain(info.type)
		node["script"] = null if info.script_path.is_empty() else info.script_path
	return nodes["."]


## Returns the node at the path, first adding it and any missing parents as plain nodes.
func _add_node(nodes: Dictionary[String, Dictionary], path: String) -> Dictionary:
	if nodes.has(path):
		return nodes[path]
	var node: Dictionary = {
		"name": path.get_file(), "classes": _class_chain("Node"), "script": null, "children": []
	}
	nodes[path] = node
	if path != ".":
		var parent: Dictionary = _add_node(nodes, path.get_base_dir())
		var siblings: Array = parent["children"]
		siblings.append(node)
	return node


func _read_node(state: SceneState, index: int) -> NodeInfo:
	var info: NodeInfo = NodeInfo.new()
	var instance: PackedScene = state.get_node_instance(index)
	if instance != null:
		info = _read_node(instance.get_state(), 0)
	else:
		info.type = String(state.get_node_type(index))
	for property: int in state.get_node_property_count(index):
		if state.get_node_property_name(index, property) == &"script":
			var script: Script = state.get_node_property_value(index, property) as Script
			info.script_path = "" if script == null else script.resource_path
	return info


func _class_chain(type: String) -> PackedStringArray:
	var classes: PackedStringArray = []
	var current: String = type
	while not current.is_empty():
		classes.append(current)
		current = String(ClassDB.get_parent_class(current))
	return classes
