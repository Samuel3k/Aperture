import React from "react";
import ReactDOM from "react-dom/client";
import Dev from "./components/pages/Dev";
import App from "./App"

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <Dev />
  </React.StrictMode>,
);
