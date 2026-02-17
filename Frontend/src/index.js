import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { preloadGoogleMapsAfterAppLoad } from "./googleMapsLoader";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// ✅ website load ke baad maps loading start
preloadGoogleMapsAfterAppLoad();

reportWebVitals();
