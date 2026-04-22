# 📊 RiskScope — Calculadora de Riesgo de Inversiones

Herramienta web profesional con datos reales del mercado y análisis geopolítico para evaluar el riesgo de tus inversiones. Incluye 6 módulos: perfil de riesgo, volatilidad, análisis de portafolio, simulador de escenarios, análisis geopolítico y puntaje de conveniencia (1-100).

## ✨ Funciones

**1. 👤 Perfil de Riesgo** — Cuestionario de 5 preguntas que determina si eres conservador, moderado o agresivo.

**2. 📈 Volatilidad con datos en vivo** — Busca cualquier ticker (AAPL, SPY, bitcoin, WALMEX.MX, etc.) y la app descarga 2 años de datos, calcula volatilidad anualizada y muestra:
- Gráfico de precio histórico
- Histograma de distribución de rendimientos
- Ficha del activo con sector, industria, país y descripción
- Rango estadístico del 68% y 95% de los meses

**3. 🧺 Análisis de Portafolio** — Arma tu portafolio y obtén:
- Índice de diversificación (Herfindahl)
- Detección de concentraciones peligrosas
- Gráficos dobles: por activo y por tipo
- Advertencias automáticas

**4. 🔮 Simulador de Escenarios** — Proyecta tu inversión en escenarios pesimista / realista / optimista con aportes mensuales compuestos y gráfico interactivo.

**5. 🌍 Análisis Geopolítico** — **Novedad**: ingresa tus tickers y la app:
- Consulta sector y país de cada acción
- Cruza con base de datos de 8 conflictos globales activos (Rusia-Ucrania, Medio Oriente, EE.UU.-China/Taiwán, transición energética, carrera de IA, inflación, cadenas de suministro, clima)
- Calcula tu exposición neta a cada riesgo
- Genera mapa de calor visual (activo × conflicto)
- Ofrece recomendaciones personalizadas

**6. ⭐ Puntaje 1-100** — Métrica integral que combina 6 factores: perfil vs. volatilidad (25), diversificación (20), horizonte (15), fondo de emergencia (10), % patrimonio (10) y exposición geopolítica (20). Visualizado con un gauge animado.

---

## 🚀 Guía de despliegue en Vercel (para principiantes)

Esta guía asume que nunca has usado GitHub ni Vercel. Tiempo estimado: 15-20 minutos.

### Paso 1: Crear cuenta en GitHub

1. Ve a https://github.com/signup
2. Crea una cuenta con tu email (es gratis).
3. Confirma tu email.

### Paso 2: Crear un repositorio

1. Haz clic en el botón verde **"New"** (https://github.com/new).
2. Nombre: `calculadora-riesgo-inversiones`
3. Deja todo por defecto, Public está bien.
4. NO marques "Add a README file".
5. Haz clic en **"Create repository"**.

### Paso 3: Subir los archivos

1. En la página del repositorio nuevo, busca el texto **"uploading an existing file"** (link azul).
2. Haz clic y arrastra **todo el contenido** de la carpeta `risk-calculator-app`.
3. Archivos que deben aparecer:
   - `index.html`
   - `style.css`
   - `app.js`
   - `package.json`
   - `vercel.json`
   - `.gitignore`
   - `README.md`
   - `api/stock.js`
   - `api/crypto.js`
   - `api/asset-info.js`
   - `data/geopolitical.js`
4. En "Commit changes", escribe "Primera versión" y confirma.

**Importante**: asegúrate de que las carpetas `api/` y `data/` se suban con sus archivos dentro. GitHub preserva la estructura de carpetas al arrastrar.

### Paso 4: Crear cuenta en Vercel

1. Ve a https://vercel.com/signup
2. Haz clic en **"Continue with GitHub"**.
3. Autoriza a Vercel.

### Paso 5: Desplegar

1. En Vercel, clic en **"Add New..."** → **"Project"**.
2. Busca `calculadora-riesgo-inversiones` y haz clic en **"Import"**.
3. Framework Preset: "Other" (auto-detectado).
4. Clic en **"Deploy"**.
5. Espera ~1 minuto.

### Paso 6: ¡Listo!

Tendrás una URL tipo `https://calculadora-riesgo-inversiones.vercel.app`.

---

## 🔄 Actualizar la app

Cada push a GitHub redepliega automáticamente. Para editar:

1. Abre el archivo en GitHub.
2. Clic en el lápiz.
3. Modifica y guarda con "Commit changes".
4. Vercel detecta el cambio y despliega en ~1 min.

---

## 🌐 Tickers soportados

**Acciones EE.UU.**: `AAPL`, `MSFT`, `GOOGL`, `TSLA`, `AMZN`, `NVDA`, etc.

**ETFs**: `SPY`, `QQQ`, `VOO`, `VTI`, `VXUS`, `BND`, `GLD`.

**México (BMV)**: sufijo `.MX` → `WALMEX.MX`, `FEMSAUBD.MX`, `GRUMAB.MX`, `CEMEXCPO.MX`, `AMXB.MX`.

**Colombia (BVC)**: sufijo `.CL` → `ECOPETROL.CL`, `PFBCOLOM.CL`, `ISA.CL`.

**Chile (BCS)**: sufijo `.SN` → `FALABELLA.SN`, `COPEC.SN`, `CHILE.SN`.

**Argentina (BYMA)**: sufijo `.BA` → `GGAL.BA`, `YPFD.BA`, `PAMP.BA`.

**Brasil (B3)**: sufijo `.SA` → `PETR4.SA`, `VALE3.SA`, `ITUB4.SA`.

**Criptomonedas**: usa el selector "₿ Cripto" y el nombre en minúsculas: `bitcoin`, `ethereum`, `solana`, `cardano`, `ripple`, `dogecoin`.

---

## 📁 Estructura del proyecto

```
risk-calculator-app/
├── index.html              ← HTML principal (estructura)
├── style.css               ← Estilos y animaciones
├── app.js                  ← Lógica de la app (ES module)
├── data/
│   └── geopolitical.js     ← Base de datos de conflictos globales (editable)
├── api/
│   ├── stock.js            ← Proxy Yahoo Finance (acciones/ETFs)
│   ├── crypto.js           ← Proxy CoinGecko (cripto)
│   └── asset-info.js       ← Info de sector/país/industria
├── package.json
├── vercel.json             ← Config de Vercel (caché, timeouts)
├── .gitignore
└── README.md
```

---

## 🌍 Actualizar la base geopolítica

El archivo `data/geopolitical.js` contiene los conflictos globales con los sectores y tickers afectados. Fue curado con información pública hasta abril 2026. Para actualizarlo:

1. Abre `data/geopolitical.js` en GitHub.
2. Edita el array `geopoliticalRisks` para agregar nuevos conflictos, modificar severidades o cambiar tickers afectados.
3. Cada conflicto tiene esta estructura:
   ```js
   {
     id: 'identificador-unico',
     name: 'Nombre del conflicto',
     severity: 'alta' | 'media' | 'baja',
     icon: '🔥',
     description: 'Descripción breve...',
     sectorImpacts: { 'Energy': { direction: 1, magnitude: 3, reason: '...' } },
     countryImpacts: { 'US': { direction: 1, magnitude: 2 } },
     beneficiaryTickers: ['LMT', 'XOM'],
     vulnerableTickers: ['AAPL']
   }
   ```
4. Commit y Vercel lo desplegará automáticamente.

**Sectores válidos** (usan nombres de Yahoo Finance): Technology, Healthcare, Financial Services, Consumer Cyclical, Consumer Defensive, Energy, Industrials, Basic Materials, Communication Services, Utilities, Real Estate.

---

## ⚠️ Importante

- **No es asesoría financiera**: herramienta educativa únicamente.
- **Datos con 15-20 min de retraso**: adecuados para análisis de riesgo, no para trading activo.
- **Análisis geopolítico** curado manualmente: es una guía general, no una proyección cuantitativa precisa. Actualízalo periódicamente.
- **Yahoo Finance** es un servicio no oficial; si alguna vez falla, se puede cambiar por Alpha Vantage o Finnhub editando solo `api/stock.js`.
- **Límites de Vercel Hobby (gratis)**: 100 GB de ancho de banda al mes — más que suficiente para uso personal.

---

## 🔧 Desarrollo local (opcional)

```bash
npm install -g vercel
cd risk-calculator-app
vercel dev
```

Abre `http://localhost:3000`. Si prefieres no instalar Vercel CLI, puedes abrir `index.html` directamente en el navegador — funciona todo excepto la búsqueda en vivo y el análisis geopolítico (que necesitan el backend).
