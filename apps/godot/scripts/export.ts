import { execFileSync } from 'node:child_process';
import {
	existsSync,
	lstatSync,
	mkdirSync,
	rmSync,
	statSync,
	symlinkSync,
	unlinkSync,
	writeFileSync
} from 'node:fs';
import { join, resolve } from 'node:path';

import { writeManifest } from './scene-manifest';

const addons = [
	{ repository: 'godeco-commands', name: 'godeco_commands' },
	{ repository: 'godeco-ui', name: 'godeco_ui' }
];

const project = resolve(import.meta.dirname, '..');
const website = resolve(project, '../website');
const output = join(website, 'static/godot');

// Variables that are already set take priority over these files.
for (const file of ['.env.local', '.env']) {
	const path = join(website, file);
	if (existsSync(path)) process.loadEnvFile(path);
}

function requireEnv(name: string): string {
	const value = process.env[name];
	if (!value || !existsSync(value)) {
		throw new Error(
			`${name} must point to an existing path. Set it in apps/website/.env.local`
		);
	}
	return value;
}

const godot = requireEnv('GODOT_BIN');
const modules = requireEnv('GODECO_MODULES');

function runGodot(...args: string[]) {
	execFileSync(godot, ['--headless', '--path', project, ...args], { stdio: 'inherit' });
}

mkdirSync(join(project, 'addons'), { recursive: true });
for (const { repository, name } of addons) {
	const link = join(project, 'addons', name);
	// Only ever remove a link, never a real folder or what a link points to.
	const existing = lstatSync(link, { throwIfNoEntry: false });
	if (existing) {
		if (!existing.isSymbolicLink()) throw new Error(`Expected a link at ${link}`);
		unlinkSync(link);
	}
	// A production build only has the repositories that have a release.
	if (!existsSync(join(modules, repository))) {
		console.warn(`Skipping ${name}: ${repository} is not in ${modules}`);
		continue;
	}
	const source = join(modules, repository, 'godot/addons', name);
	if (!existsSync(source)) throw new Error(`Missing addon: ${source}`);
	symlinkSync(source, link, 'junction');
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
runGodot('--import');
runGodot('--export-release', 'Web', join(output, 'index.html'));

// Godot can exit successfully without having written the export.
const [wasm, pck] = ['index.wasm', 'index.pck', 'index.js'].map((file) => {
	const path = join(output, file);
	if (!existsSync(path)) throw new Error(`Godot did not export ${file}. See the output above.`);
	return statSync(path).size;
});
writeFileSync(join(output, 'config.json'), JSON.stringify({ wasm, pck }));
const scenes = await writeManifest(project, output, godot, runGodot);

const megabytes = (bytes: number) => (bytes / 1024 / 1024).toFixed(1);
console.log(
	`Exported to ${output}: engine ${megabytes(wasm)} MB, pack ${megabytes(pck)} MB, ${scenes} scenes`
);
