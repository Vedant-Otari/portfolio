// Writes the finished page into build/index.html, so visitors and search engines
// get the content straight away instead of waiting for JavaScript.
import { readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { profile } from "../src/content/profile.js";

const at = (path) => new URL(`../${path}`, import.meta.url);
const server = at("node_modules/.prerender/");
const { render } = await import(new URL("entry-server.js", server).href);

let html = readFileSync(at("build/index.html"), "utf8");
const replace = (find, value) => {
  if (!html.match(find)) throw new Error(`Prerender could not find ${find} in build/index.html`);
  html = html.replace(find, () => value);
};

replace('<div id="root"></div>', `<div id="root">${render()}</div>`);

// The styles are small, so they travel with the page and save a request.
const styles = readdirSync(at("build/assets")).filter((file) => file.endsWith(".css") && file.startsWith("index"));
styles.forEach((file) => {
  const css = readFileSync(at(`build/assets/${file}`), "utf8");
  replace(new RegExp(`<link rel="stylesheet"[^>]*${file.replace(/[.]/g, "\\.")}[^>]*>`), `<style>${css}</style>`);
});
writeFileSync(at("build/index.html"), html);

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  at("build/sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${profile.siteUrl}</loc><lastmod>${today}</lastmod></url>\n</urlset>\n`
);

rmSync(server, { recursive: true, force: true });
console.log(`Page written with its content: ${(html.length / 1024).toFixed(0)} KB.`);
