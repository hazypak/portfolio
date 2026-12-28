import { createRoot, hydrateRoot } from "react-dom/client";
import { Home } from "@/components/Home";
import "@/styles/index.css";

const root = document.getElementById("root")!;

// The build ships finished HTML (scripts/prerender.mjs), so production
// hydrates it; `vite dev` starts from an empty root.
if (root.firstElementChild) hydrateRoot(root, <Home />);
else createRoot(root).render(<Home />);
