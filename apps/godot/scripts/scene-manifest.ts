import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

type ExportedNode = {
	name: string;
	classes: string[];
	script: string | null;
	children: ExportedNode[];
};

type ManifestNode = {
	name: string;
	type: string;
	icon: string;
	script: string | null;
	children: ManifestNode[];
};

/** Downloads a file from the Godot repository once. Returns undefined if it does not exist. */
async function download(tag: string, path: string, cache: string) {
	const cached = join(cache, path.replaceAll('/', '_'));
	if (existsSync(cached)) return cached;
	const url = `https://raw.githubusercontent.com/godotengine/godot/${tag}/${path}`;
	const response = await fetch(url);
	if (response.status === 404) return undefined;
	if (!response.ok) throw new Error(`Could not download ${url}: ${response.status}`);
	mkdirSync(cache, { recursive: true });
	writeFileSync(cached, await response.text());
	return cached;
}

/**
 * Adds manifest.json to the export, plus the scripts and Godot editor icons it refers to.
 * The icons are MIT licensed, so Godot's license is copied next to them.
 */
export async function writeManifest(
	project: string,
	output: string,
	godot: string,
	runGodot: (...args: string[]) => void
) {
	const file = join(output, 'manifest.json');
	runGodot('--script', 'res://scripts/manifest.gd', '--', file);
	if (!existsSync(file))
		throw new Error('Godot did not write manifest.json. See the output above.');
	const scenes: Record<string, ExportedNode> = JSON.parse(readFileSync(file, 'utf8'));

	// "4.8.stable.official.abc123" is tagged "4.8-stable".
	const version = execFileSync(godot, ['--version'], { encoding: 'utf8' });
	const [, number, status] = version.match(/^(\d+(?:\.\d+)+)\.([a-z]+\d*)/) ?? [];
	if (!number) throw new Error(`Unrecognized Godot version: ${version}`);
	const tag = `${number}-${status}`;
	const cache = join(project, '.godot/editor-icons', tag);
	const icons = join(output, 'icons');
	mkdirSync(icons, { recursive: true });

	async function addIcon(name: string) {
		const source = await download(tag, `editor/icons/${name}.svg`, cache);
		if (source) copyFileSync(source, join(icons, `${name}.svg`));
		return source !== undefined;
	}

	// Scripts embedded in a scene have no file to show, so they are left out.
	function addSource(script: string | null) {
		if (!script?.endsWith('.gd')) return null;
		const path = script.replace('res://', '');
		const target = join(output, 'sources', path);
		mkdirSync(dirname(target), { recursive: true });
		copyFileSync(join(project, path), target);
		return script;
	}

	// Classes without their own icon use the closest parent's.
	async function resolveNode({
		name,
		classes,
		script,
		children
	}: ExportedNode): Promise<ManifestNode> {
		let icon: string | undefined;
		for (const candidate of classes) {
			if (await addIcon(candidate)) {
				icon = candidate;
				break;
			}
		}
		if (!icon) throw new Error(`No Godot icon for ${classes[0]}`);
		const resolved: ManifestNode[] = [];
		for (const child of children) resolved.push(await resolveNode(child));
		return { name, type: classes[0], icon, script: addSource(script), children: resolved };
	}

	const manifest: Record<string, ManifestNode> = {};
	for (const [path, root] of Object.entries(scenes)) manifest[path] = await resolveNode(root);
	writeFileSync(file, JSON.stringify(manifest));

	const license = await download(tag, 'LICENSE.txt', cache);
	if (!license || !(await addIcon('Script'))) throw new Error(`Missing Godot files for ${tag}`);
	copyFileSync(license, join(icons, 'LICENSE.txt'));
	return Object.keys(manifest).length;
}
