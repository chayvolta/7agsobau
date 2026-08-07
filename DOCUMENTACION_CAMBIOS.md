# Cambios Realizados y Mejoras en el Geoportal

Este documento detalla todas las mejoras, correcciones y nuevas características implementadas en la aplicación para optimizar su funcionamiento en dispositivos móviles y de escritorio.

---

## 1. Idioma Inglés y Traducciones (i18n)
* **Texto de ayuda en inglés:** Actualizamos la descripción del paso "Learn More Button" en la guía interactiva en inglés para explicar claramente sus funciones:
  > *"Press the "Learn More" button to open the full historical record, view schedule details, access information, and costs."*
* **Traducciones globales:** Sincronizamos la traducción al cambiar de idioma (español/inglés) para la interfaz de usuario, perfiles, bitácoras de viaje y descripciones de medallas.

---

## 2. Mejoras para Celulares y iPhone (Vistas Móviles)
* **Botón de "Conoce más" centrado:** Corregimos el problema de visualización en dispositivos iOS/Safari donde el botón se desalineaba. Ahora se posiciona usando transformaciones CSS fluidas que garantizan su centrado horizontal.
* **Solución de desplazamiento de pantalla (Scroll):** Al finalizar o saltar la guía interactiva, la pantalla en móviles se desacomodaba y resultaba difícil volverla a su posición original. Implementamos un ajuste que devuelve automáticamente el foco a la parte superior (`window.scrollTo(0,0)`) al cerrar la guía.

---

## 3. Ajustes de la Guía Interactiva
* **Nuevos pasos explicativos:** Agregamos el selector de idioma y el botón de ayuda (signo de interrogación) a los pasos de la guía interactiva. Ahora, los nuevos usuarios sabrán de inmediato cómo cambiar el idioma de la app y cómo buscar ayuda rápida.
* **Simetría entre móvil y computadora:** Nos aseguramos de que la guía interactiva muestre exactamente la misma información detallada y los mismos pasos en celulares y en PC.

---

## 4. Actualización de Fichas y Medallas
* **Murales de Sofía Bassi:** Actualizamos el texto descriptivo del mural en ambos idiomas para dar crédito a los maestros que colaboraron con Sofía Bassi en 1969 mientras estaba en prisión:
  > *"Esta obra maestra del surrealismo mexicano es un testimonio de libertad intelectual, ya que fue pintada por la artista Sofía Bassi en 1969 mientras se encontraba en prisión. Contó con la colaboración de grandes maestros como Alberto Gironella, José Luis Cuevas, Rafael Coronel y Francisco Corzas..."*
* **Descripción de medallas en móvil:** Se corrigió un error que impedía visualizar las descripciones de las medallas "Soberano de la Costa" (abaniquillo) y "Gobernador/Guardián Ancestral" (jaguar) en las pantallas de celulares.

---

## 5. Ubicación GPS y Progreso de Medallas
* **Ajuste de ubicación de los sitios:** Corregimos un error de posición que hacía que la aplicación no reconociera cuando estabas en "El Malecón" o en otros puntos. Pusimos las coordenadas correctas para los 15 sitios históricos, asegurando que el cálculo de distancia funcione bien tanto en celulares como en computadoras.
* **Doble oportunidad para leer el GPS:** Antes, si el GPS tardaba en responder, la pantalla se quedaba cargando indefinidamente. Ahora el sistema hace dos intentos rápidos: primero busca la señal GPS de alta precisión por 4 segundos, y si no la encuentra, cambia de inmediato a buscar tu ubicación por internet (Wi-Fi) por 10 segundos. Esto evita que la aplicación se trabe.
* **Avisos de error más sencillos:** Cambiamos los mensajes confusos por alertas claras. Ahora, si el GPS falla, la ventana emergente te dice de forma simple si es porque tienes la ubicación desactivada en el navegador o si la señal tardó demasiado en responder.
* **Progreso de medallas al instante:** Programamos la sección del Perfil para que se actualice de inmediato al ganar una insignia. Así, la barra de progreso se pinta de verde y muestra los sitios visitados (ejemplo: 1 de 15) al momento, sin necesidad de actualizar o recargar toda la página.
* **Modo de prueba sin internet (Modo local):** En algunas oficinas, las redes de internet de la empresa bloquean la base de datos de la aplicación, haciendo que nunca cargue el progreso. Para resolver esto, creamos un modo de prueba. Al entrar usando el enlace especial (`?bypass-gps=true`), la aplicación guarda y lee tus visitas directamente en la memoria de la computadora o celular, permitiéndote probar la barra de progreso, la bitácora y las medallas sin depender de conexiones externas.
* **Explicación del juego en la pantalla de carga:** Agregamos un texto de ayuda que aparece mientras la aplicación valida tu ubicación. Este mensaje explica de forma muy sencilla cómo funciona el juego: te otorgará una medalla y puntos cuando te encuentres físicamente en el sitio histórico que seleccionaste en el mapa.
* **Efecto visual de celebración (Lluvia de confeti):** Agregamos una animación de confeti de muchos colores que estalla en la pantalla al ganar una insignia con éxito. La animación corre de manera fluida y desaparece por completo segundos después para no consumir recursos del celular o computadora.

---

## 6. Seguridad del Servidor y Control de Peticiones
* **Limitador de intentos de registro (Rate Limiting):** Configuramos un sistema de control de peticiones en el servidor para prevenir que bots o scripts automatizados saturen la hoja de cálculo de Google Sheets con registros basura. Ahora, cada dirección de red (IP) está limitada a enviar un máximo de 10 peticiones cada 10 minutos.
* **Validación de datos en el servidor:** Implementamos reglas estrictas en el servidor para sanitizar y verificar los datos que ingresan al formulario antes de guardarlos. El servidor ahora rechaza de forma automática cualquier intento de registro que contenga nombres menores a 2 o mayores a 80 letras, edades fuera del rango lógico de 1 a 115 años, o correos electrónicos con formatos no válidos.
* **Verificación de sesión mediante Tokens de Seguridad (Supabase JWT):** Configuramos un validador de pases en el servidor. Ahora, para que el servidor permita guardar un registro en Google Sheets, el cliente debe enviarle el token de sesión encriptado de Supabase. El servidor verifica en la nube de Supabase que el token sea real y que los datos de correo e ID coincidan exactamente con la persona que se acaba de registrar, impidiendo que cualquiera envíe datos falsos a nombre de otros.
* **Script de blindaje de base de datos:** Creamos el archivo [seguridad_supabase.sql](file:///d:/Desarrollos/Tianguis1/seguridad_supabase.sql) que contiene las directivas SQL para activar las políticas de seguridad RLS en Supabase. Al ejecutarlo en la consola de Supabase, se bloquea el acceso a las tablas de modo que los usuarios solo puedan consultar y guardar sus propios registros.

---

## 7. Optimización y Limpieza de Código (Refactorización)
* **Eliminación del mapa 3D (MapLibre):** Se eliminó por completo la librería `maplibre-gl` y todos los componentes relacionados (`Map.jsx`, `MapControls.jsx`, `BasemapControls.jsx`, `LayerLegend.jsx`, `LayerControls.jsx`) porque la aplicación ahora utiliza exclusivamente el mapa interactivo ilustrado (`ScrollStory.jsx`).
* **Limpieza de dependencias y datos geográficos:** Se eliminó el hook `useGeoJSON.js` que mezclaba los datos del CSV con el GeoJSON antiguo, ya que toda la información actual de las tarjetas se maneja de forma local y directa en la app. También se desinstalaron 5 librerías "fantasma" (`@turf/projection`, `proj4`, `papaparse`, `@tmcw/togeojson`, `@xmldom/xmldom`) que ya no se ocupaban, haciendo que el proyecto sea más ligero, rápido y libre de vulnerabilidades.
