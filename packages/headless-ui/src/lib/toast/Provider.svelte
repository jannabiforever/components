<!-- Put it inside `Dialog.Provider`, around the app. -->
<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { Durations, ToastHotkey } from './rules.js';
	import { setToasts, Toasts, type OpenToast } from './toast.svelte.js';

	let {
		durations,
		hotkey,
		label,
		limit = 3,
		toast: item,
		children,
		...attributes
	}: Omit<
		HTMLAttributes<HTMLDivElement>,
		'children' | 'popover' | 'role' | 'aria-label' | 'aria-keyshortcuts'
	> & {
		/** How long each kind stays. There is no default, so the choice is visible. */
		durations: Durations;
		/** The key that moves focus to the newest toast, and back. */
		hotkey: ToastHotkey;
		/** What a screen reader calls the place where toasts are, such as "Notifications". */
		label: string;
		/** How many are on screen at once. Older ones wait for room, with their time stopped. */
		limit?: number | undefined;
		/** How one toast looks. */
		toast: Snippet<[toast: OpenToast]>;
		children: Snippet;
	} = $props();
	const toasts = setToasts(new Toasts(() => ({ durations, hotkey, limit })));
	const live = { polite: 'status', assertive: 'alert' } as const;
	const hidden =
		'position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap';

	const readVisibility = () => (toasts.pageHidden = document.hidden);
	onMount(() => void readVisibility());
</script>

<svelte:window onkeydown={(event) => toasts.onkeydown(event)} />
<svelte:document onvisibilitychange={readVisibility} />

{@render children()}
<!-- This one stays here, and the region goes back to it. -->
<div style="display: contents" {@attach (home) => toasts.mount(home)}>
	<div
		{...attributes}
		popover="manual"
		role={toasts.shown.length > 0 ? 'region' : undefined}
		aria-label={toasts.shown.length > 0 ? label : undefined}
		aria-keyshortcuts={toasts.shown.length > 0 ? hotkey : undefined}
		bind:this={toasts.region}
		{@attach (region) => {
			// Not attributes, so that handlers of the app stay.
			const off = new AbortController();
			const { signal } = off;
			region.addEventListener('keydown', (event) => toasts.onkeydowninside(event), { signal });
			region.addEventListener('pointerover', () => toasts.onpointer(true), { signal });
			region.addEventListener('pointerleave', () => toasts.onpointer(false), { signal });
			region.addEventListener('focusin', (event) => toasts.onfocusin(event), { signal });
			region.addEventListener('focusout', () => toasts.onfocusout(), { signal });
			const heedPresses = toasts.ignorePressesOn(region);
			return () => {
				off.abort();
				heedPresses();
			};
		}}
	>
		{#each ['polite', 'assertive'] as const as level (level)}
			<div role={live[level]} aria-live={level} aria-atomic="false" style={hidden}>
				{#each toasts.announcements as announcement (announcement)}
					{#if announcement.live === level}<p>{announcement.text}</p>{/if}
				{/each}
			</div>
		{/each}
		<ol>
			{#each toasts.shown as toast (toast)}
				<li {@attach toasts.run(toast)}>{@render item(toast)}</li>
			{/each}
		</ol>
	</div>
</div>
