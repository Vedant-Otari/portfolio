import { useEffect } from "react";
import Lenis from "lenis";

let lenis = null;

export function useSmoothScroll(enabled) {
  useEffect(() => {
    if (!enabled) return undefined;
    lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1 });
    let raf = requestAnimationFrame(function loop(time) {
      lenis?.raf(time);
      raf = requestAnimationFrame(loop);
    });
    return () => {
      cancelAnimationFrame(raf);
      lenis?.destroy();
      lenis = null;
    };
  }, [enabled]);
}

export const scrollToSection = (id) => {
  const target = document.getElementById(id);
  if (!target) return;
  if (lenis) lenis.scrollTo(target, { duration: 1.4 });
  else target.scrollIntoView();
};

/** For links such as <a href="#about" onClick={goTo("about")}>. */
export const goTo = (id) => (event) => {
  event.preventDefault();
  window.history.replaceState(null, "", `#${id}`);
  scrollToSection(id);
};

export const lockScroll = () => {
  lenis?.stop();
  document.documentElement.style.overflow = "hidden";
};

export const unlockScroll = () => {
  document.documentElement.style.overflow = "";
  lenis?.start();
};
