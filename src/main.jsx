import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AppProvider } from './context/AppContext'
import { AuthProvider } from './context/AuthContext'

// Captura y suprime errores de cancelación de solicitudes (AbortError) para evitar pantallas de error en el desarrollo
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    const error = event.reason;
    if (
      error &&
      (error.name === 'AbortError' ||
        error.message?.includes('aborted') ||
        error.message?.includes('signal is aborted'))
    ) {
      event.preventDefault();
      console.warn('Unhandled AbortError suppressed:', error.message);
    }
  });

  /*
   * PROTECCIÓN DE ASSETS Y CÓDIGO (ANTI-ROBO):
   * 1. Bloqueamos el evento 'contextmenu' que es el que despliega el menú del click derecho
   *    (o dejar presionado en el celular), evitando que los usuarios puedan dar click
   *    en "Guardar imagen como..." o "Inspeccionar elemento".
   */
  window.addEventListener('contextmenu', (event) => {
    event.preventDefault();
  });
  
  /*
   * 2. Bloqueamos los atajos de teclado más comunes utilizados para abrir 
   *    las herramientas de desarrollador del navegador (DevTools) o para ver el código fuente.
   *    - F12: Abre DevTools
   *    - Ctrl+Shift+I / Ctrl+Shift+J / Ctrl+Shift+C: Abren distintas pestañas de DevTools
   *    - Ctrl+U: Muestra el código fuente HTML de la página
   */
  window.addEventListener('keydown', (event) => {
    if (
      event.key === 'F12' || 
      (event.ctrlKey && event.shiftKey && (event.key === 'I' || event.key === 'C' || event.key === 'J')) || 
      (event.ctrlKey && event.key === 'U')
    ) {
      event.preventDefault();
    }
  });
}

/**
 * @file main.jsx
 * @description Punto de entrada de renderizado de React en el DOM.
 * Envuelve la aplicación principal en React StrictMode, AppProvider global y AuthProvider para autenticación de Google.
 */

/*
 * FAKE GPS PARA PRUEBAS: si la URL trae ?fake-gps=true&lat=...&lng=...,
 * sobrescribe navigator.geolocation para simular que el usuario está en esas
 * coordenadas. Sin el parámetro, la app usa el GPS real como siempre.
 */
if (typeof window !== 'undefined') {
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('fake-gps') === 'true') {
    const fakeLat = parseFloat(urlParams.get('lat') || '16.8496932');
    const fakeLng = parseFloat(urlParams.get('lng') || '-99.9067032');
    const fakePosition = {
      coords: {
        latitude: fakeLat,
        longitude: fakeLng,
        accuracy: 5,
        altitude: null,
        altitudeAccuracy: null,
        heading: null,
        speed: null,
      },
      timestamp: Date.now(),
    };
    navigator.geolocation.getCurrentPosition = (success) => success(fakePosition);
    navigator.geolocation.watchPosition = (success) => {
      success(fakePosition);
      return 1;
    };
    console.log(`[FAKE GPS] Usando ubicación simulada: ${fakeLat}, ${fakeLng}`);
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </AppProvider>
  </StrictMode>,
)

// Desactivación temporal y limpieza del Service Worker para desarrollo y pruebas locales
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    for (const registration of registrations) {
      registration.unregister();
      console.log('[Service Worker] Removido para evitar conflictos de caché de desarrollo');
    }
  });
}

// Limpiar Cache Storage para forzar la recarga de JS y CSS modificados en desarrollo local
if (typeof window !== 'undefined' && 'caches' in window) {
  window.caches.keys().then((keys) => {
    return Promise.all(keys.map(key => window.caches.delete(key)));
  }).then(() => {
    console.log('[Cache Storage] Todas las cachés locales han sido borradas.');
  }).catch(err => console.error('[Cache Storage] Error al borrar caché:', err));
}
