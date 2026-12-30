export const THEME_STORAGE_KEY = 'quilt-docs:theme';

/**
 * Runs in `<head>` before first paint: applies a saved light/dark choice so a
 * reader who picked one never sees the other flash by.
 */
export const THEME_SCRIPT = `try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`;

/** A little pinwheel patch. */
export const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><rect width="60" height="60" rx="12" fill="#fff6ea"/><polygon points="6,6 30,6 30,30" fill="#f7a8c0"/><polygon points="54,6 54,30 30,30" fill="#b9a6ef"/><polygon points="54,54 30,54 30,30" fill="#f7a8c0"/><polygon points="6,54 6,30 30,30" fill="#b9a6ef"/><rect x="9" y="9" width="42" height="42" rx="3" fill="none" stroke="#7c5c9c" stroke-width="2" stroke-dasharray="4 3"/></svg>`;
