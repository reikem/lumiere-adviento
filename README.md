# Lumiere Adviento

Aplicación web pública e interactiva de Adviento y cierre de año diseñada en **React**, **TypeScript**, **Tailwind CSS v4**, **Three.js** y **Express**. Todas las tarjetas e ilustraciones navideñas vienen pre-generadas y listas para usar sin requerir claves externas.

## Características principales

- **Calendario de Adviento de 24 días (`src/components/AdventGrid.tsx`)**:
  - Ventanas diarias con desbloqueo automático según la fecha de diciembre o modo de vista previa libre.
  - Efecto visual de cristal roto con animación al interactuar con los días pasados.
  - Reflexiones emotivas diarias y registro de apertura persistente en `localStorage`.
- **Apertura de Regalo en 3D y Nieve (`src/components/GiftBox3D.tsx`, `src/components/SnowfallCanvas.tsx`)**:
  - Caja de regalo procedural en Three.js con iluminación PBR (`RoomEnvironment`, `ACESFilmicToneMapping`), tapa abatible con amortiguación suave, moño satinado, estrella dorada ascendente y copos de nieve instanciados.
  - Efecto de nieve cayendo en pantalla completa respetando `prefers-reduced-motion`.
- **Música Navideña de Fondo (`src/utils/festiveAudio.ts`)**:
  - Motor Web Audio API integrado sin archivos externos (*Noche de Paz*, *Campanas de Invierno*, *Alegría al Mundo* y carillón al abrir regalos).
- **24 Tarjetas Precreadas, Plantillas y Retratos (`src/components/CardCustomizerStudio.tsx`)**:
  - 5 plantillas editoriales prediseñadas (*Botánica Dorada*, *Noche Nórdica*, *Hogar Escarlata*, *Brisa Invernal*, *Cálido Pergamino*).
  - Galería completa de 24 tarjetas precreadas e ilustraciones pre-generadas para mujeres, hombres, niños, niñas y personas mayores en `src/assets/images/`.
  - Las integraciones opcionales de IA (`server.ts` y `CardCustomizerStudio.tsx`) permanecen comentadas para referencia futura.
- **Exportación HD y Redes Sociales (`src/utils/cardExporter.ts`)**:
  - Renderizado en lienzo `1200×1600 px` y descarga directa en formato PNG de alta calidad.
  - Compartición directa mediante Web Share API, WhatsApp, X/Twitter y Facebook.
- **Desafíos Saludables y Notificaciones Push (`src/components/WellnessNotificationsView.tsx`)**:
  - 24 micro-desafíos de salud física y mental agrupados por categoría (*Cuerpo y Energía*, *Mente y Calma*, *Vínculos y Amor*, *Propósito y Gratitud*).
  - Recordatorios diarios configurables con `Notification` API y bandeja interna.
- **Despedida 31 de Diciembre (`src/components/YearEndFarewellView.tsx`)**:
  - Resumen personalizado de fin de año basado en logros registrados y desafíos completados.
  - Gráficos SVG interactivos (evolución mensual Ene–Dic y anillo de equilibrio por pilares vitales) y exportación en PNG.
- **Modo Oscuro Automático o Manual (`src/index.css`, `src/App.tsx`)**:
  - Sincronización con `prefers-color-scheme` del sistema y selector manual (*Sistema / Claro / Oscuro*).

## Puesta en marcha

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Iniciar entorno de desarrollo:
   ```bash
   npm run dev
   ```
3. Verificar tipos y compilar para producción:
   ```bash
   npm run lint
   npm run build
   ```

## Despliegue en GitHub Pages

El repositorio incluye el flujo automático `.github/workflows/deploy-pages.yml`:

1. Sube el proyecto a GitHub en la rama `main` o `master`.
2. En el repositorio de GitHub, ve a **Settings → Pages → Build and deployment → Source** y selecciona **GitHub Actions**.
3. Cada `push` (o ejecución manual desde la pestaña **Actions**) compilará la aplicación con su ruta base automática y publicará la versión estática en GitHub Pages.

