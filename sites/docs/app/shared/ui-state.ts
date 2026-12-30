import {signal} from '@quilted/quilt/signals';

/** Whether the ⌘K search dialog is open. */
export const searchOpen = signal(false);

/** Whether the docs sidebar is open as a drawer (narrow screens only). */
export const sidebarOpen = signal(false);
