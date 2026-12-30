<script lang="ts">
	import {
		ResizableGroup,
		ResizableHandle,
		ResizablePanel,
		type PanelLayout
	} from '#lib/resizable/index.js';

	let collapsed = $state(false);
	let wide = $state(true);
	let extra = $state(true);
	let changes = $state(0);
	const saved: PanelLayout = { size: '250px', collapsed: true };
	let commits = $state<PanelLayout[]>([]);
</script>

<h1>Resizable</h1>

<h2>Nested</h2>
<div class="frame" style="height: 14rem" data-testid="nested">
	<ResizableGroup>
		<ResizablePanel defaultSize="50%"><p class="fill">One</p></ResizablePanel>
		<ResizableHandle label="One" grip />
		<ResizablePanel defaultSize="50%">
			<ResizableGroup orientation="vertical">
				<ResizablePanel defaultSize="25%"><p class="fill">Two</p></ResizablePanel>
				<ResizableHandle label="Two" grip />
				<ResizablePanel defaultSize="75%"><p class="fill">Three</p></ResizablePanel>
			</ResizableGroup>
		</ResizablePanel>
	</ResizableGroup>
</div>

<h2>A sidebar that keeps its pixels and collapses</h2>
<p>
	<button type="button" onclick={() => (collapsed = !collapsed)}>Toggle files</button>
	<button type="button" onclick={() => (wide = !wide)}>Change width</button>
</p>
<div class="frame" style:width={wide ? '801px' : '501px'} data-testid="sidebar">
	<ResizableGroup>
		<ResizablePanel
			id="files"
			defaultSize="200px"
			minSize="120px"
			maxSize="50%"
			belowMin={{ collapseTo: '0px' }}
			bind:collapsed
			onsizechange={() => changes++}
			onsizecommit={(layout) => (commits = [...commits, layout])}
		>
			<div class="fill"><a href="#files">Files</a></div>
		</ResizablePanel>
		<ResizableHandle label="Files" />
		<ResizablePanel id="editor" defaultSize="100%" minSize="100px">
			<iframe
				title="Preview"
				srcdoc="<meta name='color-scheme' content='light dark'><p>An iframe</p>"
			></iframe>
		</ResizablePanel>
	</ResizableGroup>
</div>
<p>
	Changes: <output data-testid="changes">{changes}</output>, finished:
	<output data-testid="commits">{JSON.stringify(commits)}</output>
</p>

<h2>Three panels, one push reaches the next</h2>
<p><button type="button" onclick={() => (extra = !extra)}>Toggle C</button></p>
<div class="frame" style="width: 802px" data-testid="three">
	<ResizableGroup>
		<ResizablePanel id="a" defaultSize="25%" minSize="10%" belowMin={{ collapseTo: '5%' }}>
			<p class="fill">A</p>
		</ResizablePanel>
		<ResizableHandle label="A" grip />
		<ResizablePanel id="b" defaultSize="50%" minSize="20%"><p class="fill">B</p></ResizablePanel>
		{#if extra}
			<ResizableHandle label="B" grip />
			<ResizablePanel id="c" defaultSize="25%" minSize="10%"><p class="fill">C</p></ResizablePanel>
		{/if}
	</ResizableGroup>
</div>

<h2>Vertical</h2>
<div class="frame" style="height: 301px" data-testid="vertical">
	<ResizableGroup orientation="vertical">
		<ResizablePanel id="top" defaultSize="25%"><p class="fill">Header</p></ResizablePanel>
		<ResizableHandle label="Header" />
		<ResizablePanel id="bottom" defaultSize="75%"><p class="fill">Content</p></ResizablePanel>
	</ResizableGroup>
</div>

<h2>A saved layout, with the sidebar at the end</h2>
<div class="frame" style="width: 801px" data-testid="saved">
	<ResizableGroup>
		<ResizablePanel id="main" defaultSize="100%"><p class="fill">Main</p></ResizablePanel>
		<ResizableHandle label="Main" />
		<ResizablePanel
			id="details"
			defaultSize="200px"
			minSize="100px"
			belowMin={{ collapseTo: '0px' }}
			{...saved}
		>
			<p class="fill">Details</p>
		</ResizablePanel>
	</ResizableGroup>
</div>

<h2>Right to left</h2>
<div class="frame" style="width: 401px" dir="rtl" data-testid="rtl">
	<ResizableGroup>
		<ResizablePanel id="first" defaultSize="50%"><p class="fill">واحد</p></ResizablePanel>
		<ResizableHandle label="واحد" grip />
		<ResizablePanel id="second" defaultSize="50%"><p class="fill">اثنان</p></ResizablePanel>
	</ResizableGroup>
</div>

<style>
	.frame {
		box-sizing: content-box;
		height: 8rem;
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-lg);
	}
	.fill {
		display: grid;
		place-items: center;
		height: 100%;
		margin: 0;
	}
	iframe {
		display: block;
		width: 100%;
		height: 100%;
		border: 0;
	}
</style>
