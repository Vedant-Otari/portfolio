import { useEffect, useSyncExternalStore } from "react";

/**
 * Animations play by themselves. Visitors whose device asks for reduced motion
 * get the calm version: fades and colour, without movement.
 */
const query = () => window.matchMedia("(prefers-reduced-motion: reduce)");
export const isStill = () => query().matches;

const subscribe = (notify) => {
  const media = query();
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};
export const useStill = () => useSyncExternalStore(subscribe, isStill, () => false);

let observer;
const observe = (element) => {
  observer ??= new IntersectionObserver(
    (entries) =>
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.dataset.reveal = "in";
        observer.unobserve(target);
      }),
    { rootMargin: "0px 0px -12% 0px" }
  );
  observer.observe(element);
};

/** Fades an element in the first time it is seen. Whatever is on screen already is left alone. */
export function useReveal(ref) {
  useEffect(() => {
    const element = ref.current;
    if (element.dataset.reveal === "in" || element.getBoundingClientRect().top < window.innerHeight) return undefined;
    element.dataset.reveal = "wait";
    observe(element);
    // Never leave it hidden with nothing watching it: React runs effects twice in development.
    return () => {
      observer.unobserve(element);
      if (element.dataset.reveal === "wait") delete element.dataset.reveal;
    };
  }, [ref]);
}

const clamp = (value) => Math.min(Math.max(value, 0), 1);

/**
 * Sets a CSS variable from 0 to 1 as an element passes through the viewport, and
 * eases after the scroll position. `measure(rect, viewportHeight)` gives the target.
 * In the calm version the variable stays at `rest`.
 */
export function useScrollVariable(ref, name, measure, rest = 1) {
  const still = useStill();
  useEffect(() => {
    const element = ref.current;
    if (still) {
      element.style.setProperty(name, rest);
      return () => element.style.removeProperty(name);
    }
    const target = () => clamp(measure(element.getBoundingClientRect(), window.innerHeight));
    let value = target();
    let raf = 0;
    let last = 0;
    let near = false;
    const write = () => element.style.setProperty(name, value.toFixed(4));
    const step = (now) => {
      const goal = target();
      value += (goal - value) * (1 - Math.exp(-(Math.min(now - last, 50) / 1000) * 7));
      last = now;
      if (Math.abs(goal - value) < 0.0005) value = goal;
      write();
      raf = value === goal ? 0 : requestAnimationFrame(step);
    };
    const wake = () => {
      if (!near || raf) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };
    const visibility = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        wake();
      },
      { rootMargin: "20% 0px" }
    );
    write();
    visibility.observe(element);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(raf);
      visibility.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
    // `measure` is a constant function at every call site.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still, name, rest]);
}
