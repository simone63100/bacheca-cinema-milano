// Shared by the <head> boot script (server layout) and the toggle (client): no "use client" here.
export type Theme = "light" | "dark";
export const THEME_KEY = "bijoux.theme";
export const THEME_COLOR: Record<Theme, string> = { light: "#e8500a", dark: "#170a04" };

/**
 * Runs in <head> before first paint: applies the stored theme so a dark-mode user never sees
 * an orange flash. Orange is the default, whatever the system setting (Simone, 2026-12-01).
 */
export const THEME_BOOT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="dark"){document.documentElement.dataset.theme="dark";document.addEventListener("DOMContentLoaded",function(){var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content","${THEME_COLOR.dark}")})}}catch(e){}`;

