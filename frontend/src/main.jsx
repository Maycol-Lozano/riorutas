import React from "react";
import { createRoot } from "react-dom/client";
import EstimarTiempo from "./pages/EstimarTiempo.jsx";
import "./styles.css";

function MarcaRio() {
  return (
    <a className="brand" href="/" aria-label="RíoRutas, inicio">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" fill="none">
          <path d="M5 11c6 0 6 4 12 4s6-4 12-4 6 4 6 4M5 19c6 0 6 4 12 4s6-4 12-4 6 4 6 4M5 27c6 0 6 4 12 4s6-4 12-4 6 4 6 4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </span>
      <span>Río<span className="brand-light">Rutas</span></span>
    </a>
  );
}

createRoot(document.getElementById("root")).render(
  <div className="site-shell">
    <header className="topbar">
      <nav className="nav-inner" aria-label="Menú principal">
        <MarcaRio />
        <a className="nav-link" href="#estimador"><span className="nav-dot" /> Estimador de viaje</a>
      </nav>
    </header>
    <main>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-line" /> NAVEGA LA AMAZONÍA</span>
          <h1 id="hero-title">Cada viaje<br />empieza con <em>un rumbo.</em></h1>
          <p>Calcula cuánto puede durar tu recorrido por los ríos de Loreto. Elige tu ruta, cuéntanos cómo viajas y prepárate para zarpar.</p>
          <a href="#estimador" className="hero-cta">Planear mi viaje <span aria-hidden="true">↓</span></a>
        </div>
        <div className="river-art" aria-hidden="true">
          <div className="sun" />
          <svg className="river-lines" viewBox="0 0 650 440" preserveAspectRatio="xMidYMid meet" fill="none">
            <path d="M-37 104C92 13 129 210 250 131s164-46 229 50 96 93 201 39" stroke="currentColor" strokeWidth="2" />
            <path d="M-43 139C83 49 122 245 241 166s171-42 236 54 92 91 202 37" stroke="currentColor" strokeWidth="2" />
            <path d="M-49 175C75 85 113 280 232 201s178-37 243 59 89 88 203 36" stroke="currentColor" strokeWidth="2" />
            <path d="M-52 210C68 121 105 315 222 237s186-32 251 64 85 86 203 35" stroke="currentColor" strokeWidth="2" />
            <path d="M-51 246C60 158 96 351 212 274s193-27 258 69 81 84 203 33" stroke="currentColor" strokeWidth="2" />
            <path d="M-48 282C51 194 87 387 201 311s200-22 265 74 76 82 203 32" stroke="currentColor" strokeWidth="2" />
            <path d="M-37 319C42 230 78 423 190 347s208-17 273 79 72 80 203 31" stroke="currentColor" strokeWidth="2" />
            <path d="M40 43c28 19 47 42 56 69m-4-79c25 17 41 37 53 62m365 151c27 9 51 11 74 6m-51 10c22 8 42 9 61 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="358" cy="201" r="7" fill="#f4bd72" /><circle cx="358" cy="201" r="14" stroke="#f4bd72" strokeOpacity=".5" />
          </svg>
          <div className="map-caption"><span className="map-caption-pin" /> Loreto, Perú <span className="map-caption-sep">·</span> 3°44′ S, 73°15′ O</div>
          <div className="art-label art-label-top">RÍOS QUE NOS CONECTAN</div>
          <div className="art-label art-label-bottom">AMAZONAS <span>01 / 05</span></div>
        </div>
        <div className="hero-bottom"><span>RUTAS FLUVIALES · LORETO</span><span>ESTIMACIONES PARA TU PRÓXIMO VIAJE</span></div>
      </section>

      <section className="workspace" id="estimador" aria-label="Planificador de viaje">
        <EstimarTiempo />
        <aside className="info-rail">
          <div className="rail-heading"><span className="rail-index">01</span><span>ANTES DE ZARPAR</span></div>
          <h2>Un mejor viaje<br />comienza <em>informado.</em></h2>
          <p className="rail-description">Tu estimación toma en cuenta las características del recorrido para orientarte antes de salir.</p>
          <div className="factor-list">
            <div className="factor"><span className="factor-icon">↗</span><span><b>Tu recorrido</b><small>Origen, destino y distancia</small></span><span className="factor-check">✓</span></div>
            <div className="factor"><span className="factor-icon">⌁</span><span><b>Tu embarcación</b><small>Lancha, rápido o ferry</small></span><span className="factor-check">✓</span></div>
            <div className="factor"><span className="factor-icon">◒</span><span><b>Las condiciones</b><small>Sentido del río y temporada</small></span><span className="factor-check">✓</span></div>
          </div>
          <div className="note-card"><span className="note-star">✳</span><p><b>Una estimación, no un horario.</b><br />Las condiciones del río y la operación de cada embarcación pueden cambiar la duración real.</p></div>
        </aside>
      </section>

      <footer className="footer"><MarcaRio /><span>Hecho para los caminos de agua de Loreto.</span><a href="#estimador">Volver arriba ↑</a></footer>
    </main>
  </div>
);
