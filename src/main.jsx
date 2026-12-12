/**
 * Application entry point. Vite loads this module from index.html.
 * React mounts the CineVerse app into the root HTML element.
 */
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(<App />);
