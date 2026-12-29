import { useEffect } from "react";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import About from "./components/About.jsx";
import Projects from "./components/Projects.jsx";
import Skills from "./components/Skills.jsx";
import Experience from "./components/Experience";
import Contact from "./components/Contact.jsx";
import Assistant from "./components/chat/Assistant";
import { profile } from "./content/profile";
import { useSmoothScroll } from "./lib/scroll";
import { useStill } from "./lib/motion";

export default function App() {
  useSmoothScroll(!useStill());

  useEffect(() => {
    const links = profile.links.map(({ label, href }) => `${label}: ${href}`).join("\n\n");
    console.log(`%cThis is Portfolio Website of '${profile.name}.'`, "font-size: 20px;font-weight:800;", `\n\nFind me on:\n\n${links}\n\nMail me at: ${profile.email}`);
  }, []);

  return (
    <>
      <Header />
      <main>
        <Hero />
        <About />
        <Projects />
        <Skills />
        <Experience />
      </main>
      <Contact />
      <Assistant />
    </>
  );
}
