import { getContext, setContext } from 'svelte';

/**
 * The nearest item part around a component. It decides the element:
 *
 * | Part          | in a group    | elsewhere |
 * | ------------- | ------------- | --------- |
 * | Item          | `li`          | `div`     |
 * | ItemLink      | `a` in a `li` | `a`       |
 * | ItemSeparator | `li`          | error     |
 *
 * ItemActions is an error in a link, and a `div` elsewhere.
 */
type Place = 'group' | 'item' | 'link';

const key = Symbol('item');

export const getPlace = () => getContext<Place | undefined>(key);
export const setPlace = (place: Place) => setContext(key, place);
