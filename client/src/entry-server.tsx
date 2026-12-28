/** Build-time only: renders the pages to HTML for scripts/prerender.mjs. */
import { renderToString } from "react-dom/server";
import { Home } from "@/components/Home";
import { NotFound } from "@/components/NotFound";

export const renderHome = () => renderToString(<Home />);
export const renderNotFound = () => renderToString(<NotFound />);
