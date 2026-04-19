/**
 * main.jsx - application entry point
 * 
 * Mounts React acpp into #root
 * BrowserRouter is placed here so the entire app tree has access to 
 * React Router's context without any extra provider nesting
 */

import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./styles.css"; //global design-system styles
import "aos/dist/aos.css";
import { AppDataProvider } from "./context/AppDataContext.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  // StrictMode enables extra runtime checks and double-invocation of effects in dev
  <React.StrictMode>
    <BrowserRouter>
      <AppDataProvider>
        <App />
      </AppDataProvider>
    </BrowserRouter>
  </React.StrictMode>
);
