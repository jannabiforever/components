// CSS ignores a misspelled custom property without an error, so catch it here.
import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const src = fileURLToPath(new URL('../src/', import.meta.url));
const defined = new Set(
	[...readFileSync(src + 'lib/tokens.css', 'utf8').matchAll(/(--ui-[\w-]+)\s*:/g)].map((m) => m[1])
);

let failed = false;
for (const file of globSync('**/*.{svelte,css,ts}', { cwd: src })) {
	const lines = readFileSync(src + file, 'utf8').split('\n');
	for (const [index, line] of lines.entries()) {
		// Skips names built at run time, such as var(--ui-{name}).
		for (const [, name] of line.matchAll(/var\(\s*(--[\w-]+)(?=\s*[,)])/g)) {
			if (defined.has(name) || name.startsWith('--_')) continue;
			console.error(
				`src/${file}:${index + 1} uses ${name}. Use a token from tokens.css, or --_name for a private variable.`
			);
			failed = true;
		}
	}
}
if (failed) process.exit(1);
