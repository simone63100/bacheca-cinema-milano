// Shared by the <head> boot script (server layout) and the toggle (client): no "use client" here.
export type Theme = "light" | "dark";
export const THEME_KEY = "bijoux.theme";
export const THEME_COLOR: Record<Theme, string> = { light: "#f78b43", dark: "#170a04" };

export type ThemePref = Theme | "system";

/**
 * Runs in <head> before first paint. No stored choice: the system's (prefers-color-scheme).
 * A stored "light"/"dark" (from the bar toggle or the settings) wins. Sets every theme-color meta.
 */
export const THEME_BOOT = `try{var s=localStorage.getItem("${THEME_KEY}");var d=s==="dark"||(s!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);if(d)document.documentElement.dataset.theme="dark";if(s==="light"||s==="dark")document.addEventListener("DOMContentLoaded",function(){document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.removeAttribute("media");m.setAttribute("content",d?"${THEME_COLOR.dark}":"${THEME_COLOR.light}")})})}catch(e){}`;
