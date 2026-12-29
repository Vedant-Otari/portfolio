import { useEffect, useRef, useState } from "react";
import { IoClose } from "react-icons/io5";
import { profile } from "../content/profile";
import { resumeUrl } from "../lib/content";
import { goTo, lockScroll, unlockScroll } from "../lib/scroll";
import ThemeToggle from "./ThemeToggle";

const links = [
  { id: "projects", label: "Work" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export default function Header() {
  const [active, setActive] = useState("hero");
  const [atTop, setAtTop] = useState(true);
  const menu = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: "-45% 0px -54% 0px" }
    );
    ["hero", "about", ...links.map((link) => link.id)].forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    const onScroll = () => setAtTop(window.scrollY < 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const openMenu = () => {
    menu.current.showModal();
    lockScroll();
  };
  const follow = (id) => (event) => {
    event.preventDefault();
    menu.current.close();
    unlockScroll();
    goTo(id)(event);
  };

  return (
    <header className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-500 ${atTop ? "border-transparent" : "border-line bg-page"}`}>
      <nav aria-label="Main" className="wrap flex h-[68px] items-center justify-between gap-6">
        <a href="#hero" onClick={goTo("hero")} className="display whitespace-nowrap py-3 text-[1.45rem] leading-none">
          {profile.name}
        </a>
        <div className="flex items-center gap-1 md:gap-9">
          {links.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={goTo(id)}
              aria-current={active === id ? "true" : undefined}
              className="group relative hidden py-3 text-base md:block"
            >
              {label}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 bottom-2 h-[2px] origin-left bg-accent transition-transform duration-700 ease-silk ${
                  active === id ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                }`}
              />
            </a>
          ))}
          <div className="flex items-center gap-1 md:gap-4">
            <ThemeToggle />
            <a href={resumeUrl} target="_blank" rel="noreferrer" className="btn btn-line hidden min-h-[42px] px-5 md:inline-flex">
              Résumé
            </a>
          </div>
          <button type="button" onClick={openMenu} className="-mr-3 min-h-[44px] px-3 text-base md:hidden">
            Menu
          </button>
        </div>
      </nav>

      <dialog ref={menu} aria-label="Menu" onClose={unlockScroll} className="menu">
        <div className="wrap flex h-[68px] items-center justify-between">
          <span className="display text-[1.45rem] leading-none">{profile.name}</span>
          <button type="button" onClick={() => menu.current.close()} aria-label="Close menu" className="-mr-3 flex h-12 w-12 items-center justify-center text-2xl">
            <IoClose aria-hidden="true" />
          </button>
        </div>
        <div className="wrap pt-8">
          {[{ id: "about", label: "Profile" }, ...links].map(({ id, label }) => (
            <a key={id} href={`#${id}`} onClick={follow(id)} className="display block border-b border-line py-4 text-4xl">
              {label}
            </a>
          ))}
          <a href={resumeUrl} target="_blank" rel="noreferrer" className="btn btn-solid mt-9 w-full">
            Résumé
          </a>
        </div>
      </dialog>
    </header>
  );
}
