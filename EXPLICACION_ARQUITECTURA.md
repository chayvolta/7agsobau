# Análisis Arquitectónico del Proyecto: Geoportal Acapulco

Este documento desglosa cada parte de tu proyecto, explicando **por qué se eligieron estas tecnologías y estructuras**, y **por qué es la mejor manera de hacerlo** para una aplicación moderna orientada a mapas interactivos y visualización de datos.

---

## 1. Tecnologías Base (Core)

### Vite + React 19
- **¿Por qué Vite?** Vite es un empaquetador (bundler) extremadamente rápido. A diferencia de Webpack (Create React App), Vite utiliza módulos ES nativos del navegador durante el desarrollo, lo que significa que el servidor arranca en milisegundos y las actualizaciones en pantalla (HMR) son instantáneas, sin importar qué tan grande sea el proyecto.
- **¿Por qué React 19?** Es la biblioteca líder para interfaces de usuario. React permite construir componentes modulares y reutilizables. La versión 19 incluye mejoras de rendimiento bajo el capó que hacen que el renderizado de interfaces complejas (como mapas con muchos controles) sea más fluido.

## 2. Herramientas Geoespaciales y Visualización 3D

Tu proyecto tiene un fuerte enfoque en mapas (geoportal). Las elecciones aquí son de nivel profesional:

- **Turf.js (`@turf/projection`) & Proj4**: 
  - *Justificación:* Turf es el estándar de oro para análisis geoespacial en el navegador. Proj4 permite convertir coordenadas entre diferentes sistemas de proyección (imprescindible cuando trabajas con datos gubernamentales o geográficos variados).
- **Three.js & React Three Fiber (`three`, `@react-three/fiber`)**: 
  - *Justificación:* Permiten integrar modelos 3D y gráficos avanzados directamente en la web. React Three Fiber te deja escribir código 3D usando la sintaxis declarativa de React, lo que mantiene tu código limpio y fácil de mantener.

## 3. Backend, Base de Datos y Autenticación

Tienes una arquitectura "híbrida" muy interesante y robusta:

- **Supabase (`@supabase/supabase-js`)**: 
  - *Justificación:* Es una alternativa open-source a Firebase basada en PostgreSQL. Te proporciona base de datos en tiempo real, autenticación segura y almacenamiento de archivos sin tener que configurar servidores complejos. Es ideal para manejar usuarios y datos dinámicos escalables.
- **Servidor Express Local (`express`, `better-sqlite3`)**: 
  - *Justificación:* La carpeta `server/` con SQLite sugiere que manejas procesos locales, posiblemente para procesar archivos grandes, servir datos estáticos en entornos cerrados, o actuar como un proxy/API intermedio para no saturar Supabase. SQLite es perfecto aquí porque no requiere instalación, es un solo archivo y es rapidísimo para consultas locales.

## 4. Estructura del Código (Arquitectura de Carpetas)

La organización que tienes en `src/` sigue los principios de "Separación de Preocupaciones" (Separation of Concerns):

- **`src/components/`**: 
  - *Por qué hacerlo así:* Contiene piezas visuales independientes (ej. `DetailCard.jsx`, `MapControls.jsx`). Esto permite que si un botón falla, no colapse todo el mapa. Facilita el trabajo en equipo y la reutilización.
- **`src/hooks/` (ej. `useGeoJSON.js`, `useHashState.js`)**: 
  - *Por qué hacerlo así:* Extrae la **lógica** de los componentes visuales. Si `App.jsx` tuviera todo el código de cómo cargar un GeoJSON, el archivo tendría miles de líneas y sería ilegible. Los hooks mantienen los componentes limpios y enfocados solo en "mostrar" cosas.
- **`src/utils/`**: 
  - *Por qué hacerlo así:* Son funciones puras (ej. formato de fechas, matemáticas, `translations.js`). Se separan para poder probarlas fácilmente y usarlas en cualquier parte del proyecto sin importar React.
- **`src/context/`**: 
  - *Por qué hacerlo así:* Maneja el estado global (como saber si el usuario está logueado) sin tener que pasar esa información componente por componente (evita el *prop drilling*).

## 5. Diseño, Estilos y Animaciones

- **Tailwind CSS (`tailwindcss`, `postcss`)**: 
  - *Justificación:* En lugar de tener archivos CSS separados gigantes que son difíciles de mantener, Tailwind usa "clases de utilidad". Esto asegura que el diseño sea consistente, acelera el desarrollo y elimina el CSS no utilizado en producción, haciendo la app más ligera.
- **GSAP y Anime.js**: 
  - *Justificación:* Mientras que CSS sirve para animaciones simples, GSAP es el motor de animación más potente para la web. Permite secuencias de animación complejas (útil para transiciones de mapas o modales) que se ejecutan a 60 fotogramas por segundo.

## 6. Progresive Web App (PWA) y Utilidades Adicionales

- **`public/sw.js` (Service Worker)**: 
  - *Justificación:* Indica que tu app tiene capacidades offline o de caché avanzada. Esto es crítico en geoportales donde cargar teselas (tiles) de mapas consume muchos datos; el SW puede cachearlas para que el mapa cargue rápido incluso con mala conexión.
- **ESLint (`eslint.config.js`)**: 
  - *Justificación:* Es un analizador de código que te obliga a escribir JavaScript de calidad. Evita errores comunes antes de que ejecutes el código, manteniendo un estándar profesional.
