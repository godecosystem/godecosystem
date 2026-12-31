import { asset } from '$app/paths';
import * as v from 'valibot';

export type SceneNode = {
	name: string;
	type: string;
	icon: string;
	script: string | null;
	children: SceneNode[];
};

const sceneNodeSchema: v.GenericSchema<SceneNode> = v.object({
	name: v.string(),
	type: v.string(),
	icon: v.string(),
	script: v.nullable(v.string()),
	children: v.array(v.lazy(() => sceneNodeSchema))
});
const manifestSchema = v.record(v.string(), sceneNodeSchema);

/** URL of a file in the Godot export. Only works in the browser. */
export function exportUrl(file: string) {
	// The export is gitignored, so asset() cannot type it. Locate it beside a committed file.
	return new URL(`godot/${file}`, new URL(asset('favicon.png'), location.href));
}

let manifest: Promise<v.InferOutput<typeof manifestSchema>> | undefined;

async function fetchManifest() {
	const response = await fetch(exportUrl('manifest.json'));
	if (!response.ok) throw new Error('Preview unavailable');
	return v.parse(manifestSchema, await response.json());
}

/** Finds a scene by its path, or by a folder that contains exactly one scene. */
export async function findScene(scene: string): Promise<{ path: string; tree: SceneNode }> {
	manifest ??= fetchManifest().catch((error: unknown) => {
		manifest = undefined;
		throw error;
	});
	const scenes = await manifest;
	const paths = scenes[scene]
		? [scene]
		: Object.keys(scenes).filter(
				(path) => path.slice(0, path.lastIndexOf('/')) === scene.replace(/\/$/, '')
			);
	if (paths.length !== 1) throw new Error('Example not found');
	return { path: paths[0], tree: scenes[paths[0]] };
}
