# Vedant Otari | Portfolio

My personal portfolio site. It shows the architecture behind the products I've worked on, layer by layer, and has an AI assistant that answers questions about my work.

**[View it live](https://vedant-otari.github.io/portfolio/)**

[![Vedant Otari, Software Engineer and Full-Stack Developer](public/og-preview.png)](https://vedant-otari.github.io/portfolio/)

## Features

- **Architecture diagrams:** each product is drawn as a stack of layers, from interface to database, that separates as you scroll
- **Project details:** a side panel with what I built and the technologies used
- **Skills matrix:** shows which projects used each skill
- **Live tile field:** a WebGL grid behind the first and last sections, where requests travel from tile to tile and tiles rise under the pointer
- **Light and dark themes:** one accent colour on cool neutrals, set in one place in `src/index.css`
- **One content folder:** the page, the search details, and the chatbot all read the same files
- **Fast and findable:** the page is prerendered, with its own fonts, structured data, and a sitemap
- **AI assistant:** a chatbot that answers questions about my experience, skills, and projects
- **Accessible and responsive:** works from small phones to large monitors, by keyboard, and with reduced motion

## Tech stack

| Part | Built with |
| --- | --- |
| Frontend | React 19, Vite 8, Tailwind CSS 4, Lenis, WebGL |
| Chat API | Cloudflare Workers, Workers AI (Gemma), Durable Objects for daily limits |
| Hosting | GitHub Pages, deployed with GitHub Actions |

## Run locally

You need Node.js 22.13 or newer. Deployment uses Node.js 26, the current LTS version (see `.nvmrc`).

```bash
git clone https://github.com/Vedant-Otari/portfolio.git
cd portfolio
npm install
npm start
```

The site opens at `http://localhost:3000/portfolio`.

The chatbot doesn't answer locally by default. It needs `VITE_CHAT_API_URL` set to the Worker's URL, and the Worker only accepts requests from origins listed in `ALLOWED_ORIGINS` in `cloudflare/worker.js`.

## Update the content

Everything you read on the page is in `src/content/`:

| To change | Edit |
| --- | --- |
| Projects | `projects.js` |
| Skills | `skills.js` |
| Jobs, education, certificates | `experience.js` |
| Bio, headline, contact links, search description | `profile.js` |
| Project screenshots | `images/` |
| Résumé | Replace `public/Vedant_Otari_resume.pdf` |

To add a project, copy this into `projects.js`:

```js
{
  name: "Project name",
  short: "Short",                  // column heading in the skills table
  image: "project.webp",           // a file in src/content/images
  summary: "What it does, in a sentence.",
  description: ["What you built", "What you solved"],
  tech: ["React", "Node.js"],
  skills: ["React", "Node.js"],    // names from skills.js
  purpose: "Personal project",
},
```

It appears in the order of the list and joins the skills table. Use `layers` instead of `image` to show it as an architecture drawing under "Selected work". Add `hidden: true` to take a project off the page without deleting it.

`npm run check` finds misspelled skills, missing images, and missing fields. It also runs before every build. After a content change, deploy the Worker again so the chatbot knows about it.

## Project structure

```text
src/
  content/             All text and data, see above
  components/          Page sections
  components/chat/     AI assistant
  components/visuals/  Tile field, architecture layers, and user dots
  lib/                 Theme, motion, scroll, and WebGL helpers
  index.css            Theme colours and styles
scripts/               Content check, page details, and prerendering
public/                Résumé, fonts, icons, and share image
cloudflare/            Chat API Worker and its config
.github/workflows/     Build and deploy workflow
```

## Deployment

- **Site:** every push to `main` builds and deploys to GitHub Pages.
- **Chat API:** deployed separately:

  ```bash
  npx wrangler@latest deploy --config cloudflare/wrangler.jsonc
  ```

See [AI_CHATBOT.md](AI_CHATBOT.md) for how the chatbot works, its usage limits, and its configuration.

## Contact

[LinkedIn](https://www.linkedin.com/in/vedant-otari/) · [Email](mailto:vedantmotari24@gmail.com)
