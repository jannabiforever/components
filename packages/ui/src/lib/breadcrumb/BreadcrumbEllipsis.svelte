<script lang="ts">
	import { Icon } from '../icon/index.js';
	import { VisuallyHidden } from '../visually-hidden/index.js';
	import type { BreadcrumbEllipsisProps } from './types.js';

	let { label = 'More', class: className, ...rest }: BreadcrumbEllipsisProps = $props();
</script>

<span {...rest} class={['ellipsis', className]}>
	<Icon name="ellipsis" /><VisuallyHidden>{label}</VisuallyHidden>
</span>

<style>
	.ellipsis {
		/* Holds the hidden label, so it cannot make the page scroll. */
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: calc(var(--ui-space) * 6);
		height: calc(var(--ui-space) * 6);
		font-size: var(--ui-text-md);
	}
</style>
