import { profile } from "../src/content/profile.js";
import { skillGroups } from "../src/content/skills.js";

const escape = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Tells search engines who the page is about, in the format they read (schema.org). */
const structuredData = () => ({
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: profile.siteUrl,
  name: profile.title,
  mainEntity: {
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.jobTitle,
    description: profile.headline,
    url: profile.siteUrl,
    image: `${profile.siteUrl}og-preview.png`,
    email: `mailto:${profile.email}`,
    worksFor: { "@type": "Organization", name: profile.employer },
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location.city,
      addressRegion: profile.location.region,
      addressCountry: profile.location.country,
    },
    knowsAbout: skillGroups.flatMap(({ skills }) => skills),
    sameAs: profile.links.map(({ href }) => href),
  },
});

/** Fills the {{placeholders}} in index.html from src/content/profile.js. */
export const pageMeta = () => ({
  name: "page-meta",
  transformIndexHtml: {
    order: "pre",
    handler: (html) =>
      html
        .replace(/\{\{(\w+)\}\}/g, (_, key) => {
          if (!(key in profile)) throw new Error(`index.html asks for "${key}", which is not in src/content/profile.js`);
          return escape(profile[key]);
        })
        .replace(
          "<!-- structured-data -->",
          () => `<script type="application/ld+json">${JSON.stringify(structuredData()).replace(/</g, "\\u003c")}</script>`
        ),
  },
});
