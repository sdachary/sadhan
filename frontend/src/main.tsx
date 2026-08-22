import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "@/App";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { Header } from "@/components/Header";
import "@/index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Header />
        <main className="flex-1 relative z-0">
          <App />
        </main>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
