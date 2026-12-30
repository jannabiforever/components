<!--
@component
One line of a `Trace`. It is plain text by itself. To make it do something, wrap it in a link or a
button, which then takes the look of the line: `<a href="/run/4"><TraceLine>…</TraceLine></a>`.
-->
<script lang="ts">
	import type { TraceLineProps } from './types.js';

	let { status, children, class: className, ...rest }: TraceLineProps = $props();
</script>

<span {...rest} data-status={status} class={['ui-trace-line', className]}>
	{@render children()}
</span>

<style>
	.ui-trace-line {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		min-width: 0;
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-sm);
		line-height: 1.25rem;
		transition: color var(--ui-duration) var(--ui-ease);
	}
	.ui-trace-line[data-status='error'] {
		color: var(--ui-destructive);
	}

	/* The link or button around a line belongs to the app, so a scoped class cannot reach it. */
	:global(:is(a, button):has(> .ui-trace-line)) {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		box-sizing: border-box;
		width: fit-content;
		max-width: 100%;
		margin: 0;
		padding: 0;
		border: 0;
		border-radius: var(--ui-radius-sm);
		background: none;
		color: var(--ui-muted-foreground);
		font: inherit;
		text-align: start;
		text-decoration: none;
		transition: color var(--ui-duration) var(--ui-ease);
	}
	:global(button:enabled:has(> .ui-trace-line)) {
		cursor: pointer;
	}
	:global(button:disabled:has(> .ui-trace-line)) {
		opacity: 0.5;
	}
	:global(:is(a, button):focus-visible:has(> .ui-trace-line)) {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	@media (hover: hover) {
		:global(:is(a, button:enabled):hover:has(> .ui-trace-line)),
		:global(:is(a, button:enabled):hover) > .ui-trace-line:not([data-status='error']) {
			color: var(--ui-foreground);
		}
	}
</style>
