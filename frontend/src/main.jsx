import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./styles/glass.css";
import App from "./App";
import { StoreProvider } from "./data/store";
import { ThemeProvider } from "./data/theme";

createRoot(document.getElementById("root")).render(
  <ThemeProvider>
    <BrowserRouter>
      <StoreProvider>
        <App />
      </StoreProvider>
    </BrowserRouter>
  </ThemeProvider>
);
