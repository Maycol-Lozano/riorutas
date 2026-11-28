import React, { useState } from "react";

const API = (import.meta.env.VITE_ML_URL || "http://localhost:8000").replace(/\/$/, "");
const formato = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 2 });

function mensajeError(datos) {
  if (typeof datos.detail === "string") return datos.detail;
  return Object.entries(datos).map(([campo, mensaje]) =>
    `${campo.replaceAll("_", " ")}: ${[].concat(mensaje).join(" ")}`
  ).join(". ");
}

function DesgloseTiempo({ horas }) {
  const totalMinutos = Math.max(1, Math.round(Number(horas) * 60));
  const horasEnteras = Math.floor(totalMinutos / 60);
  const minutos = totalMinutos % 60;
  return (
    <div className="time-result" aria-label={`${horasEnteras} horas y ${minutos} minutos aproximadamente`}>
      <span className="time-value">{horasEnteras}<small>h</small></span>
      <span className="time-divider">:</span>
      <span className="time-value">{String(minutos).padStart(2, "0")}<small>min</small></span>
    </div>
  );
}

export default function EstimarTiempo() {
  const [resultado, guardarResultado] = useState(null);
  const [error, guardarError] = useState("");
  const [cargando, guardarCargando] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    const datos = Object.fromEntries(new FormData(evento.currentTarget));
    datos.distancia_km = Number(datos.distancia_km);
    guardarResultado(null);
    guardarError("");
    guardarCargando(true);
    try {
      const respuesta = await fetch(`${API}/api/predecir/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });
      const contenido = await respuesta.json().catch(() => null);
      if (!respuesta.ok || !contenido) {
        throw new Error(contenido ? mensajeError(contenido) : `El servicio no respondió correctamente (HTTP ${respuesta.status}).`);
      }
      guardarResultado(contenido);
    } catch (fallo) {
      guardarError(fallo instanceof TypeError ? "No se pudo conectar con el servicio de estimación. Comprueba que la API esté iniciada." : fallo.message);
    } finally {
      guardarCargando(false);
    }
  }

  const metodo = resultado?.metodo;
  const etiquetaMetodo = metodo === "publicado" ? "REFERENCIA PUBLICADA" : metodo === "referencial" ? "CÁLCULO REFERENCIAL" : "MODELO DE APRENDIZAJE AUTOMÁTICO";

  return (
    <section className="estimator-card" aria-labelledby="form-title">
      <div className="card-kicker"><span className="card-kicker-number">01</span><span>PLANIFICA TU RECORRIDO</span><span className="card-kicker-line" /></div>
      <div className="form-heading">
        <div><h2 id="form-title">¿A dónde vamos?</h2><p>Completa los datos de tu viaje por el río.</p></div>
        <span className="form-compass" aria-hidden="true">N</span>
      </div>

      <form onSubmit={enviar}>
        <fieldset disabled={cargando}>
          <legend className="sr-only">Datos del viaje</legend>
          <div className="route-inputs">
            <label className="field"><span className="field-label"><span className="location-dot origin-dot" /> Puerto de origen</span><input name="origen" autoComplete="off" maxLength={60} placeholder="Ej. Iquitos" required /></label>
            <div className="route-connector" aria-hidden="true"><span /></div>
            <label className="field"><span className="field-label"><span className="location-dot destination-dot" /> Puerto de destino</span><input name="destino" autoComplete="off" maxLength={60} placeholder="Ej. Nauta" required /></label>
          </div>

          <div className="field-grid">
            <label className="field"><span className="field-label">Embarcación</span><span className="select-wrap"><select name="tipo_embarcacion" defaultValue="lancha"><option value="lancha">Lancha</option><option value="rapido">Rápido</option><option value="ferry">Ferry</option></select><span className="select-chevron">⌄</span></span></label>
            <label className="field"><span className="field-label">Sentido del viaje</span><span className="select-wrap"><select name="sentido" defaultValue="bajada"><option value="bajada">Bajada · a favor de la corriente</option><option value="surcada">Surcada · contra la corriente</option></select><span className="select-chevron">⌄</span></span></label>
            <label className="field"><span className="field-label">Temporada del río</span><span className="select-wrap"><select name="temporada" defaultValue="creciente"><option value="creciente">Creciente</option><option value="vaciante">Vaciante</option></select><span className="select-chevron">⌄</span></span></label>
            <label className="field"><span className="field-label">Distancia del recorrido</span><span className="distance-input"><input type="number" name="distancia_km" min={1} max={3000} step="any" placeholder="0" required /><span>km</span></span></label>
          </div>
          <button className="submit-button" type="submit"><span>{cargando ? "Calculando tu recorrido…" : "Calcular tiempo de viaje"}</span><span className="button-arrow" aria-hidden="true">{cargando ? "···" : "↗"}</span></button>
          <p className="form-hint"><span aria-hidden="true">✳</span> La estimación considera el tipo de embarcación y las condiciones del río.</p>
        </fieldset>
      </form>

      <div role="status" aria-live="polite">
        {error && <div className="error-card" role="alert"><span className="error-icon">!</span><div><b>No pudimos calcular el viaje</b><p>{error}</p></div></div>}
        {resultado && <section className="result-card" aria-labelledby="result-title">
          <div className="result-topline"><span className="result-live"><i /> ESTIMACIÓN LISTA</span><span className="result-method">{etiquetaMetodo}</span></div>
          <h3 id="result-title">Tiempo aproximado en ruta</h3>
          <DesgloseTiempo horas={resultado.horas_estimadas} />
          <p className="result-decimal">Equivale a {formato.format(resultado.horas_estimadas)} horas de viaje.</p>
          {metodo === "publicado" && <p className="result-note">Referencia publicada para esta ruta y embarcación. No se ajusta por la distancia, temporada o sentido ingresados. {resultado.fuente_url && <a href={resultado.fuente_url} target="_blank" rel="noreferrer">Consultar fuente ↗</a>}</p>}
          {metodo === "referencial" && <p className="result-note">Cálculo orientativo con una velocidad supuesta de {formato.format(resultado.velocidad_referencia_kmh)} km/h.</p>}
          {resultado.version_modelo && <div className="model-quality"><span>PRECISIÓN DEL MODELO</span><b>MAE {formato.format(resultado.mae_horas)} h</b><small>Error absoluto medio en prueba · Modelo v{resultado.version_modelo}</small></div>}
        </section>}
      </div>
    </section>
  );
}
