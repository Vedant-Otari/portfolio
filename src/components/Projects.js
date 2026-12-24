import { useRef, useState } from "react";
import { projects } from "../assests/utils/projectsList";
import { motion, useInView } from "framer-motion";
import ProjectDetail from "./ProjectDetail";
import defaultImage from "../assests/images/defaultImage.png";
import { FaBookOpen, FaCamera, FaUsers } from "react-icons/fa";

const projectIllustrations = {
  learning: { Icon: FaBookOpen, color: "from-teal-700 to-cyan-900" },
  networking: { Icon: FaUsers, color: "from-indigo-700 to-slate-900" },
  casting: { Icon: FaUsers, color: "from-violet-700 to-slate-900" },
  photography: { Icon: FaCamera, color: "from-amber-700 to-stone-900" },
};

const Projects = ({ istouch }) => {
  const [showModal, setShowModal] = useState(false);
  const [clickedProject, setClickedProject] = useState(null);
  const delay = istouch ? 0 : 0.1;
  const renderProjectCards = () => (
    <div className="grid grid-cols-1 gap-6 p-4 sm:grid-cols-2 lg:grid-cols-3 lg:px-12">
      {projects.map((project, index) => (
        <EachProject
          project={project}
          key={project.name}
          delay={delay * index}
          setClickedProject={setClickedProject}
          setShowModal={setShowModal}
        />
      ))}
    </div>
  );
  return (
    <>
      {showModal && (
        <ProjectDetail
          setShowModal={setShowModal}
          clickedProject={clickedProject}
        />
      )}
      <section id="projects" className="bg-primary pt-10">
        <h2 className="py-5 text-center text-3xl font-bold text-secondary md:text-5xl">Projects</h2>
        {renderProjectCards()}
      </section>
    </>
  );
};

export default Projects;

const EachProject = ({ project, delay, setClickedProject, setShowModal }) => {
  const refProject = useRef(null);
  const projectIsInView = useInView(refProject, {
    once: true,
  });
  const illustration = projectIllustrations[project.illustration || "learning"];
  const IllustrationIcon = illustration.Icon;
  const summaryWords = project.description[0].split(" ");
  const summary = summaryWords.length > 13
    ? `${summaryWords.slice(0, 13).join(" ")}...`
    : project.description[0];

  return (
    <motion.div
      onClick={() => {
        setClickedProject(project);
        setShowModal(true);
      }}
      whileHover={{
        scale: 1.03,
        transition: {
          type: "spring",
          stiffness: 400,
          damping: 17,
          duration: 0.0,
        },
      }}
      whileTap={{
        scale: 0.95,
        transition: {
          type: "spring",
          stiffness: 400,
          damping: 17,
          duration: 0.0,
        },
      }}
      initial={{ opacity: 0, y: "50%" }}
      animate={{
        opacity: projectIsInView ? 1 : 0,
        y: projectIsInView ? 0 : "50%",
        transition: { duration: 0.8, delay: delay, ease: "easeOut" },
      }}
      ref={refProject}
      className="relative bg-white flex shadow-md active:scale-[1.01] shadow-gray-600 flex-col rounded-md overflow-hidden"
    >
      {project.is_work && (
        <div className="absolute top-0 right-0">
          <div className="w-0 h-0 
            border-t-[60px] border-t-tertiary
            border-l-[60px] border-l-transparent">
          </div>
          <span className="absolute top-3.5 right-1 text-[11px] font-bold text-white rotate-45">
            WORK
          </span>
        </div>
      )}
      {project.image ? (
        <img
          className="aspect-[16/7] w-full object-cover"
          src={project.image}
          alt={project.name}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = defaultImage;
          }}
        />
      ) : (
        <div className={`flex aspect-[16/7] flex-col items-center justify-center gap-3 bg-gradient-to-br ${illustration.color} px-5 text-center text-white`} aria-hidden="true">
          <IllustrationIcon className="text-4xl opacity-90" />
          <span className="text-lg font-semibold">{project.name}</span>
        </div>
      )}
      <div className="bg-gray-700 h-full p-4 text-white">
        <h4 className=" text-center text-2xl">{project.name}</h4>
        <p className="py-2">
          {summary}
        </p>
        <div className="font-bold">Technologies:</div>
        {project.tech.join(", ")}
      </div>
    </motion.div>
  );
};
