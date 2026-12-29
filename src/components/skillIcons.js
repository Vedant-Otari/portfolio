import { FaCode, FaDocker, FaNodeJs, FaReact, FaServer, FaVial } from "react-icons/fa";
import { IoLogoJavascript } from "react-icons/io5";
import { SiLaravel, SiMongodb, SiPhp, SiPostgresql, SiStripe, SiTailwindcss, SiVuedotjs } from "react-icons/si";

// Optional: a skill that is not listed here gets the general code icon.
// Find more icons at https://react-icons.github.io/react-icons/
const icons = {
  Laravel: SiLaravel,
  PHP: SiPhp,
  "Node.js": FaNodeJs,
  "REST APIs": FaServer,
  "Vue.js": SiVuedotjs,
  React: FaReact,
  JavaScript: IoLogoJavascript,
  "Tailwind CSS": SiTailwindcss,
  PostgreSQL: SiPostgresql,
  MongoDB: SiMongodb,
  Stripe: SiStripe,
  Docker: FaDocker,
  PHPUnit: FaVial,
};

export const iconOf = (skill) => icons[skill] || FaCode;
