<script lang="ts">
	import {
		Breadcrumb,
		BreadcrumbEllipsis,
		BreadcrumbItem,
		BreadcrumbLink,
		BreadcrumbList,
		BreadcrumbPage,
		BreadcrumbSeparator
	} from '#lib/breadcrumb/index.js';

	const hidden = [
		{ href: '/tokens', text: 'Tokens' },
		{ href: '/icon', text: 'Icon' }
	];
	let expanded = $state(false);

	// The button is gone after it is pressed, so focus goes to the first link it revealed.
	const focusFirst = (item: HTMLElement) => item.querySelector('a')?.focus();
</script>

<h1>Breadcrumb</h1>

<h2>Basic</h2>
<Breadcrumb label="Basic">
	<BreadcrumbList>
		<BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
		<BreadcrumbSeparator />
		<BreadcrumbItem><BreadcrumbLink href="/tokens">Components</BreadcrumbLink></BreadcrumbItem>
		<BreadcrumbSeparator />
		<BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
	</BreadcrumbList>
</Breadcrumb>

<h2>Custom separator</h2>
<Breadcrumb label="Custom separator">
	<BreadcrumbList>
		<BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
		<BreadcrumbSeparator>/</BreadcrumbSeparator>
		<BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
	</BreadcrumbList>
</Breadcrumb>

<h2>Collapsed</h2>
<Breadcrumb label="Collapsed">
	<BreadcrumbList>
		<BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
		<BreadcrumbSeparator />
		{#if expanded}
			{#each hidden as { href, text }, index (href)}
				<BreadcrumbItem {@attach index === 0 && focusFirst}>
					<BreadcrumbLink {href}>{text}</BreadcrumbLink>
				</BreadcrumbItem>
				<BreadcrumbSeparator />
			{/each}
		{:else}
			<BreadcrumbItem>
				<button type="button" onclick={() => (expanded = true)}>
					<BreadcrumbEllipsis label="Show hidden pages" />
				</button>
			</BreadcrumbItem>
			<BreadcrumbSeparator />
		{/if}
		<BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
	</BreadcrumbList>
</Breadcrumb>

<h2>Right to left</h2>
<div dir="rtl" lang="ar">
	<Breadcrumb label="مسار التنقل">
		<BreadcrumbList>
			<BreadcrumbItem><BreadcrumbLink href="/">الرئيسية</BreadcrumbLink></BreadcrumbItem>
			<BreadcrumbSeparator />
			<BreadcrumbItem><BreadcrumbPage>مسار التنقل</BreadcrumbPage></BreadcrumbItem>
		</BreadcrumbList>
	</Breadcrumb>
</div>

<h2>Narrow</h2>
<div class="narrow">
	<Breadcrumb label="Narrow">
		<BreadcrumbList>
			<BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
			<BreadcrumbSeparator />
			<BreadcrumbItem>
				<BreadcrumbPage>AVeryLongPageNameWithoutAnySpacesInItAtAll</BreadcrumbPage>
			</BreadcrumbItem>
		</BreadcrumbList>
	</Breadcrumb>
</div>

<style>
	h2 {
		margin-top: calc(var(--ui-space) * 8);
		font-size: var(--ui-text-md);
	}
	button {
		padding: 0;
		border: 0;
		border-radius: var(--ui-radius-sm);
		background: none;
		color: inherit;
		cursor: pointer;
	}
	button:hover {
		color: var(--ui-foreground);
	}
	button:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.narrow {
		width: 10rem;
	}
</style>
