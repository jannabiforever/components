<script lang="ts">
	import { Button } from '#lib/button/index.js';
	import {
		CodeBlock,
		CodeBlockActions,
		CodeBlockContent,
		CodeBlockCopyButton,
		CodeBlockFooter,
		CodeBlockHeader,
		CodeBlockTitle,
		type CodeLine
	} from '#lib/code-block/index.js';

	const source = `export function greet(name: string) {
	const text = \`Hello, \${name}\`;

	console.log(text);
	return text;
}
`;

	const diff: CodeLine[] = [
		'export function greet(name: string) {',
		{ content: "	return 'Hello, ' + name;", variant: 'removed' },
		{ content: '	return `Hello, ${name}`;', variant: 'added' },
		'}',
		'',
		{ content: "greet('Ada');", variant: 'highlighted' }
	];

	// What Shiki returns for the themes github-light and github-dark, with `light-dark()` colours.
	const keyword = { color: 'light-dark(#D73A49, #F97583)' };
	const name = { color: 'light-dark(#005CC5, #79B8FF)' };
	const tokens: CodeLine[] = [
		[
			{ content: 'const', htmlStyle: keyword },
			{ content: ' ' },
			{ content: 'answer', htmlStyle: name },
			{ content: ' = ' },
			{ content: '42', htmlStyle: name }
		],
		[{ content: '// done', color: '#6A737D', fontStyle: 1 }]
	];

	const long = Array.from({ length: 40 }, (_, index) => `step ${index + 1}`).join('\n');
	const longLine = `curl https://example.com/${'path/'.repeat(40)}`;

	let expanded = $state(false);
	let wrap = $state(false);
	let streamed = $state('const a = 1;');
</script>

<h1>Code block</h1>
<div class="demos">
	<CodeBlock data-testid="file">
		<CodeBlockHeader>
			<CodeBlockTitle>src/greet.ts</CodeBlockTitle>
			<CodeBlockActions><CodeBlockCopyButton value={source} /></CodeBlockActions>
		</CodeBlockHeader>
		<CodeBlockContent code={source} lineNumbers />
	</CodeBlock>

	<CodeBlock data-testid="diff">
		<CodeBlockContent code={diff} lineNumbers={{ from: 98 }} />
	</CodeBlock>

	<CodeBlock data-testid="floating">
		<CodeBlockActions>
			<CodeBlockCopyButton value="pnpm add svelte" label="Copy command" />
		</CodeBlockActions>
		<CodeBlockContent code="$ pnpm add svelte" />
	</CodeBlock>

	<CodeBlock data-testid="tokens"><CodeBlockContent code={tokens} /></CodeBlock>

	<CodeBlock data-testid="wrap">
		<CodeBlockHeader>
			<CodeBlockTitle>A title that is far too long to fit, so it is cut off at the end {longLine}</CodeBlockTitle>
			<CodeBlockActions>
				<Button size="xs" variant="ghost" aria-pressed={wrap} onpress={() => (wrap = !wrap)}>
					Wrap
				</Button>
			</CodeBlockActions>
		</CodeBlockHeader>
		<CodeBlockContent code={longLine} {wrap} lineNumbers />
	</CodeBlock>

	<CodeBlock data-testid="more">
		<CodeBlockContent
			id="steps"
			code={long}
			style="max-block-size: {expanded ? '40rem' : '10rem'}"
		/>
		<CodeBlockFooter>
			<Button
				size="xs"
				variant="ghost"
				aria-expanded={expanded}
				aria-controls="steps"
				onpress={() => (expanded = !expanded)}
			>
				{expanded ? 'Show less' : 'Show more'}
			</Button>
		</CodeBlockFooter>
	</CodeBlock>

	<CodeBlock data-testid="error" variant="destructive" size="sm">
		<CodeBlockContent code={'Error: connection refused\n    at connect (net.js:16)'} wrap />
	</CodeBlock>

	<CodeBlock data-testid="stream" size="sm">
		<CodeBlockContent code={streamed} />
		<CodeBlockFooter>
			<Button size="xs" variant="ghost" onpress={() => (streamed += '\nconst b = 2;')}>Add</Button>
		</CodeBlockFooter>
	</CodeBlock>

	<div dir="rtl">
		<CodeBlock data-testid="rtl">
			<CodeBlockHeader>
				<CodeBlockTitle>مثال</CodeBlockTitle>
				<CodeBlockActions><CodeBlockCopyButton value={source} label="نسخ" /></CodeBlockActions>
			</CodeBlockHeader>
			<CodeBlockContent code={diff} lineNumbers />
		</CodeBlock>
	</div>
</div>

<style>
	.demos {
		display: grid;
		grid-template-columns: minmax(0, 40rem);
		gap: calc(var(--ui-space) * 6);
	}
</style>
