<script lang="ts" generics="Value extends string">
	import * as Headless from '@jannabiforever/headless-ui/toggle-group';
	import type { ToggleGroupIconItemProps } from './types.js';
	import styles from './toggle-group.module.css';

	let { label, class: className, ...rest }: ToggleGroupIconItemProps<Value> = $props();
</script>

<Headless.Item {...rest} aria-label={label} class={[styles.item, className]} data-icon-only="" />
