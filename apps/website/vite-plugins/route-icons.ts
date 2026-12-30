import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import ts from 'typescript';
import type { Plugin } from 'vite';

const VIRTUAL_MODULE_ID = 'virtual:route-icons';
const RESOLVED_VIRTUAL_MODULE_ID = `\0${VIRTUAL_MODULE_ID}`;
const ICON_CONFIG_VARIABLES = new Set([
	'routeDefinitions',
	'routeGroupDefinitions',
	'docNavigation'
]);

type RouteIconsOptions = {
	filePaths: string[];
};

const require = createRequire(import.meta.url);
const lucideDistPath = path.dirname(require.resolve('@lucide/svelte'));
const lucideIconPaths = new Map<string, string>();

const lucideIconsSource = ts.createSourceFile(
	'icons/index.d.ts',
	readFileSync(path.join(lucideDistPath, 'icons/index.d.ts'), 'utf8'),
	ts.ScriptTarget.Latest,
	true
);

for (const statement of lucideIconsSource.statements) {
	if (
		!ts.isExportDeclaration(statement) ||
		!statement.moduleSpecifier ||
		!ts.isStringLiteral(statement.moduleSpecifier) ||
		!statement.exportClause ||
		!ts.isNamedExports(statement.exportClause)
	) {
		continue;
	}

	const iconPath = statement.moduleSpecifier.text.replace(/^\.\/|\.svelte$/g, '');
	for (const element of statement.exportClause.elements) {
		if (element.propertyName?.text === 'default') {
			lucideIconPaths.set(element.name.text, iconPath);
		}
	}
}

function isNamedProperty(node: ts.Node, name: string): node is ts.PropertyAssignment {
	return (
		ts.isPropertyAssignment(node) &&
		(ts.isIdentifier(node.name) || ts.isStringLiteral(node.name)) &&
		node.name.text === name
	);
}

function getConfiguredIconNames(source: ts.SourceFile): Set<string> {
	const iconNames = new Set<string>();

	const visitConfig = (node: ts.Node, skipMetadata: boolean) => {
		if (skipMetadata && isNamedProperty(node, 'metadata')) return;
		if (isNamedProperty(node, 'icon')) {
			if (!ts.isStringLiteral(node.initializer)) {
				throw new Error('Route icon values must be string literals.');
			}
			iconNames.add(node.initializer.text);
		}
		ts.forEachChild(node, (child) => visitConfig(child, skipMetadata));
	};

	for (const statement of source.statements) {
		if (!ts.isVariableStatement(statement)) continue;

		for (const declaration of statement.declarationList.declarations) {
			if (
				ts.isIdentifier(declaration.name) &&
				ICON_CONFIG_VARIABLES.has(declaration.name.text) &&
				declaration.initializer
			) {
				visitConfig(declaration.initializer, declaration.name.text === 'routeDefinitions');
			}
		}
	}

	return iconNames;
}

function generateModuleSource(configPaths: string[]): string {
	const iconNames = new Set<string>();
	for (const configPath of configPaths) {
		const configSource = ts.createSourceFile(
			configPath,
			readFileSync(configPath, 'utf8'),
			ts.ScriptTarget.Latest,
			true
		);
		for (const name of getConfiguredIconNames(configSource)) iconNames.add(name);
	}
	const canonical = (name: string) =>
		name.replace(/(^|-)([a-z])/g, (_, _separator: string, letter: string) =>
			letter.toUpperCase()
		);
	const unknownIcons = [...iconNames].filter((name) => !lucideIconPaths.has(canonical(name)));

	if (unknownIcons.length > 0) {
		throw new Error(
			`Unknown Lucide icon${unknownIcons.length === 1 ? '' : 's'}: ${unknownIcons.join(', ')}`
		);
	}

	const names = [...new Set([...iconNames].map(canonical))]
		.sort((a, b) => a.localeCompare(b))
		.map((name) => ({
			name,
			path: lucideIconPaths.get(name)
		}));
	return [
		...names.map(({ name, path }) => `import ${name} from '@lucide/svelte/icons/${path}';`),
		`export default { ${[
			...names.map(({ name }) => name),
			...[...iconNames]
				.filter((name) => name !== canonical(name))
				.map((name) => `${JSON.stringify(name)}: ${canonical(name)}`)
		].join(', ')} };`
	].join('\n');
}

export function routeIcons(options: RouteIconsOptions): Plugin {
	let absoluteConfigPaths: string[] = [];

	return {
		name: 'route-icons',
		configResolved(config) {
			absoluteConfigPaths = options.filePaths.map((filePath) =>
				path.resolve(config.root, filePath)
			);
		},
		resolveId(id) {
			return id === VIRTUAL_MODULE_ID ? RESOLVED_VIRTUAL_MODULE_ID : null;
		},
		load(id) {
			if (id !== RESOLVED_VIRTUAL_MODULE_ID) return null;
			if (!absoluteConfigPaths.length) this.error('Route icon config path was not resolved.');

			for (const configPath of absoluteConfigPaths) this.addWatchFile(configPath);
			try {
				return generateModuleSource(absoluteConfigPaths);
			} catch (error) {
				this.error(error instanceof Error ? error.message : String(error));
			}
		},
		handleHotUpdate(context) {
			if (!absoluteConfigPaths.includes(path.resolve(context.file))) return;

			const virtualModule = context.server.moduleGraph.getModuleById(
				RESOLVED_VIRTUAL_MODULE_ID
			);
			if (virtualModule) {
				context.server.moduleGraph.invalidateModule(virtualModule);
				return [virtualModule];
			}
		}
	};
}
