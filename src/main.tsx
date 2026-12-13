import React from "react";
import ReactDOM from "react-dom/client";
import { ThemeProvider } from "./context/ThemeContext";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import { PreferencesProvider } from "./context/PreferencesContext";
import { ProjectProvider } from "./context/ProjectContext";
import { PWAProvider } from "./context/PWAContext";
import "./styles/tokens.css";
import "./styles/homepage.css";
import "./styles/public-pages.css";
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider>
      <PreferencesProvider>
        <ProjectProvider>
          <PWAProvider>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </PWAProvider>
        </ProjectProvider>
      </PreferencesProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
