import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App.jsx";

/** Used by scripts/prerender.js during the build. */
export const render = () =>
  renderToString(
    <StrictMode>
      <App />
    </StrictMode>
  );
