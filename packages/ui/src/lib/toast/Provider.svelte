<!-- Put it inside `Dialog.Provider`, around the app. -->
<script lang="ts">
	import * as Headless from '@jannabiforever/headless-ui/toast';
	import { Icon } from '../icon/index.js';
	import KindIcon from './KindIcon.svelte';
	import type { ToastProviderProps } from './types.js';

	let {
		closeLabel,
		position = 'bottom-end',
		class: className,
		...rest
	}: ToastProviderProps = $props();

	/** Slides in and out, and moves the other toasts along by growing and shrinking its margin. */
	function slide(node: HTMLElement) {
		// The token as a time, whatever unit it is written in.
		const duration = parseFloat(getComputedStyle(node).transitionDuration) * 1000;
		const height = node.offsetHeight;
		return {
			duration,
			css: (t: number, u: number) =>
				`opacity: ${t}; translate: 0 calc(${u} * var(--_from)); margin-block-end: ${-u * height}px`
		};
	}
</script>

<Headless.Provider {...rest} data-position={position} class={['ui-toasts', className]}>
	{#snippet toast(toast)}
		<div class="slot" transition:slide|global>
			<div class="toast" data-kind={toast.content.kind}>
				{#if toast.content.kind !== 'default'}
					<span class="icon"><KindIcon kind={toast.content.kind} /></span>
				{/if}
				<div class="text">
					<p class="title">{toast.content.title}</p>
					{#if toast.content.description}
						<p class="description">{toast.content.description}</p>
					{/if}
				</div>
				{#if toast.content.action}
					<button class="action" onclick={toast.act}>{toast.content.action.label}</button>
				{/if}
				<button class="close" aria-label={closeLabel} onclick={toast.dismiss}>
					<Icon name="x" />
				</button>
			</div>
		</div>
	{/snippet}
</Headless.Provider>

<style>
	/* The headless part renders this one, out of reach of scoped styles. */
	:global(.ui-toasts) {
		--_from: 100%;
		box-sizing: border-box;
		inset: auto;
		width: min(100%, 24rem);
		height: auto;
		max-height: 100dvh;
		margin: 0;
		padding: calc(var(--ui-space) * 3) calc(var(--ui-space) * 4);
		border: 0;
		background: none;
		overflow: hidden auto;
		/* Clicks beside the toasts go to the page. */
		pointer-events: none;
	}

	:global(.ui-toasts[data-position^='top']) {
		--_from: -100%;
		inset-block-start: 0;
	}

	:global(.ui-toasts[data-position^='bottom']) {
		inset-block-end: 0;
	}

	:global(.ui-toasts[data-position$='start']) {
		inset-inline-start: 0;
	}

	:global(.ui-toasts[data-position$='end']) {
		inset-inline-end: 0;
	}

	:global(.ui-toasts:is([data-position='top'], [data-position='bottom'])) {
		inset-inline: 0;
		margin-inline: auto;
	}

	/* The newest is first in the document, and nearest to the edge on screen. */
	:global(.ui-toasts > ol) {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	:global(.ui-toasts[data-position^='bottom'] > ol) {
		flex-direction: column-reverse;
	}

	:global(.ui-toasts li:focus) {
		outline: none;
	}

	:global(.ui-toasts li:focus-visible) .toast {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}

	.slot {
		padding-block: var(--ui-space);
		transition-duration: var(--ui-duration);
	}

	.toast {
		display: flex;
		align-items: start;
		gap: calc(var(--ui-space) * 2);
		padding: calc(var(--ui-space) * 3);
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-lg);
		background: var(--ui-popover);
		color: var(--ui-popover-foreground);
		box-shadow: var(--ui-shadow-lg);
		font-size: var(--ui-text-sm);
		line-height: 1.5;
		overflow-wrap: anywhere;
		pointer-events: auto;
	}

	.icon {
		display: flex;
		align-items: center;
		height: 1.5em;
		font-size: var(--ui-text-md);
	}

	.toast[data-kind='error'] .icon {
		color: var(--ui-destructive);
	}

	.text {
		flex: 1;
		min-width: 0;
	}

	p {
		margin: 0;
	}

	.title {
		font-weight: 500;
	}

	.description {
		color: var(--ui-muted-foreground);
	}

	button {
		flex: none;
		height: 1.75rem;
		/* As tall as a control, without making a toast of one line taller. */
		margin-block: calc((var(--ui-text-sm) * 1.5 - 1.75rem) / 2);
		border: 0;
		border-radius: var(--ui-radius-sm);
		font: inherit;
	}

	button:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}

	.action {
		padding-inline: calc(var(--ui-space) * 2.5);
		background: var(--ui-primary);
		color: var(--ui-primary-foreground);
		font-size: var(--ui-text-xs);
		font-weight: 500;
	}

	.action:hover {
		background: color-mix(in oklab, var(--ui-primary) 90%, transparent);
	}

	.close {
		display: grid;
		place-items: center;
		width: 1.75rem;
		padding: 0;
		background: none;
		color: var(--ui-muted-foreground);
	}

	.close:hover {
		background: var(--ui-accent);
		color: var(--ui-accent-foreground);
	}

	@media (forced-colors: active) {
		button {
			border: 1px solid ButtonBorder;
		}
	}
</style>
