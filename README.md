# RíoRutas · T07 — Predicción del tiempo de viaje (ML + Django REST + React)

Seminario de Complementación Práctica II (PIAD530) · NRC 53384 · SNT26-1
Ingeniería de Software con Inteligencia Artificial · Semestre V
Equipo: Individual · Integrante: Maycol Lozano

Un usuario elige origen, destino, tipo de embarcación, sentido y temporada, y la web responde
«≈ X h (± MAE h)». La estimación sale de una red neuronal de regresión (Keras) publicada como
API en Django REST y consumida desde una página en React.

## Estructura del repositorio

```
riorutas/
├── ml/
│   ├── S05_T07_Entrenamiento_Equipo.ipynb   # cuaderno de Colab (análisis, entrenamiento, métricas)
│   ├── exportar.sql                         # consulta para exportar viajes.csv desde MySQL
│   └── solicitud_datos_apn.md               # solicitud de registros históricos de viajes
├── riorutas-ml/                             # API Django REST
│   ├── config/                              # settings.py, urls.py
│   ├── prediccion/
│   │   ├── modelos/                         # modelo_tiempo.keras, preprocesador.joblib, metadata.json
│   │   ├── ml.py                            # carga el modelo una sola vez y predice
│   │   ├── serializers.py                   # valida los datos que llegan desde React
│   │   ├── views.py                         # POST /api/predecir/ y GET /api/modelo/
│   │   └── referencias.py                   # tiempos publicados (respaldo si no hay modelo)
│   ├── manage.py
│   └── requirements.txt
├── frontend/                                # React 19 + Vite
│   └── src/pages/EstimarTiempo.jsx          # página «Estimar tiempo»
└── README.md
```

## Resultados del modelo

| MAE del modelo (h) | MAE del modelo base (h) | Filas del dataset |
|--------------------|-------------------------|-------------------|
| 1,22               | 15,06                   | 420               |

Valores tomados de `riorutas-ml/prediccion/modelos/metadata.json`.

- **Modelo base:** predice siempre el promedio de `duracion_horas` del conjunto de entrenamiento.
- **Modelo:** red neuronal `Dense(64) → Dense(32) → Dense(1)`, optimizador Adam, pérdida MSE,
  `EarlyStopping` (paciencia 20) y semilla fija (42).
- **Preprocesamiento:** `OneHotEncoder` para origen, destino, tipo de embarcación, sentido y
  temporada, y `StandardScaler` para `distancia_km`. El preprocesador se guarda aparte
  (`preprocesador.joblib`) para transformar los datos nuevos igual que en el entrenamiento.
- **División de datos:** entrenamiento, validación y prueba con la misma semilla.
- **Origen de los datos:** datos de práctica (sintéticos), con rutas de Loreto y velocidades
  razonables por tipo de embarcación, generados para probar el flujo completo. **No son viajes
  reales.** Para una versión de producción hay que exportar los viajes reales con
  `ml/exportar.sql`, reentrenar y reemplazar los archivos de `prediccion/modelos/`.

El modelo solo es válido si su MAE de prueba es menor que el del modelo base.

## Columnas del dataset

| Columna            | Tipo                                   | Ejemplo  |
|--------------------|----------------------------------------|----------|
| `origen`           | texto                                  | Iquitos  |
| `destino`          | texto                                  | Requena  |
| `tipo_embarcacion` | `lancha`, `rapido` o `ferry`           | rapido   |
| `sentido`          | `surcada` (río arriba) o `bajada`      | surcada  |
| `temporada`        | `creciente` o `vaciante`               | vaciante |
| `distancia_km`     | número                                 | 160      |
| `duracion_horas`   | número (lo que se predice)             | 11.5     |

## Cómo levantar la API (Python 3.12)

```powershell
cd riorutas-ml
py -3.12 -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python manage.py runserver 8000
```

En Linux o macOS la activación es `source .venv/bin/activate`.

Los archivos `modelo_tiempo.keras`, `preprocesador.joblib` y `metadata.json` deben estar en
`riorutas-ml/prediccion/modelos/`. `requirements.txt` fija las mismas versiones de TensorFlow,
Keras y scikit-learn que usó Colab; si no coinciden, falla la carga del `.keras` o del `.joblib`.

### Endpoints

| Método | Ruta             | Descripción                                                 |
|--------|------------------|-------------------------------------------------------------|
| POST   | `/api/predecir/` | Estima la duración del viaje                                |
| GET    | `/api/modelo/`   | Devuelve la metadata del modelo (503 si no está disponible) |

Ejemplo de petición:

```http
POST http://localhost:8000/api/predecir/
Content-Type: application/json

{ "origen": "Iquitos", "destino": "Requena", "tipo_embarcacion": "rapido",
  "sentido": "surcada", "temporada": "vaciante", "distancia_km": 160 }
```

Respuesta con el modelo cargado:

```json
{ "horas_estimadas": 6.2, "mae_horas": 1.22, "version_modelo": "1.0" }
```

- Con datos inválidos o campos faltantes responde **400** e indica qué campo falló.
- Si una ruta no figura en los datos de entrenamiento (cuando la metadata incluye
  `rutas_entrenamiento`), responde **400**.
- Si el modelo no está disponible, la API responde con un tiempo publicado
  (`"metodo": "publicado"`) o con un cálculo referencial por velocidad
  (`"metodo": "referencial"`). Esas respuestas **no** incluyen margen de error y no provienen de
  la red neuronal.
- La primera petición tarda unos segundos porque carga el modelo; las siguientes usan la caché de
  `lru_cache`.

## Cómo levantar el frontend

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

En `.env`: `VITE_ML_URL=http://localhost:8000`. Abrir http://localhost:5173 y usar el formulario
**Estimador de viaje**. La API de Django debe estar corriendo.

## Cómo reentrenar el modelo

1. Exportar los viajes con `ml/exportar.sql` a `viajes.csv` (300 filas o más).
2. Abrir `ml/S05_T07_Entrenamiento_Equipo.ipynb` en Google Colab, subir `viajes.csv` y ejecutar todo.
3. Descargar `riorutas-artefactos.zip` y copiar `modelo_tiempo.keras`, `preprocesador.joblib` y
   `metadata.json` a `riorutas-ml/prediccion/modelos/`.
4. Reemplazar `riorutas-ml/requirements.txt` por el que incluye el zip (mismas versiones que Colab).

## Evidencia

Video de máximo 3 minutos: `S05_T07_Video_Lozano.mp4` — Colab con las dos MAE, la petición a la
API con su respuesta, y la página de React estimando un viaje surcada y otro bajada.
Enlace o ubicación: _completar_

## Declaración de uso de IA

- **Herramienta(s):** Claude (Anthropic).
- **Para qué la usé (pasos concretos):** para estructurar el proyecto, escribir el cuaderno de
  entrenamiento, la API Django, la página de React y el README, generar un conjunto de datos de
  práctica y resolver errores de instalación y de entorno (versión de Python, entorno virtual,
  Git y GitHub).
- **Qué parte del código o del texto vino de la IA:** la primera versión del cuaderno de Colab, de
  la API (`ml.py`, `serializers.py`, `views.py`), de la página `EstimarTiempo.jsx`, del CSV de
  práctica y de la base de este README. El código base del proyecto (estilos, `referencias.py` y
  la estructura final de la API) viene del material del profesor.
- **Cómo verifiqué que funcionaba:** ejecuté el cuaderno en Colab y revisé las dos MAE (el modelo
  supera al base), levanté la API y probé peticiones válidas e inválidas, y probé la página en el
  navegador con un viaje surcada y otro bajada.
- **Qué cambié de lo que propuso:** adapté el código al proyecto base del profesor en lugar de
  reemplazarlo, usé Python 3.12 en un entorno virtual propio, ajusté las versiones de las
  librerías a las de Colab y reorganicé las carpetas para el repositorio.
