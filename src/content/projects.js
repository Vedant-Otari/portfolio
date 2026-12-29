// Your projects, in the order they appear on the page. To add one, copy a block and edit it.
// To remove one, delete its block, or add `hidden: true` to keep it for later.
//
//   name         Full name
//   short        One word for the column heading in the skills table
//   summary      One or two sentences shown on the page
//   description  The points shown under "View details"
//   tech         Every technology, shown under "View details"
//   skills       Which skills from skills.js it used; these become the marks in the skills table
//   purpose      For example "Company project" or "Personal project"
//
// Then choose how it is shown:
//
//   layers       An architecture drawing under "Selected work", listed from the interface down to the data
//                kind: interface, application, search, payments, media, storage, fulfilment or data
//                art:  for an interface, one of video, feed, profiles or editor
//   image        A screenshot under "Earlier projects": a file name in src/content/images (1280 x 720 works best)
const all = [
  {
    name: "Financial literacy and learning platform",
    short: "Learning",
    layers: [
      { kind: "interface", art: "video", name: "Interface", tech: "Vue.js, Inertia.js, Tailwind CSS" },
      { kind: "application", name: "Application", tech: "Laravel" },
      { kind: "media", name: "Video", tech: "HLS streaming" },
      { kind: "data", name: "Data", tech: "PostgreSQL" },
    ],
    summary:
      "A student portal with video lessons, quizzes and progress tracking. I led its architecture and end-to-end development.",
    skills: ["Laravel", "PHP", "Vue.js", "JavaScript", "Tailwind CSS", "PostgreSQL", "Docker", "PHPUnit"],
    description: [
      "Led the architecture and end-to-end development of the student portal using Laravel, Inertia.js, Vue.js, and PostgreSQL",
      "Developed student registration, OTP verification, campaign-based onboarding, and account management workflows",
      "Built interactive learning modules featuring HLS video streaming, synchronized transcripts, PDF reader, quizzes, and progress tracking",
      "Implemented assessment and gamification engines with score-based unlocking, configurable pass thresholds, XP, badges, and student levels",
      "Ensured code quality through Pest feature testing, PHPStan, and domain-driven Action/DTO architecture",
    ],
    tech: [
      "Laravel",
      "Inertia.js",
      "Vue.js",
      "Tailwind CSS",
      "PostgreSQL",
      "HLS Streaming",
      "Pest",
      "Docker",
    ],
    purpose: "Company project",
  },
  {
    name: "Theatre shows and artist networking",
    short: "Shows",
    layers: [
      { kind: "interface", art: "feed", name: "Interface", tech: "Vue.js" },
      { kind: "application", name: "Application", tech: "Laravel REST APIs" },
      { kind: "search", name: "Search", tech: "Meilisearch" },
      { kind: "payments", name: "Payments", tech: "Stripe Connect" },
      { kind: "data", name: "Data", tech: "PostgreSQL" },
    ],
    summary:
      "A platform where audiences follow shows and connect with artists. I built and maintained its APIs, and added search and split payments.",
    skills: ["Laravel", "PHP", "Vue.js", "JavaScript", "PostgreSQL", "Stripe", "REST APIs"],
    description: [
      "Built and maintained scalable RESTful APIs and backend architecture using Laravel",
      "Designed and optimized PostgreSQL schemas, migrations, and complex queries for performance",
      "Developed reusable Vue.js components with form validation for scalable UI development",
      "Integrated Meilisearch for fast and relevant search",
      "Implemented Stripe for payments, including split payments and Stripe Connect onboarding",
      "Optimized database queries and data handling for better performance and scalability",
    ],
    tech: ["Laravel", "Vue.js", "PostgreSQL", "Stripe", "Meilisearch"],
    purpose: "Company project",
  },
  {
    name: "Theatre casting and hiring platform",
    short: "Casting",
    layers: [
      { kind: "interface", art: "profiles", name: "Interface", tech: "Vue.js" },
      { kind: "application", name: "Application", tech: "Laravel REST APIs" },
      { kind: "payments", name: "Subscriptions", tech: "Stripe" },
      { kind: "storage", name: "File storage", tech: "MinIO" },
      { kind: "data", name: "Data", tech: "PostgreSQL" },
    ],
    summary:
      "Casting and hiring for the performing arts. I worked on its APIs, admin dashboards, subscriptions and file storage.",
    skills: ["Laravel", "PHP", "Vue.js", "JavaScript", "PostgreSQL", "Stripe", "REST APIs"],
    description: [
      "Developed and maintained RESTful APIs and backend modules using Laravel",
      "Designed and optimized PostgreSQL schemas, migrations, and query performance",
      "Built backend and frontend integrations with reusable Vue.js components and validations",
      "Ensured code quality through unit testing and maintainable architecture",
      "Developed admin dashboards and core platform features",
      "Integrated mail services, Stripe subscriptions, and MinIO for storage and workflows",
    ],
    tech: ["Laravel", "Vue.js", "PostgreSQL", "Stripe", "MinIO"],
    purpose: "Company project",
  },
  {
    name: "Photo headshot printing service",
    short: "Headshots",
    layers: [
      { kind: "interface", art: "editor", name: "Interface", tech: "React, Tailwind CSS" },
      { kind: "application", name: "Application", tech: "Node.js REST APIs" },
      { kind: "payments", name: "Payments", tech: "Stripe" },
      { kind: "fulfilment", name: "Fulfilment", tech: "ShipStation, SendGrid" },
      { kind: "data", name: "Data", tech: "MongoDB Atlas" },
    ],
    summary:
      "An online print service covering image editing, payment and shipping, with an admin panel for managing orders.",
    skills: ["React", "JavaScript", "Node.js", "Tailwind CSS", "MongoDB", "Stripe", "REST APIs"],
    description: [
      "Designed and developed RESTful APIs for image manipulation, order lifecycle, and user management",
      "Integrated Stripe for payment processing and handled webhooks for event-driven workflows",
      "Automated order fulfillment using ShipStation",
      "Implemented email notifications using SendGrid",
      "Developed admin panel with authentication, dashboard, and order management system",
    ],
    tech: ["React", "Tailwind CSS", "Node.js", "MongoDB Atlas"],
    purpose: "Company project",
  },
  {
    image: "bestdeal.webp",
    name: "BestDeal",
    short: "BestDeal",
    summary: "Compares product prices across e-commerce stores.",
    skills: ["React", "JavaScript", "Tailwind CSS", "MongoDB"],
    description: [
      "A price comparison website for comparing products across e-commerce stores.",
    ],
    tech: ["React", "MongoDB", "Tailwind", "Django"],
    purpose: "College project",
  },
  {
    image: "clonetubes.webp",
    name: "CloneTubes",
    short: "CloneTubes",
    summary: "A YouTube-inspired video browser, with data from RapidAPI.",
    skills: ["React", "JavaScript"],
    description: [
      "A YouTube-inspired video browsing app that uses RapidAPI to load video data.",
    ],
    tech: ["React", "Axios", "Material UI"],
    purpose: "Personal project",
  },
  {
    hidden: true,
    name: "MIARS",
    short: "MIARS",
    image: "miars.webp",
    summary: "Movie Info and Rating System, a desktop application for movie details.",
    description: ["Stands for \"Movie Info and Rating System\", a desktop application for movie details."],
    tech: ["PostgreSQL", "NetBeans", "Java"],
    skills: ["PostgreSQL"],
    purpose: "College project",
  },
  {
    hidden: true,
    name: "uAssist",
    short: "uAssist",
    image: "uassist.webp",
    summary: "An Android app that brings five small everyday tools together.",
    description: ["An Android application comprising five small day-to-day applications, such as a notepad and a to-do list."],
    tech: ["Android Studio", "Java"],
    skills: [],
    purpose: "College project",
  },
  {
    hidden: true,
    name: "MyDocs",
    short: "MyDocs",
    image: "mydocs.webp",
    summary: "Create, edit and store documents on the web.",
    description: ["A web application to create, edit, and store documents."],
    tech: ["React", "Mongoose", "Socket.IO", "Quill text editor"],
    skills: ["React", "JavaScript", "MongoDB"],
    purpose: "Personal project",
  },
];

export const projects = all.filter((project) => !project.hidden);
