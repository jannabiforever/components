<script lang="ts" generics="Value extends string">
	import * as Headless from '@jannabiforever/headless-ui/toggle-group';
	import type { ToggleGroupItemProps } from '@jannabiforever/headless-ui/toggle-group';
	import styles from './toggle-group.module.css';

	let { class: className, ...rest }: ToggleGroupItemProps<Value> = $props();
</script>

<Headless.Item {...rest} class={[styles.item, className]} />
