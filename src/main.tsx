import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const root = document.getElementById("root")!;

// Pages saved at build time (scripts/prerender.mjs) already hold their HTML, so
// React picks them up as they are. The empty shell (the fit check report) is drawn fresh.
if (root.hasChildNodes()) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
