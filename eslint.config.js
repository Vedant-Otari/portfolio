import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";

export default [
  { ignores: ["build", "node_modules", "cloudflare/.wrangler", "**/.*"] },
  js.configs.recommended,
  {
    files: ["src/**/*.{js,jsx}"],
    ...reactHooks.configs.flat.recommended,
    languageOptions: { globals: globals.browser, parserOptions: { ecmaFeatures: { jsx: true } } },
  },
  { files: ["scripts/**", "*.config.js"], languageOptions: { globals: globals.node } },
  { files: ["cloudflare/**"], languageOptions: { globals: { ...globals.worker, ...globals.serviceworker } } },
];
