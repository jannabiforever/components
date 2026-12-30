import { createContext } from 'svelte';

/** Lets the caption name the scrolling wrapper. */
export const [getTable, setTable] = createContext<{ captionId: string | undefined }>();
