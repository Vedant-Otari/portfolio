import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { isStill } from "./motion";

const KEY = "portfolio-theme"; // also read in index.html, before the first paint
const BROWSER_BAR = { light: "#F4F6FA", dark: "#0B111D" };
const listeners = new Set();

const read = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
const subscribe = (notify) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};
export const useTheme = () => useSyncExternalStore(subscribe, read, () => "light");

const apply = (theme) => {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = BROWSER_BAR[theme];
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Private browsing: the choice lasts until the page is closed.
  }
  listeners.forEach((notify) => notify());
};

/** Switches the theme. The new one opens out in a circle from the button that was pressed. */
export function toggleTheme(button) {
  const root = document.documentElement;
  const change = () => flushSync(() => apply(read() === "dark" ? "light" : "dark"));
  if (!document.startViewTransition) return change();

  const box = button.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  root.style.setProperty("--wipe-x", `${x}px`);
  root.style.setProperty("--wipe-y", `${y}px`);
  root.style.setProperty("--wipe-r", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
  root.dataset.switching = isStill() ? "fade" : "wipe";
  const transition = document.startViewTransition(change);
  transition.finished.finally(() => delete root.dataset.switching);
  return undefined;
}
