export {
	DialogClose as DrawerClose,
	DialogDescription as DrawerDescription,
	DialogProvider,
	DialogTitle as DrawerTitle,
	useDialog as useDrawer,
	type DialogHandle,
	type EscapeRules
} from '../dialog/index.js';
export type { CloseOrStay, Side, SnapPoint, SnapPoints } from '@jannabiforever/headless-ui/drawer';
export { default as DrawerBody } from './DrawerBody.svelte';
export { default as DrawerContent } from './DrawerContent.svelte';
export { default as DrawerFooter } from './DrawerFooter.svelte';
export { default as DrawerHeader } from './DrawerHeader.svelte';
export type { DrawerContentProps, DrawerSectionProps } from './types.js';
