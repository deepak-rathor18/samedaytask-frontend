import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";
import App from "./App";
import { PaymentFlowProvider } from "./context/PaymentFlowContext";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  // <React.StrictMode>
    <BrowserRouter>
      <PaymentFlowProvider>
        <App />
      </PaymentFlowProvider>
      <Toaster position="top-right" richColors closeButton />
    </BrowserRouter>
  // </React.StrictMode>
);
