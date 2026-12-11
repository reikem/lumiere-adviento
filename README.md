# Lumiere Adviento

Aplicación web interactiva de Adviento y cierre de año diseñada en **React**, **TypeScript**, **Tailwind CSS v4**, **Three.js** y **Express** con integración al SDK `@google/genai`.

## Características principales

- **Calendario de Adviento de 24 días (`src/components/AdventGrid.tsx`)**:
  - Ventanas diarias con desbloqueo automático según la fecha de diciembre o modo de vista previa libre.
  - Reflexiones emotivas diarias y registro de apertura persistente en `localStorage`.
- **Apertura de Regalo en 3D y Nieve (`src/components/GiftBox3D.tsx`, `src/components/SnowfallCanvas.tsx`)**:
  - Caja de regalo procedural en Three.js con iluminación PBR (`RoomEnvironment`, `ACESFilmicToneMapping`), tapa abatible con amortiguación suave, moño satinado, estrella dorada ascendente y copos de nieve instanciados.
  - Efecto de nieve cayendo en pantalla completa respetando `prefers-reduced-motion`.
- **Música Navideña de Fondo + Generador Lyria (`src/utils/festiveAudio.ts`, `server.ts`)**:
  - Motor Web Audio API integrado sin archivos externos (*Noche de Paz*, *Campanas de Invierno*, *Alegría al Mundo* y carillón al abrir regalos).
  - Generación de pistas festivas con **Lyria** (`lyria-3-clip-preview` / `lyria-3-pro-preview`) desde el servidor.
- **Personalización, Plantillas Prediseñadas y Nano Banana 3 (`src/components/CardCustomizerStudio.tsx`)**:
  - 5 plantillas editoriales prediseñadas (*Botánica Dorada*, *Noche Nórdica*, *Hogar Escarlata*, *Brisa Invernal*, *Cálido Pergamino*).
  - Ilustraciones y retratos navideños para mujeres, hombres y familias de diversas edades, con generación bajo demanda usando **Nano Banana 3** (`gemini-nano-banana-3`).
  - Redacción asistida de dedicatorias y desafíos con **Gemini 4** (`gemini-4-hydrogen`) y postales en video (`16:9` / `9:16`) con **Gemini Omni Flash** (`gemini-omni-1.2-flash`).
- **Exportación HD y Redes Sociales (`src/utils/cardExporter.ts`)**:
  - Renderizado en lienzo `1200×1600 px` y descarga directa en formato PNG de alta calidad.
  - Compartición directa mediante Web Share API, WhatsApp, X/Twitter y Facebook.
- **Desafíos Saludables y Notificaciones Push (`src/components/WellnessNotificationsView.tsx`)**:
  - 24 micro-desafíos de salud física y mental agrupados por categoría (*Cuerpo y Energía*, *Mente y Calma*, *Vínculos y Amor*, *Propósito y Gratitud*).
  - Recordatorios diarios configurables con `Notification` API y bandeja interna.
- **Despedida 31 de Diciembre (`src/components/YearEndFarewellView.tsx`)**:
  - Resumen personalizado de fin de año basado en logros registrados y desafíos completados.
  - Gráficos SVG interactivos (evolución mensual Ene–Dic y anillo de equilibrio por pilares vitales), carta emotiva generada por IA y exportación en PNG.
- **Modo Oscuro Automático o Manual (`src/index.css`, `src/App.tsx`)**:
  - Sincronización con `prefers-color-scheme` del sistema y selector manual (*Sistema / Claro / Oscuro*).

## Arquitectura del proyecto

```text
├── server.ts                                 # Servidor Express + Vite + rutas @google/genai
├── index.html                                # Entrada HTML y fuentes Tipográficas
├── src/
│   ├── App.tsx                               # Estado global, tema, notificaciones y rutas de vista
│   ├── index.css                             # Tailwind CSS v4 + @custom-variant dark
│   ├── types/advent.ts                       # Definiciones de tipos TypeScript
│   ├── data/adventData.ts                    # 24 días, plantillas, recursos e hitos iniciales
│   ├── utils/
│   │   ├── festiveAudio.ts                   # Sintetizador navideño Web Audio API
│   │   ├── cardExporter.ts                   # Exportación PNG 1200x1600 y compartir en redes
│   │   └── notifications.ts                  # Utilidades de notificaciones push del navegador
│   └── components/
│       ├── Navbar.tsx                        # Barra superior responsiva y navegación móvil inferior
│       ├── SnowfallCanvas.tsx                # Lienzo ambiental de nieve cayendo
│       ├── GiftBox3D.tsx                     # Escena 3D interactiva Three.js de apertura de regalo
│       ├── AdventGrid.tsx                    # Portada acogedora y grilla de 24 ventanas
│       ├── GiftRevealModal.tsx               # Modal de sorpresa 3D, desafío y tarjeta exportable
│       ├── CardCustomizerStudio.tsx          # Estudio de plantillas, Nano Banana 3, Lyria y Omni
│       ├── WellnessNotificationsView.tsx     # Centro de desafíos saludables y recordatorios push
│       └── YearEndFarewellView.tsx           # Cierre del 31 de diciembre con gráficos interactivos
```

## Puesta en marcha

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Configurar variables de entorno en `.env` (basado en `.env.example`):
   ```env
   GEMINI_API_KEY="tu_clave_de_gemini"
   ```
   > Nota: Los modelos de texto (`gemini-4-hydrogen`) funcionan con clave estándar, mientras que `gemini-nano-banana-3`, `lyria-3-clip-preview`, `lyria-3-pro-preview` y `gemini-omni-1.2-flash` requieren una clave con facturación habilitada.
3. Iniciar entorno de desarrollo:
   ```bash
   npm run dev
   ```
4. Compilar para producción y verificar tipos:
   ```bash
   npm run lint
   npm run build
   ```
