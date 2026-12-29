// Catches typing mistakes in src/content before they reach the site.
import { existsSync } from "node:fs";
import { profile } from "../src/content/profile.js";
import { projects } from "../src/content/projects.js";
import { skillGroups } from "../src/content/skills.js";

const at = (path) => new URL(`../${path}`, import.meta.url);
const known = new Set(skillGroups.flatMap(({ skills }) => skills));
const kinds = ["interface", "application", "search", "payments", "media", "storage", "fulfilment", "data"];
const drawings = ["video", "feed", "profiles", "editor"];
const problems = [];

const names = projects.map(({ name }) => name);
names.filter((name, index) => names.indexOf(name) !== index).forEach((name) => problems.push(`Two projects are called "${name}".`));

projects.forEach((project) => {
  const say = (text) => problems.push(`${project.name || "A project without a name"}: ${text}`);
  ["name", "short", "summary", "purpose"].forEach((field) => project[field] || say(`"${field}" is missing.`));
  ["description", "tech", "skills"].forEach((field) => Array.isArray(project[field]) || say(`"${field}" must be a list, like ["one", "two"].`));
  (project.skills || []).filter((skill) => !known.has(skill)).forEach((skill) => say(`"${skill}" is not in skills.js. Add it there, or check the spelling.`));
  if (project.image && !existsSync(at(`src/content/images/${project.image}`))) say(`the image "${project.image}" is not in src/content/images.`);
  (project.layers || []).forEach((layer) => {
    if (!layer.name || !layer.tech) say("every layer needs a name and a tech.");
    if (!kinds.includes(layer.kind)) say(`the layer kind "${layer.kind}" does not exist. Use one of: ${kinds.join(", ")}.`);
    if (layer.art && !drawings.includes(layer.art)) say(`the drawing "${layer.art}" does not exist. Use one of: ${drawings.join(", ")}.`);
  });
});

if (!existsSync(at(`public/${profile.resume}`))) problems.push(`The résumé "${profile.resume}" is not in the public folder.`);

if (problems.length) {
  console.error(`\nPlease fix this in src/content:\n\n${problems.map((problem) => `  - ${problem}`).join("\n")}\n`);
  process.exit(1);
}
console.log(`Content is fine: ${projects.length} projects, ${known.size} skills.`);
