import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

type Options = {
	token?: string;
	warn: (message: string) => void;
};

/**
 * Clones the latest published stable release of each addon repository into `directory`.
 * Repositories without one are skipped with a warning.
 */
export async function downloadReleases(
	repositories: string[],
	directory: string,
	{ token, warn }: Options
) {
	for (const repository of repositories) {
		const headers: Record<string, string> = {
			Accept: 'application/vnd.github+json',
			'User-Agent': 'godeco-docs'
		};
		if (token) headers.Authorization = `Bearer ${token}`;
		const response = await fetch(
			`https://api.github.com/repos/godecosystem/${repository}/releases/latest`,
			{ headers }
		);
		if (response.status === 404) {
			const found = await fetch(`https://api.github.com/repos/godecosystem/${repository}`, {
				headers
			});
			if (found.status === 404) {
				warn(`Repository ${repository} was not found or is inaccessible; skipping it.`);
				continue;
			}
			if (!found.ok) {
				throw new Error(`Could not access ${repository}: GitHub returned ${found.status}`);
			}
			warn(`No published stable release for ${repository}; skipping it.`);
			continue;
		}
		if (!response.ok) {
			throw new Error(
				`Could not fetch the latest published release for ${repository}: GitHub returned ${response.status}`
			);
		}
		const release: unknown = await response.json();
		if (
			!release ||
			typeof release !== 'object' ||
			!('tag_name' in release) ||
			typeof release.tag_name !== 'string' ||
			!/^v\d+\.\d+\.\d+$/.test(release.tag_name)
		) {
			throw new Error(`Invalid stable release tag for ${repository}`);
		}
		execFileSync(
			'git',
			[
				'clone',
				'--quiet',
				'--depth',
				'1',
				'--branch',
				release.tag_name,
				'--single-branch',
				'--',
				`https://github.com/godecosystem/${repository}.git`,
				join(directory, repository)
			],
			{ stdio: 'pipe', env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } }
		);
	}
}
