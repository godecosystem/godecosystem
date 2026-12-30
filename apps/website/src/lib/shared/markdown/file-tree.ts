export type FileTreeEntry = {
	name: string;
	folder: boolean;
	children: FileTreeEntry[];
	open?: boolean;
	disabled?: boolean;
};

export function parseFileTree(source: string, options = '{}'): FileTreeEntry[] {
	const root: FileTreeEntry[] = [];
	const parents: FileTreeEntry[] = [];
	const lines = source.split(/\r?\n/);
	if (lines.length > 500) throw new Error('File tree exceeds 500 lines');

	for (const [index, line] of lines.entries()) {
		if (!line.trim()) continue;
		const match = /^( *)(\S(?:.*\S)?)$/.exec(line);
		if (!match || match[1].length % 2 !== 0) {
			throw new Error(`File tree line ${index + 1} must use two-space indentation`);
		}
		const depth = match[1].length / 2;
		if (depth > 32 || depth > parents.length) {
			throw new Error(`Invalid file tree nesting on line ${index + 1}`);
		}
		const folder = match[2].endsWith('/');
		const name = folder ? match[2].slice(0, -1) : match[2];
		if (!name || name.includes('/') || name === '.' || name === '..') {
			throw new Error(`Invalid file tree name on line ${index + 1}`);
		}
		const siblings = depth === 0 ? root : parents[depth - 1].children;
		if (siblings.some((entry) => entry.name === name)) {
			throw new Error(`Duplicate file tree entry on line ${index + 1}: ${name}`);
		}
		const entry: FileTreeEntry = { name, folder, children: [] };
		siblings.push(entry);
		parents.length = depth;
		if (folder) parents.push(entry);
	}
	if (!root.length) throw new Error('File tree must not be empty');

	let parsed: unknown;
	try {
		parsed = JSON.parse(options);
	} catch (error) {
		if (!(error instanceof SyntaxError)) throw error;
		throw new Error(`Invalid file tree options JSON: ${error.message}`, { cause: error });
	}
	if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
		throw new Error('File tree options must be an object');
	}
	const entriesByPath = new Map<string, FileTreeEntry>();
	function indexEntries(entries: FileTreeEntry[], parent = '') {
		for (const entry of entries) {
			const path = parent ? `${parent}/${entry.name}` : entry.name;
			entriesByPath.set(path, entry);
			indexEntries(entry.children, path);
		}
	}
	indexEntries(root);
	for (const [option, paths] of Object.entries(parsed)) {
		if (option !== 'open' && option !== 'disabled') {
			throw new Error(`Unknown file tree option: ${option}`);
		}
		if (!Array.isArray(paths) || !paths.every((path) => typeof path === 'string')) {
			throw new Error(`File tree option "${option}" must be an array of paths`);
		}
		for (const path of paths) {
			const entry = entriesByPath.get(path);
			if (!entry) throw new Error(`Unknown file tree path in "${option}": ${path}`);
			if (option === 'disabled') {
				entry.disabled = true;
			} else {
				if (!entry.folder)
					throw new Error(`File tree path in "open" must be a folder: ${path}`);
				const segments = path.split('/');
				for (let length = 1; length <= segments.length; length++) {
					entriesByPath.get(segments.slice(0, length).join('/'))!.open = true;
				}
			}
		}
	}
	return root;
}
