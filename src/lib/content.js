import { profile } from "../content/profile";

const images = import.meta.glob("../content/images/*", { eager: true, query: "?url", import: "default" });
export const imageUrl = (file) => images[`../content/images/${file}`];

export const resumeUrl = `${import.meta.env.BASE_URL}${profile.resume}`;

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
export const countWord = (count) => WORDS[count] || String(count);
