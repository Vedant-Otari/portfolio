import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

const root = document.getElementById("root");
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// The built page already holds its content. In development it starts empty.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
