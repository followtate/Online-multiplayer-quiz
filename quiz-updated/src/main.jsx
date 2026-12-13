import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import App from "./App";
import "./styles/index.css";
import { seedDemoData } from "./lib/seedDemo";

async function start() {
  await seedDemoData();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
}
start().catch(error => { document.getElementById("root").textContent = "Ошибка запуска: " + error.message; });
