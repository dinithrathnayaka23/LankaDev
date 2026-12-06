import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { I18nextProvider } from "react-i18next";
import { App } from "./App.js";
import { createI18n } from "./i18n.js";
import { LankaI18nProvider } from "./LankaI18nProvider.js";
import "./styles.css";

const root = document.getElementById("root");
if (root === null) throw new Error("index.html has no #root element");

createRoot(root).render(
  <StrictMode>
    <I18nextProvider i18n={createI18n()}>
      <LankaI18nProvider>
        <App />
      </LankaI18nProvider>
    </I18nextProvider>
  </StrictMode>,
);
