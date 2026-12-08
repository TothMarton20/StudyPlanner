/**
 * @fileoverview A Study Planner React-alkalmazás belépési pontja.
 *
 * Ez a fájl felelős a React-alkalmazás elindításáért,
 * a fő App komponens megjelenítéséért és
 * a globális CSS-stílusok betöltéséért.
 *
 * A ReactDOM segítségével a React-komponenseket
 * összekapcsoljuk az index.html fájlban található
 * root azonosítójú HTML-elemmel.
 *
 * A React.StrictMode fejlesztői módban további
 * ellenőrzésekkel segíti a hibák felismerését.
 */

// A React könyvtár importálása.
// A React.StrictMode használatához szükséges.
import React from "react";

// A ReactDOM biztosítja a React-komponensek
// böngészőbeli DOM-ba történő renderelését.
import ReactDOM from "react-dom/client";

// Az alkalmazás főkomponensének importálása.
// Az App kezeli a központi állapotokat és az oldalakat.
import App from "./App";

// A globális stíluslap betöltése.
// Ez határozza meg az alkalmazás általános
// megjelenését, színeit és reszponzív elrendezését.
import "./styles.css";

/*
 * A document.getElementById("root") megkeresi
 * az index.html fájl root azonosítójú HTML-elemét.
 *
 * A ReactDOM.createRoot() létrehozza azt a
 * React-gyökérobjektumot, amely ehhez az elemhez
 * kapcsolódva kezeli az alkalmazás megjelenítését.
 *
 * A render() megjeleníti a React-komponensfát.
 */
ReactDOM.createRoot(
  document.getElementById("root")
).render(

  // A StrictMode fejlesztői módban segít felismerni
  // például a nem megfelelő mellékhatásokat.
  //
  // Bizonyos függvényeket és effecteket
  // ellenőrzési célból ismételten futtathat.
  // Ez nem jelenti azt, hogy az alkalmazás
  // éles módban is kétszer jelenik meg.
  <React.StrictMode>

    {/* A teljes Study Planner alkalmazás megjelenítése. */}
    <App />

  </React.StrictMode>
);
