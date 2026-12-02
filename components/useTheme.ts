"use client";
import { useCallback, useEffect, useState } from "react";
import { THEME_COLOR, THEME_KEY, type Theme, type ThemePref } from "@/lib/theme";

const systemDark = () => matchMedia("(prefers-color-scheme: dark)").matches;

function readPref(): ThemePref {
  try {
    const s = localStorage.getItem(THEME_KEY);
    return s === "light" || s === "dark" ? s : "system";
  } catch {
    return "system";
  }
}

function apply(t: Theme, explicit: boolean) {
  if (t === "dark") document.documentElement.dataset.theme = "dark";
  else delete document.documentElement.dataset.theme;
  // an explicit choice overrides the media-scoped theme-color metas from the layout
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    if (explicit) {
      m.removeAttribute("media");
      m.setAttribute("content", THEME_COLOR[t]);
    }
  });
}

/** Theme shown now plus the stored preference: "system" follows the OS, live. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>("light");
  const [pref, setPrefState] = useState<ThemePref>("system");

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    setPrefState(readPref());
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const follow = () => {
      if (readPref() !== "system") return;
      const t: Theme = mq.matches ? "dark" : "light";
      apply(t, false);
      setTheme(t);
    };
    mq.addEventListener("change", follow);
    return () => mq.removeEventListener("change", follow);
  }, []);

  const setPref = useCallback((p: ThemePref) => {
    try {
      if (p === "system") localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, p);
    } catch {
      // private mode: the choice lasts for this visit only
    }
    const t: Theme = p === "system" ? (systemDark() ? "dark" : "light") : p;
    apply(t, p !== "system");
    setTheme(t);
    setPrefState(p);
  }, []);

  // bar toggle: flips what is shown, reading the page (a tap before hydration must still work)
  const toggle = useCallback(() => setPref(document.documentElement.dataset.theme === "dark" ? "light" : "dark"), [setPref]);

  return { theme, pref, setPref, toggle };
}
