import bestdeal from "../images/BestDeal.jpg";
import clonetubes from "../images/clonetubes.png";

export const projects = [
  {
    name: "Financial literacy and learning platform",
    illustration: "learning",
    description: [
      "Led the architecture and end-to-end development of the student portal using Laravel, Inertia.js, Vue.js, and PostgreSQL",
      "Developed student registration, OTP verification, campaign-based onboarding, and account management workflows",
      "Built interactive learning modules featuring HLS video streaming, synchronized transcripts, PDF reader, quizzes, and progress tracking",
      "Implemented assessment and gamification engines with score-based unlocking, configurable pass thresholds, XP, badges, and student levels",
      "Ensured code quality through Pest feature testing, PHPStan, and domain-driven Action/DTO architecture"
    ],
    tech: [
      "Laravel",
      "Inertia.js",
      "Vue.js",
      "Tailwind CSS",
      "PostgreSQL",
      "HLS Streaming",
      "Pest",
      "Docker"
    ],
    purpose: "Company Project",
    type: "Website",
    is_work: true,
  },
  {
    name: "Theatre shows and artist networking",
    illustration: "networking",
    description: [
      "Built and maintained scalable RESTful APIs and backend architecture using Laravel",
      "Designed and optimized PostgreSQL schemas, migrations, and complex queries for performance",
      "Developed reusable Vue.js components with form validation for scalable UI development",
      "Integrated Meilisearch for fast and relevant search",
      "Implemented Stripe for payments, including split payments and Stripe Connect onboarding",
      "Optimized database queries and data handling for better performance and scalability",
    ],
    tech: ["Laravel", "Vue.js", "PostgreSQL", "Stripe", "Meilisearch"],
    purpose: "Company Project",
    type: "Website",
    is_work: true,
  },
  {
    name: "Theatre casting and hiring platform",
    illustration: "casting",
    description: [
      "Developed and maintained RESTful APIs and backend modules using Laravel",
      "Designed and optimized PostgreSQL schemas, migrations, and query performance",
      "Built backend and frontend integrations with reusable Vue.js components and validations",
      "Ensured code quality through unit testing and maintainable architecture",
      "Developed admin dashboards and core platform features",
      "Integrated mail services, Stripe subscriptions, and MinIO for storage and workflows"
    ],
    tech: ["Laravel", "Vue.js", "PostgreSQL", "Stripe", "MinIO"],
    purpose: "Company Project",
    type: "Website",
    is_work: true,
  },
  {
    name: "Photo headshot printing service",
    illustration: "photography",
    description: [
      "Designed and developed RESTful APIs for image manipulation, order lifecycle, and user management",
      "Integrated Stripe for payment processing and handled webhooks for event-driven workflows",
      "Automated order fulfillment using ShipStation",
      "Implemented email notifications using SendGrid",
      "Developed admin panel with authentication, dashboard, and order management system",
    ],
    tech: ["React", "Tailwind CSS", "Node.js", "MongoDB Atlas"],
    purpose: "Company Project",
    type: "Website",
    is_work: true,
  },
  {
    image: bestdeal,
    name: "BestDeal",
    description: [
      "A price comparison website for comparing products across e-commerce stores.",
    ],
    tech: ["React", "MongoDB", "Tailwind", "Django"],
    purpose: "College Mega Project",
    type: "Website",
  },
  // {
  //   image: defaultImg,
  //   name: "MIARS",
  //   description: "Stands for 'Movie Info and Rating System' is desktop application for movie details.",
  //   tech: ["PostgresSQL", "Netbeans", "Java"],
  //   contributers:"Team",
  //   purpose:"College Project",
  //   type:"Desktop Application",
  // },
  // {
  //   image: uassist,
  //   name: "uAssist",
  //   description: "uAssist is a android application comprising of 5 small day-to-day applications like notepad, todo list, etc.",
  //   tech: ["Android Studio", "Java"],
  //   contributers:"Team",
  //   purpose:"College Project",
  //   type:"Android Application",
  // },
  {
    image: clonetubes,
    name: "CloneTubes",
    description: [
      "A YouTube-inspired video browsing app that uses RapidAPI to load video data.",
    ],
    tech: ["React", "Axios", "Material UI"],
    contributers: "Solo",
    purpose: "Personal Project",
    type: "Website",
  },
  // {
  //   image: mydocs,
  //   name: "MyDocs",
  //   description: "MyDocs is a website application to create, edit, and store documents.",
  //   tech: ["React", "Mongoose", "Socket.IO","Quill text editor"],
  //   contributers:"Solo",
  //   purpose:"Personal Project",
  //   type:"Website",
  // },
];
