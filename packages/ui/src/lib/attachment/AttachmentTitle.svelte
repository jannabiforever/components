<script lang="ts">
	import type { AttachmentTitleProps } from './types.js';

	let { class: className, children, ...rest }: AttachmentTitleProps = $props();
</script>

<span {...rest} class={['title', className]}>
	{@render children()}
</span>

<style>
	.title {
		overflow: hidden;
		font-weight: 500;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	@media (prefers-reduced-motion: no-preference) and (forced-colors: none) {
		:global([data-attachment]:is([data-state='uploading'], [data-state='processing'])) .title {
			background: linear-gradient(
					90deg,
					var(--ui-muted-foreground) 40%,
					var(--ui-foreground) 50%,
					var(--ui-muted-foreground) 60%
				)
				0 0 / 300% 100%;
			background-clip: text;
			color: transparent;
			animation: shimmer 2s linear infinite;
		}
	}

	@keyframes shimmer {
		from {
			background-position: 100% 0;
		}
		to {
			background-position: 0 0;
		}
	}
</style>
