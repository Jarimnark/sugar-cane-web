export const THEME_STORAGE_KEY = "hopbu-theme";

/**
 * Runs before paint so a saved Light/Dark choice never flashes the wrong theme.
 * The CSP allows it by its sha256 hash (src/lib/csp.ts), so any change here changes the hash automatically.
 */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
