// Writes RULES.md from the rules the code runs, so the page shows what the code does. To rewrite it:
// pnpm test avatar-rules --project=chromium --update-snapshots
// @ts-ignore This package has no Node types, and nothing else here needs them.
import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import {
	imageRules,
	needsFallback,
	startImage,
	type ImageLoad,
	type ImageSignal
} from '../../headless-ui/src/lib/avatar/image-load.js';

const states = Object.keys(imageRules) as ImageLoad[];
const signals = Object.keys(imageRules.loading) as ImageSignal[];

const arrows = states.flatMap((from) =>
	signals.flatMap((signal) => {
		const to = imageRules[from][signal];
		return to ? [{ from, signal, to }] : [];
	})
);

const page = `<!-- Written by packages/ui/tests/avatar-rules.spec.ts. Run that instead of editing. -->

# Avatar rules

\`\`\`mermaid
stateDiagram-v2
    [*] --> ${startImage('a')}: src
    [*] --> ${startImage('')}: no src
${arrows.map(({ from, signal, to }) => `    ${from} --> ${to}: ${signal}`).join('\n')}
\`\`\`

A new \`src\` starts over from the top, whatever the state. New data with the same \`src\` does not.

| State | Shows | On \`load\` | On \`error\` |
| --- | --- | --- | --- |
${states
	.map((state) => {
		const shows = !needsFallback[state]
			? 'image'
			: state === 'loading'
				? 'fallback, with the image painting over it'
				: 'fallback';
		const [load, error] = signals.map((signal) => imageRules[state][signal] ?? 'ignored');
		return `| ${state} | ${shows} | ${load} | ${error} |`;
	})
	.join('\n')}

## What the browser does on its own

| Browser | Avatar |
| --- | --- |
| Loads a server-rendered image before the page's code runs, so its \`load\` or \`error\` is missed. | Asks the image for its result when it attaches. |
| Keeps showing the previous image while a new \`src\` loads, which can be another person. | Needs a new \`<img>\` for each \`src\`, with \`{#key}\`. |
| Reports an error for \`src=""\`. | Treats it as no \`src\`, and makes no \`<img>\`. |
| Loads again when \`srcset\` picks another file. | Lets \`loaded\` and \`failed\` change into each other. |
`;

test('RULES.md matches the rules', () => {
	const file = new URL('../../headless-ui/src/lib/avatar/RULES.md', import.meta.url);
	if (['all', 'changed'].includes(test.info().config.updateSnapshots)) writeFileSync(file, page);
	expect(readFileSync(file, 'utf8')).toBe(page);
});
