import { createDialogs } from './registry.js';
import Confirm from './Confirm.svelte';
import Rename from './Rename.svelte';
import About from './About.svelte';
export const dialogs = createDialogs({ confirm: Confirm, rename: Rename, about: About });
