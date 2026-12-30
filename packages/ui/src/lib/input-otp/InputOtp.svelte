<script lang="ts">
	import { inputControl } from '@jannabiforever/headless-ui/field';
	import { createInputOtp } from '@jannabiforever/headless-ui/input-otp';
	import { Icon } from '../icon/index.js';
	import type { InputOtpProps } from './types.js';

	let {
		groups,
		allow = 'digits',
		value = $bindable(''),
		oncomplete,
		class: className,
		style,
		...rest
	}: InputOtpProps = $props();

	const control = inputControl(() => rest);
	const otp = createInputOtp(() => ({
		groups,
		allow,
		value,
		onvalue: (next) => (value = next),
		oncomplete
	}));
</script>

<div class={['input-otp', className]} {style} dir="ltr">
	{#each otp.groups as group, index (index)}
		{#if index > 0}
			<span class="separator" aria-hidden="true"><Icon name="minus" /></span>
		{/if}
		<div class="group" aria-hidden="true">
			{#each group as slot (slot.index)}
				<div class="slot" data-active={slot.active || undefined} {@attach slot.attach}>
					{#if slot.char}{slot.char}{:else}<span class="caret"></span>{/if}
				</div>
			{/each}
		</div>
	{/each}
	<input
		autocomplete="one-time-code"
		{...rest}
		{...otp.input}
		{...control.props}
		class="input"
		{@attach otp.attach}
	/>
</div>

<style>
	.input-otp {
		position: relative;
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		width: fit-content;
		max-width: 100%;
	}
	.input-otp:has(.input:disabled) {
		opacity: 0.5;
	}

	/* Over the slots, so it takes every click. Its text is transparent instead of the whole input,
	   because browsers and password managers do not fill in an input they consider hidden. */
	.input {
		position: absolute;
		inset: 0;
		z-index: 1;
		box-sizing: border-box;
		width: 100%;
		height: 100%;
		margin: 0;
		padding: 0;
		border: 0;
		outline: none;
		background: transparent;
		color: transparent;
		-webkit-text-fill-color: transparent;
		caret-color: transparent;
		/* High contrast mode would make the text visible again. */
		forced-color-adjust: none;
		font: inherit;
		/* iOS zooms the page when focusing text smaller than 1rem. */
		font-size: var(--ui-text-md);
	}
	.input::selection {
		background: transparent;
		color: transparent;
	}
	/* The browser's own colour for a filled in input cannot be overridden, only put off. */
	.input:autofill {
		transition: background-color 0s 99999s;
	}
	.input:disabled {
		cursor: not-allowed;
	}

	.group {
		display: flex;
		min-width: 0;
	}
	.slot {
		position: relative;
		display: flex;
		flex: 0 1 var(--ui-control-md);
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		width: var(--ui-control-md);
		min-width: 0;
		height: var(--ui-control-md);
		border: 1px solid var(--ui-input);
		box-shadow: var(--ui-shadow-xs);
		font-size: var(--ui-text-sm);
		font-variant-numeric: tabular-nums;
		transition: border-color var(--ui-duration) var(--ui-ease);
	}
	/* Neighbours share one line. */
	.slot + .slot {
		border-left: 0;
	}
	.slot:first-child {
		border-radius: var(--ui-radius-md) 0 0 var(--ui-radius-md);
	}
	.slot:last-child {
		border-radius: 0 var(--ui-radius-md) var(--ui-radius-md) 0;
	}
	.slot:only-child {
		border-radius: var(--ui-radius-md);
	}
	.input-otp:has(.input[aria-invalid]:not([aria-invalid='false'])) .slot {
		border-color: var(--ui-destructive);
	}
	/* Always shown, not only for the keyboard, as with any text input. */
	.input-otp:has(.input:focus) .slot[data-active] {
		z-index: 1;
		outline: 2px solid var(--ui-ring);
		outline-offset: -1px;
	}

	.caret {
		display: none;
		width: 1px;
		height: 1rem;
		background: currentColor;
	}
	.input-otp:has(.input:focus) .slot[data-active] .caret {
		display: block;
	}
	@media (prefers-reduced-motion: no-preference) {
		.caret {
			animation: blink 1s step-end infinite;
		}
	}
	@keyframes blink {
		50% {
			opacity: 0;
		}
	}

	.separator {
		display: flex;
		flex: none;
		color: var(--ui-muted-foreground);
	}
</style>
