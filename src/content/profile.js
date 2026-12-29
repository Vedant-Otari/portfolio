// Everything about you that is not a project, a skill or a job.
// The page, the search and share details, and the chatbot all read from here.
export const profile = {
  name: "Vedant Otari",
  jobTitle: "Software Engineer",
  employer: "Mobifilia Software India LLP",
  location: { city: "Kolhapur", region: "Maharashtra", country: "India" },

  // Search results and link previews
  siteUrl: "https://vedant-otari.github.io/portfolio/",
  title: "Vedant Otari | Software Engineer & Full-Stack Developer",
  description:
    "Software Engineer in Kolhapur, India building scalable full-stack products with React, Node.js, Laravel, Vue.js, and PostgreSQL. Explore my work and projects.",

  // First screen
  headline: "Full-stack software engineer building scalable, production-ready applications.",
  facts: [
    ["Currently", "Software Engineer I, Mobifilia"],
    ["Based in", "Kolhapur, India"],
    ["Works with", "Laravel, Vue.js, React, Node.js"],
  ],

  // Profile section
  statement: "I design REST APIs, shape backend architecture and tune databases, then build the interfaces that sit on top of them.",
  bio: [
    "My work covers the full life of a product: data modelling, business logic, payments and third-party services, admin tools, and the front end.",
    "I focus on code quality, system reliability and software that stays maintainable as it grows.",
  ],
  users: { count: 27000, caption: "users on platforms I’ve contributed to" },

  // Contact
  email: "vedantmotari24@gmail.com",
  contactNote: "For roles, projects or a technical conversation, email is the best way to reach me.",
  resume: "Vedant_Otari_resume.pdf", // a file in the public folder
  links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/vedant-otari/" },
    { label: "GitHub", href: "https://github.com/Vedant-Otari/" },
    { label: "LeetCode", href: "https://leetcode.com/Vedant_Otari/" },
  ],

  // Questions suggested to visitors in the chat
  questions: ["What are your skills?", "Tell me about your projects", "What is your experience?"],
};
