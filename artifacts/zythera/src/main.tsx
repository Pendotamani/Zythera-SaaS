import { createRoot } from "react-dom/client";
import { setBaseUrl } from "@workspace/api-client-react";
import App from "./App";
import "./index.css";

// When VITE_API_BASE_URL is set (e.g. on Vercel), point the generated API
// client at the remote Express backend. In Replit, leave it unset so all
// requests use relative paths handled by the built-in reverse proxy.
const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "";
if (apiBase) {
  setBaseUrl(apiBase.replace(/\/$/, ""));
}

const root = document.getElementById("root");
if (!root) throw new Error("Root element #root not found");
createRoot(root).render(<App />);
