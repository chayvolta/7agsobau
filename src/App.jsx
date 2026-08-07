import { useState, useEffect, useRef, useMemo } from 'react';
import { SVG_PUNTOS } from './utils/routeData';
import { SITIOS_INFO, SITIOS_INFO_EN } from './utils/sitiosInfo';
import { TRANSLATIONS } from './utils/translations';
import { getSiteCoordinates } from './utils';
import { useAppContext } from './context/AppContext';
import ProfilePage from "./components/Profile/ProfilePage";
import NavBar from './components/NavBar';
import ProfileModal from './components/Profile/ProfileModal';
import ScrollStory from './components/ScrollStory';
import GovFooter from './components/GovFooter';
import { useCheckins } from './hooks/useCheckins';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';
import confetti from 'canvas-confetti';
import { supabase } from './lib/supabase';

/**
 * @file App.jsx
 * @description Punto de entrada principal y enrutador del frontend de la aplicación.
 * Gestiona el estado de navegación de páginas (Landing y Portal de Mapas/SiguientePage)
 * y muestra efectos decorativos como lluvia de imágenes flotantes y armaduras históricas.
 */

const LLUVIA_COUNT = 28;
const LLUVIA_IMAGES = Array.from({ length: 14 }, (_, i) => `/assets/lluvia_image${i + 1}.png`);

/**
 * LluviaAcapulco - Componente de animación que genera una "lluvia" de imágenes turísticas flotantes.
 * 
 * @param {Object} props - Propiedades del componente.
 * @param {boolean} props.fast - Si es verdadero, acelera la velocidad de caída de las imágenes.
 */

/* ─── Lluvia Acapulco ─── */
function LluviaAcapulco({ fast }) {
  const pieces = useMemo(() => Array.from({ length: LLUVIA_COUNT }, (_, i) => {
    const style = {
      left: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 8}s`,
      animationDuration: fast ? `${5 + Math.random() * 8}s` : `${15 + Math.random() * 20}s`,
      width: `${20 + Math.random() * 30}px`,
      opacity: 0.4 + Math.random() * 0.3,
    };
    return (
      <img
        key={i}
        src={LLUVIA_IMAGES[i % LLUVIA_IMAGES.length]}
        alt=""
        className="confetti-piece"
        style={style}
      />
    );
  }), []);
  return <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">{pieces}</div>;
}

/* ─── Armadura decorativa ─── */
function ArmaduraDecoration() {
  const pieces = useMemo(() => {
    return Array.from({ length: 25 }, (_, i) => {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const top = `${3 + row * 19 + Math.random() * 4}%`;
      const left = `${2 + col * 19 + Math.random() * 6}%`;
      return {
        top, left,
        size: `${30 + Math.random() * 30}px`,
        rotation: Math.random() * 360,
        delay: `${Math.random() * 3}s`,
      };
    }).map((p, i) => (
      <img
        key={i}
        src="/assets/armadura.png"
        alt=""
        className="absolute pointer-events-none"
        style={{
          top: p.top, left: p.left, width: p.size, height: 'auto',
          transform: `rotate(${p.rotation}deg)`,
          animation: `armadura-float ${4 + Math.random() * 2}s ease-in-out infinite ${p.delay}`,
          opacity: 0.5,
          '--r': `${p.rotation}deg`,
        }}
      />
    ));
  }, []);
  return <>{pieces}</>;
}

/* ─── Landing Page ─── */
function LandingPage({ onNavigate }) {
  const { user, isAuthenticated, signInWithGoogle } = useAuth();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const language = localStorage.getItem('appLanguage') || 'es';

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Cuando el usuario se autentica con Google, registrar datos y avanzar automáticamente
  useEffect(() => {
    if (isAuthenticated && user) {
      const googleName = user.user_metadata?.full_name || user.email?.split('@')[0] || '';
      const registros = JSON.parse(localStorage.getItem('registros') || '[]');
      const nuevo = {
        id: Date.now(),
        nombre: googleName,
        edad: 0,
        sexo: 'No especificado',
        fecha: new Date().toISOString(),
        email: user?.email || '',
        uid: user?.id || ''
      };
      localStorage.setItem('registros', JSON.stringify([...registros, nuevo]));
      
      /* 
       * NOTA HISTÓRICA DE ARQUITECTURA:
       * Originalmente aquí se enviaban los datos de registro a un servidor Node.js
       * intermediario (/api/register) que guardaba los registros en Google Sheets.
       * 
       * Ahora Google Sheets ha sido desactivado permanentemente del proyecto
       * y todos los datos (perfiles y visitas) se guardan y manejan directamente 
       * y de manera segura en Supabase.
       */
       
      // Abort if component unmounts before request finishes
      // No abort cleanup needed here
      onNavigate('siguiente');
    }
  }, [isAuthenticated, user, onNavigate]);

  const registros = JSON.parse(localStorage.getItem('registros') || '[]');
  const totalRegistros = registros.length;

  return (
    <div className="min-h-screen bg-[#F2DCD1] text-white relative overflow-hidden">
      
      {/* Top Right Header for Landing Page */}
      <div className="absolute top-0 right-0 p-4 md:p-6 z-20 flex items-center gap-4 text-[#8C2926] font-bold md:text-2xl">
      </div>

      <ArmaduraDecoration />

      {/* Preload images for instant transition */}
      <img src="/assets/instrucciones.png" alt="" className="hidden" />

      {/* Content */}
      <div className="relative z-10 flex items-start justify-center min-h-screen mt-12 md:mt-20">
        <div className="relative w-full max-w-6xl">
          <img
            src="/assets/figma_portada.png"
            alt="Pasaporte Turístico"
            className="w-full h-auto animate-[lion-sway_4s_ease-in-out_infinite] hidden md:block"
          />
          <img
            src="/assets/tarjeta_mobile.png"
            alt="Pasaporte Turístico"
            className="w-[85%] mx-auto mt-20 h-auto animate-[lion-sway_4s_ease-in-out_infinite] block md:hidden border border-white border-2 rounded-xl"
          />

          {/* Form */}
          <div className="absolute right-[16%] top-[25%] w-[280px] space-y-4" style={{ marginTop: isMobile ? '260px' : '0' }}>
            {!isAuthenticated ? (
              <div className="flex flex-col gap-3 text-center" style={{ marginTop: isMobile ? '40px' : '90px' }}>
                <p className="text-white font-bold leading-snug drop-shadow-md px-2" style={{ fontSize: isMobile ? '11px' : '14px' }}>
                  Conecta tu cuenta de Google para obtener tu Pasaporte Turístico:
                </p>
                <button
                  onClick={signInWithGoogle}
                  className="w-full flex items-center justify-center gap-3 bg-white text-stone-900 font-bold py-2.5 px-4 rounded-xl shadow-lg hover:bg-stone-50 transition cursor-pointer border border-stone-200"
                  style={{ fontSize: isMobile ? '11px' : '13px' }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Conectar con Google
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-center" style={{ marginTop: isMobile ? '40px' : '90px' }}>
                <p className="text-white font-bold text-sm animate-pulse">✅ Conectado, cargando...</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Registros counter */}
      <div className="fixed bottom-6 left-6 z-20 text-white/40 text-xs">
        {TRANSLATIONS[language].records}: {totalRegistros}
      </div>
    </div>
  );
}

/* ─── Siguiente Page ─── */
function SiguientePage() {
  const { allFeatures, setAllFeatures, setFilteredIds } = useAppContext();
  const { checkin } = useCheckins();
  const [selectedSite, setSelectedSite] = useState(0);
  const [visualSite, setVisualSite] = useState(0);
  const [showInfo, setShowInfo] = useState(-1);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showExplorer, setShowExplorer] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [badgeMessage, setBadgeMessage] = useState(null);
  const [stampTick, setStampTick] = useState(0);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const cardSectionRef = useRef(null);
  const [textOffsets, setTextOffsets] = useState(() => {
    try { return JSON.parse(localStorage.getItem('infoTextOffsets') || '{}'); } catch { return {}; }
  });

  // Detect if profile should be opened in full page (new tab)
  const urlParams = new URLSearchParams(window.location.search);
  const openProfilePage = urlParams.get('profile') === 'true';

  if (openProfilePage) {
    return <ProfilePage />;
  }

  const [modalScale, setModalScale] = useState(1);
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('appLanguage') || 'es';
  });

  const toggleLanguage = () => {
    const nextLang = language === 'es' ? 'en' : 'es';
    setLanguage(nextLang);
    localStorage.setItem('appLanguage', nextLang);
  };

  // Lanza el confeti de colores usando un cañón doble (izquierdo y derecho).
  // Nota técnica: Para evitar que se tape detrás del fondo oscuro del modal, en index.css
  // forcé a que el canvas del confeti se pinte por encima de todo (z-index: 99999).
  // Disparamos desde el 5% y 95% del ancho de la pantalla para que caiga parejo de ambos lados.
  const fireConfetti = () => {
    // Lanzador Izquierdo (Esquina inferior izquierda, dispara hacia arriba y derecha)
    confetti({
      particleCount: 100,
      angle: 60,
      spread: 70,
      origin: { x: 0.05, y: 0.85 },
      colors: ['#ea582e', '#facc15', '#22c55e', '#3b82f6', '#ec4899', '#a855f7']
    });

    // Lanzador Derecho (Esquina inferior derecha, dispara hacia arriba e izquierda)
    confetti({
      particleCount: 100,
      angle: 120,
      spread: 70,
      origin: { x: 0.95, y: 0.85 },
      colors: ['#ea582e', '#facc15', '#22c55e', '#3b82f6', '#ec4899', '#a855f7']
    });
  };

  useEffect(() => {
    const handleScale = () => {
      const W = window.innerWidth;
      const targetScale = Math.min(1, (W - 24) / 380);
      setModalScale(targetScale);
    };
    handleScale();
    window.addEventListener('resize', handleScale);
    return () => window.removeEventListener('resize', handleScale);
  }, []);
  const [textSizes, setTextSizes] = useState(() => {
    try { return JSON.parse(localStorage.getItem('infoTextSizes') || '{}'); } catch { return {}; }
  });
  const [textContents, setTextContents] = useState(() => {
    try { return JSON.parse(localStorage.getItem('infoTextContents') || '{}'); } catch { return {}; }
  });
  const [editingText, setEditingText] = useState(false);
  const [textLocked, setTextLocked] = useState(() => {
    try { return JSON.parse(localStorage.getItem('textLocked') || 'false'); } catch { return false; }
  });
  const dragRef = useRef(null);
  const [buttonOffsets, setButtonOffsets] = useState(() => {
    try { return JSON.parse(localStorage.getItem('buttonOffsets') || '{}'); } catch { return {}; }
  });
  const buttonDragRef = useRef(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', check);
    window.addEventListener('visibilitychange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('visibilitychange', check);
    };
  }, []);

  const registros = JSON.parse(localStorage.getItem('registros') || '[]');
  const currentUser = registros.length > 0 ? registros[registros.length - 1] : null;
  const userId = currentUser?.id || 'default';
  const allStampsData = JSON.parse(localStorage.getItem('stamps') || '{}');
  const stamps = allStampsData[userId] || [];
  const totalStamps = stamps.length;
  void stampTick;

  const getExplorerType = (count) => {
    const ranks = TRANSLATIONS[language].ranks;
    if (count >= 15) return {
      ...ranks.guardian,
      emoji: '🐆'
    };
    if (count >= 10) return {
      ...ranks.soberano,
      emoji: '🦎'
    };
    if (count >= 5) return {
      ...ranks.viajante,
      emoji: '🐢'
    };
    return { title: TRANSLATIONS[language].noRank, emoji: '❓', subtitle: '', desc: TRANSLATIONS[language].noRankDesc, animal: '' };
  };
  const explorer = getExplorerType(totalStamps);

  const headerPieces = useMemo(() =>
    Array.from({ length: 60 }, (_, i) => {
      const left = `${Math.random() * 100}%`;
      const size = `${18 + Math.random() * 22}px`;
      const delay = `${Math.random() * 8}s`;
      const dur = `${3 + Math.random() * 2}s`;
      return { left, size, delay, dur, key: i };
    }), []
  );

  /**
   * startTour
   * Configura y ejecuta la guía interactiva paso a paso de la aplicación (driver.js).
   * Resalta los componentes clave (mapa, zoom, carrusel, botón de detalles, perfil, selector de idioma y ayuda).
   */
  const startTour = () => {
    // Obtenemos los textos traducidos según el idioma actual (español o inglés)
    const t = TRANSLATIONS[language].tour;
    
    // Inicializamos driver.js para mostrar el recorrido
    const driverObj = driver({
      showProgress: true,
      nextBtnText: t.next,     // Texto para el botón de Siguiente
      prevBtnText: t.prev,     // Texto para el botón de Anterior
      doneBtnText: t.done,     // Texto para el botón de Finalizar
      closeBtnText: t.skip,    // Texto para el botón de Saltar
      
      // Mapeamos los textos a los elementos visuales de la aplicación
      steps: t.steps.map((step, idx) => {
        // IDs de los elementos HTML que queremos resaltar en orden (4 pasos)
        const elements = [
          null,              // Paso 1: Bienvenida
          '#map-section',    // Paso 2: Mapa interactivo de la Bahía
          '#cards-section',   // Paso 3: Ruta Histórica (Señala la sección de tarjetas)
          '#profile-button'  // Paso 4: Tu perfil
        ];
        
        // Posición del globo de texto con respecto al elemento resaltado
        const positions = ['center', 'bottom', 'left', 'bottom-right'];
        
        const st = {
          popover: { 
            title: step.title, 
            description: step.description, 
            position: positions[idx],
            popoverClass: idx === 0 ? 'first-tour-step-popover' : ''
          }
        };
        
        // Si el paso tiene un elemento asociado, lo asignamos para que se resalte
        if (elements[idx]) st.element = elements[idx];
        
        // Al llegar al paso de 'Tu perfil', nos aseguramos de desplazar la pantalla suavemente hacia arriba al botón de perfil
        if (idx === 3) {
          st.onHighlightStarted = () => {
            const btn = document.querySelector('#profile-button');
            if (btn) {
              btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          };
        }
        
        return st;
      }),
      
      // Ajuste importante: Cuando se cierra o termina la guía interactiva,
      // devolvemos la pantalla automáticamente a la parte superior. Esto soluciona
      // el problema en celulares donde la pantalla quedaba descuadrada o movida.
      onDestroyStarted: () => {
        driverObj.destroy();
        setTimeout(() => {
          window.scrollTo({ left: 0, top: 0, behavior: 'smooth' });
        }, 100);
      }
    });
    
    // Arranca la guía interactiva
    driverObj.drive();
  };

  // Maneja la selección de un punto en el mapa.
  // Evita hacer scroll automático hacia abajo en versión PC para que el mapa no se oculte al avanzar el recorrido.
  const handleMapSelect = (idx) => {
    setSelectedSite(idx);
    // La tarjeta cambiará visualmente cuando Roqueto avance, a través de onSiteSelect -> setVisualSite
  };

  const handleScrollSelect = (idx) => {
    setSelectedSite(idx);
    setVisualSite(idx);
  };

  const handleBtnPointerDown = (e) => {
    if (!isMobile) return;
    const touch = e.touches ? e.touches[0] : e;
    const startX = touch.clientX;
    const startY = touch.clientY;
    const cur = buttonOffsets[0] || { x: 0, y: 0 };
    let dragged = false;
    let lastDx = 0, lastDy = 0;

    const onMove = (ev) => {
      const t = ev.touches ? ev.touches[0] : ev;
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;
      if (!dragged && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) dragged = true;
      if (dragged) {
        lastDx = dx; lastDy = dy;
        setButtonOffsets({ ...buttonOffsets, 0: { x: cur.x + dx, y: cur.y + dy } });
      }
    };

    const onUp = () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      if (dragged) {
        const saved = JSON.parse(localStorage.getItem('buttonOffsets') || '{}');
        saved[0] = { x: cur.x + lastDx, y: cur.y + lastDy };
        localStorage.setItem('buttonOffsets', JSON.stringify(saved));
      }
    };

    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
  };

  const startTextDrag = (key, e) => {
    if (!editingText) return;
    e.preventDefault();
    e.stopPropagation();
    const touch = e.touches ? e.touches[0] : e;
    const startX = touch.clientX;
    const startY = touch.clientY;
    const cur = textOffsets[key] || { x: 0, y: 0 };
    let dx = 0, dy = 0;

    const onMove = (ev) => {
      const t = ev.touches ? ev.touches[0] : ev;
      dx = t.clientX - startX;
      dy = t.clientY - startY;
      setTextOffsets(prev => ({ ...prev, [key]: { x: cur.x + dx, y: cur.y + dy } }));
    };
    const onUp = () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      const saved = JSON.parse(localStorage.getItem('infoTextOffsets') || '{}');
      saved[key] = { x: cur.x + dx, y: cur.y + dy };
      localStorage.setItem('infoTextOffsets', JSON.stringify(saved));
    };
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
  };

  const startTextResize = (key, e) => {
    if (!editingText) return;
    e.preventDefault();
    e.stopPropagation();
    const touch = e.touches ? e.touches[0] : e;
    const startX = touch.clientX;
    const startW = textSizes[key] || 200;

    const onMove = (ev) => {
      const t = ev.touches ? ev.touches[0] : ev;
      const dw = t.clientX - startX;
      setTextSizes(prev => ({ ...prev, [key]: Math.max(80, startW + dw) }));
    };
    const onUp = () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      const saved = JSON.parse(localStorage.getItem('infoTextSizes') || '{}');
      saved[key] = textSizes[key] || startW;
      localStorage.setItem('infoTextSizes', JSON.stringify(saved));
    };
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
  };

  const getTextStyle = (key, baseStyle = {}) => {
    const v = textOffsets[key];
    const o = !v ? { x: 0, y: 0 } : (typeof v === 'number' ? { x: 0, y: v } : v);
    const s = textSizes[key];
    const prefix = parseInt(key.split('-')[0], 10);
    const baseTransform = baseStyle.transform ? baseStyle.transform + ' ' : '';
    return {
      ...baseStyle,
      color: baseStyle.color || ([3, 7, 11].includes(prefix) ? '#EF7E80' : '#FFFFFF'),
      transform: `${baseTransform}translateX(${o.x}px) translateY(${o.y}px)`,
      width: s ? `${s}px` : undefined,
      ...(editingText ? { cursor: 'move', userSelect: 'none', outline: '1px dashed rgba(255,255,255,0.3)', borderRadius: '4px' } : {}),
    };
  };


  useEffect(() => {
    const handleStampUpdate = () => {
      setStampTick(t => t + 1);
    };
    window.addEventListener('stamp-updated', handleStampUpdate);
    return () => {
      window.removeEventListener('stamp-updated', handleStampUpdate);
    };
  }, []);

  useEffect(() => {
    if (allFeatures.length > 0) {
      console.log('--- VALIDACIÓN DE COORDENADAS DE SITIOS ---');
      for (let i = 0; i < 15; i++) {
        const coords = getSiteCoordinates(i, allFeatures);
        const name = SITIOS_INFO[i]?.name || 'Desconocido';
        console.log(`Sitio ${i} (${name}):`, coords ? `${coords[1]}, ${coords[0]}` : 'SIN COORDENADAS');
      }
      console.log('-------------------------------------------');
    }
  }, [allFeatures]);

  // GPS proximity - auto-collect stamps when near a site
  useEffect(() => {
    if (!allFeatures.length) return;
    if (!('geolocation' in navigator)) return;

    const siteCoords = { 0: [-99.9069556, 16.8485172] };
    allFeatures.forEach(f => {
      if (f.geometry?.type === 'Point') {
        siteCoords[f.id] = f.geometry.coordinates;
      }
    });
    // Override GeoJSON coords with user-provided exact locations
    siteCoords[6] = [-99.9067032, 16.8496932];
    siteCoords[8] = [-99.9085694, 16.8480066];
    siteCoords[9] = [-99.9087473, 16.8500024];
    siteCoords[10] = [-99.9098978, 16.8492815];
    siteCoords[11] = [-99.909693, 16.8476448];
    siteCoords[12] = [-99.9146758, 16.8465668];
    siteCoords[13] = [-99.9147151, 16.8465382];
    siteCoords[14] = [-99.9152561, 16.8464395];

    const RADIUS_M = 100;
    const deg2rad = (deg) => deg * (Math.PI / 180);
    const haversine = (c1, c2) => {
      const [lng1, lat1] = c1;
      const [lng2, lat2] = c2;
      const R = 6371000;
      const dLat = deg2rad(lat2 - lat1);
      const dLng = deg2rad(lng2 - lng1);
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLng / 2) ** 2;
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    };

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const userLng = pos.coords.longitude;
        const userLat = pos.coords.latitude;
        let changed = false;
        const allStamps = JSON.parse(localStorage.getItem('stamps') || '{}');
        const currentStamps = allStamps[userId] || [];

        Object.entries(siteCoords).forEach(([geoIdStr, coords]) => {
          const geoId = Number(geoIdStr);
          if (currentStamps.includes(geoId)) return;
          const dist = haversine([userLng, userLat], coords);
          if (dist <= RADIUS_M) {
            currentStamps.push(geoId);
            changed = true;
          }
        });

        if (changed) {
          allStamps[userId] = currentStamps;
          localStorage.setItem('stamps', JSON.stringify(allStamps));
          setStampTick(t => t + 1);
        }
      },
      (err) => console.warn('GPS error:', err.message),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [allFeatures]);

  return (
    <div className="min-h-screen bg-[#F2DCD1] text-[#333333] relative overflow-y-auto overflow-x-hidden w-full max-w-[100vw] md:overflow-hidden pt-12">

      {/* GovNavbar — Estilos de la barra oficial (Solo visible en móviles) */}
      <div className="md:hidden">
        <NavBar activePage="mapa" language={language} onLanguageChange={setLanguage} />
      </div>

      {showProfile && (
        <ProfileModal isOpen={true} onClose={() => setShowProfile(false)} language={language} />
      )}


      {/* Header image with horseshoe rain */}
      <div className="relative md:overflow-hidden mt-16 md:-mt-8">
        <img
          src="/assets/F_LGG.webp"
          alt=""
          className="absolute left-0 top-0 z-10 h-auto object-contain"
          style={{ width: '170px', left: '24px', top: '0px' }}
        />
        <img
          src="/assets/NU_ECB.webp"
          alt=""
          className="w-full object-contain block md:hidden"
        />
        <img
          src="/assets/NU_ECB.webp"
          alt=""
          className="w-full object-contain hidden md:block"
        />
        {/* Top-Right Action Buttons */}
        <div className="absolute -top-4 md:-top-1 right-2 md:right-4 z-30 flex items-center gap-1 md:gap-2">
          {/* Profile */}
          <div id="profile-button" onClick={() => setShowProfile(true)} className="flex items-center gap-1 md:gap-2 bg-white/10 backdrop-blur-sm rounded-full px-3 md:px-4 py-1.5 md:py-1.5 cursor-pointer hover:bg-white/20 transition">
            <img src="/assets/face_unlock_24px.svg" alt="Perfil" className="w-5 h-5 md:w-6 md:h-6" />
            <span className="text-[#A72F26] text-xs md:text-sm font-semibold whitespace-nowrap">
              {isMobile ? (currentUser?.nombre || TRANSLATIONS[language].profile) : `${TRANSLATIONS[language].profile} ${currentUser ? `- ${currentUser.nombre}` : ''}`}
            </span>
          </div>
          
          {/* Selector de idioma con icono de mundo (Globo terráqueo) */}
          <div className="relative">
            <div 
              id="language-button" // ID para que la guía interactiva pueda resaltar este botón
              onClick={() => setShowLangMenu(!showLangMenu)} 
              className="flex items-center justify-center w-8 h-8 md:w-10 md:h-10 bg-white/10 backdrop-blur-sm rounded-full cursor-pointer hover:bg-white/20 transition text-[#A72F26]" 
              title={TRANSLATIONS[language].changeLang}
            >
              <img src="/assets/language.svg" alt="Idioma" className="w-5 h-5 md:w-6 md:h-6" />
            </div>
            {showLangMenu && (
              <div className="absolute top-10 md:top-12 right-0 bg-white rounded-lg shadow-lg flex flex-col overflow-hidden text-sm font-semibold border border-gray-100 min-w-[120px]">
                <div onClick={() => { setLanguage('es'); localStorage.setItem('appLanguage', 'es'); setShowLangMenu(false); }} className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-[#A72F26] flex items-center justify-between">
                  <span>Español</span>
                  {language === 'es' && <span className="text-xs">✓</span>}
                </div>
                <div onClick={() => { setLanguage('en'); localStorage.setItem('appLanguage', 'en'); setShowLangMenu(false); }} className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-[#A72F26] flex items-center justify-between">
                  <span>English</span>
                  {language === 'en' && <span className="text-xs">✓</span>}
                </div>
              </div>
            )}
          </div>

          {/* Botón de Ayuda (icono de signo de interrogación '?') */}
          <div 
            id="help-button" // ID para que la guía interactiva pueda resaltar este botón
            onClick={startTour} 
            className="flex items-center justify-center w-8 h-8 md:w-10 md:h-10 bg-white/10 backdrop-blur-sm rounded-full cursor-pointer hover:bg-white/20 transition text-lg md:text-xl font-bold text-[#A72F26]" 
            title={TRANSLATIONS[language].tour}
          >
            ?
          </div>
        </div>
        {headerPieces.map((k) => (
          <img
            key={k.key}
            src="/assets/armadura.png"
            alt=""
            className="confetti-piece"
            style={{
              width: k.size,
              left: k.left,
              filter: 'brightness(0.7) sepia(1) hue-rotate(-10deg) saturate(2)',
              animation: `header-rain ${k.dur}s linear infinite ${k.delay}`,
            }}
          />
        ))}
      </div>

      <div className="h-2 md:h-8" />

      {/* Map + Cards */}
      <div className="flex flex-col md:flex-row items-start gap-4 md:gap-6 px-4 md:px-8 py-4 md:pt-8">
        {/* Left: Map */}
        <div id="map-section" className="w-full md:flex-1 h-[260px] md:h-[550px] rounded-xl overflow-hidden" style={{ border: '4px solid #EE7E80' }}>
          <ScrollStory allFeatures={allFeatures} onSiteSelect={setVisualSite} onSiteClick={handleMapSelect} selectedSite={selectedSite} />
        </div>

        {/* Ruta Histórica title & description — abajo del mapa en mobile, arriba de cards en desktop */}
        <div className="flex flex-col items-center justify-center w-full md:hidden" style={{ marginTop: '-12px' }}>
          <h1 
            style={{
              fontFamily: "'Antonio', sans-serif",
              fontWeight: 'bold',
              fontSize: '32px',
              color: '#A72F26',
              textAlign: 'center',
              letterSpacing: '1px',
              textTransform: 'uppercase',
              lineHeight: '1',
              marginBottom: '10px'
            }}
            className="w-full relative z-10"
          >
            {TRANSLATIONS[language].rutaHistoricaTitle}
          </h1>
          <p 
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 'normal',
              fontSize: '13px',
              color: '#A72F26',
              textAlign: 'center',
              lineHeight: '1.4',
              maxWidth: '350px',
              margin: '0 auto'
            }}
            className="w-full relative z-10"
          >
            {TRANSLATIONS[language].rutaHistoricaDescription}
          </p>
        </div>

        {/* Right: Site name + Cards */}
        <div className="w-full md:w-[440px] flex flex-col items-center gap-3 md:gap-4 md:ml-auto md:mt-24" style={{ flexShrink: 0, marginTop: isMobile ? '-50px' : undefined }}>
          <div ref={cardSectionRef} />

          {/* Ruta Histórica title & description — solo visible en desktop */}
          <div className="flex flex-col items-center justify-center w-full hidden md:flex" style={{ marginTop: '-170px', marginBottom: '4px' }}>
            <h1 
              style={{
                fontFamily: "'Antonio', sans-serif",
                fontWeight: 'bold',
                fontSize: '52px',
                color: '#A72F26',
                textAlign: 'center',
                letterSpacing: '1px',
                textTransform: 'uppercase',
                lineHeight: '1',
                whiteSpace: 'nowrap',
                marginBottom: '14px'
              }}
              className="w-full relative z-10"
            >
              {TRANSLATIONS[language].rutaHistoricaTitle}
            </h1>
            <p 
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 'normal',
                fontSize: '16px',
                color: '#A72F26',
                textAlign: 'center',
                lineHeight: '1.45',
                width: '100%',
                maxWidth: '560px',
                margin: '0 auto'
              }}
              className="w-full relative z-10"
            >
              {TRANSLATIONS[language].rutaHistoricaDescription}
            </p>
          </div>

          {/* Desktop: vertical carousel, Mobile: horizontal carousel */}
          <div id="cards-section" className="relative flex items-center justify-center" style={{ width: '100%', height: isMobile ? '280px' : '600px', isolation: 'isolate', zIndex: 20, marginTop: isMobile ? '6px' : '-12px' }}>
            {selectedSite > 0 && (
              <button
                onClick={() => handleMapSelect(Math.max(0, selectedSite - 1))}
                className={`absolute z-50 pointer-events-auto text-[#EA582E] text-4xl cursor-pointer transition ${isMobile ? 'left-0 top-1/2 -translate-y-1/2' : 'left-1/2 -translate-x-1/2'}`}
                style={{ top: isMobile ? undefined : -8 }}
              >{isMobile ? '❮' : <img src="/assets/flecha_up.png" alt="↑" className="h-8 w-auto" />}</button>
            )}
            {SVG_PUNTOS.map((site, idx) => {
              const offset = idx - visualSite;
              const isVisible = offset === 0;
              const cardW = isMobile ? (idx === visualSite ? '320px' : '200px') : (idx === visualSite ? '400px' : '240px');
              const cardH = isMobile ? (idx === visualSite ? '220px' : '140px') : cardW;
              return (
                <div
                  key={site.id}
                  onClick={() => handleMapSelect(idx)}
                  style={{
                    position: 'absolute',
                    width: cardW,
                    height: cardH,
                    transform: isMobile
                      ? `translateX(${offset * 220}px) scale(${idx === visualSite ? 1 : 0.5})`
                      : `translateY(${offset * 240 + (idx === visualSite ? -60 : 0)}px) scale(${idx === visualSite ? 1 : 0.5})`,
                    opacity: isVisible ? (idx === visualSite ? 1 : 0.6) : 0,
                    zIndex: idx === visualSite ? 10 : 5 - Math.abs(offset),
                    transition: 'all 0.4s cubic-bezier(.4,0,.2,1)',
                    cursor: 'pointer',
                  }}
                  className="rounded-xl overflow-hidden flex-shrink-0"
                >
                  {/* Imagen de la card:
                      Se intercambian las cards de los puntos 1 y 2 para que:
                      - En el punto 1 del recorrido se muestre la card de Marinabus (card_1)
                      - En el punto 2 del recorrido se muestre la card del Malecón (card_0)
                      Los demás puntos (3 al 15) no se modifican */}
                  <img
                    src={
                      idx === 3
                        ? '/assets/NC_FONASD.svg'
                        : idx === 11
                          ? '/assets/NC_FONAHTMI.svg'
                          : (isMobile
                            ? `/assets/card_mobile_${idx === 0 ? 1 : (idx === 1 ? 0 : idx)}.png`
                            : (idx < 15 ? `/assets/card_${idx === 0 ? 1 : (idx === 1 ? 0 : idx)}.svg` : `/assets/card_image${idx + 1}.png`))
                    }
                    alt={site.name}
                    className="w-full h-full rounded-xl"
                    style={{ objectFit: 'fill' }}
                  />
                  <button
                    id={idx === visualSite ? "conoce-mas-btn" : undefined}
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowInfo(idx);
                    }}
                    /* Botón "Conoce más": 
                        - Ahora es transparente con texto grande y fuente Montserrat tanto en móvil como en PC. */
                    className="absolute font-bold rounded-full cursor-pointer transition whitespace-nowrap bg-transparent text-white hover:text-gray-200"
                    style={{
                      fontFamily: "'Montserrat', sans-serif",
                      color: 'white',
                      padding: isMobile ? '10px 20px' : '14px 40px',
                      fontSize: isMobile ? '11.5px' : '1.2rem',
                      // En PC el botón está posicionado un poquito más arriba (42.5%) y exactamente centrado (left 50%)
                      // Para Hotel El Mirador (idx 13) en PC se posiciona un poquitito más arriba y a la izquierda.
                      bottom: isMobile ? '16.0%' : (idx === 13 ? '46%' : '42.5%'),
                      left: isMobile 
                        ? 'calc(50% - 82px)' 
                        : (idx === 13 ? '44.5%' : '50%'),
                      transform: 'translateX(-50%)',
                    }}
                  >
                    {TRANSLATIONS[language].learnMore}
                  </button>
                </div>
              );
            })}
            {selectedSite < SVG_PUNTOS.length - 1 && (
              <button
                onClick={() => setSelectedSite(Math.min(SVG_PUNTOS.length - 1, selectedSite + 1))}
                className={`absolute z-50 pointer-events-auto text-[#EA582E] text-4xl cursor-pointer transition ${isMobile ? 'right-2 top-1/2 -translate-y-1/2' : 'left-1/2 -translate-x-1/2'}`}
                style={{ bottom: isMobile ? undefined : 120 }}
              >{isMobile ? '❯' : <img src="/assets/flecha_up.png" alt="↓" className="h-8 w-auto" style={{ transform: 'rotate(180deg)' }} />}</button>
            )}
          </div>
        </div>
      </div>
      {/* Descarga PDF Image */}
      <div className="w-full relative z-10 mt-2 md:-mt-48">
        <div className="relative w-full">
          <img src="/assets/NPIE_FONA.webp" alt="Descargar PDF" className="w-full h-auto hidden md:block" />
          <img src="/assets/NPIE_FONA.webp" alt="Descargar PDF" className="w-full h-auto block md:hidden" />
          
          {/* Overlay de Descarga PDF para Desktop (Título + Subtítulo + Botón #A72F26) */}
          <div 
            className="absolute hidden md:flex flex-col items-start justify-center text-left"
            style={{
              top: '38%',
              left: '4%',
              width: '45%',
              zIndex: 20
            }}
          >
            <h2 
              style={{
                fontFamily: "'Antonio', sans-serif",
                fontWeight: 'bold',
                fontSize: '62px',
                color: '#FFFFFF',
                lineHeight: '1.05',
                margin: '0 0 10px 0',
                textTransform: 'none'
              }}
            >
              {TRANSLATIONS[language].downloadPdfTitle}
            </h2>
            <p 
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 500,
                fontSize: '26px',
                color: '#FFFFFF',
                margin: '0 0 20px 0',
                lineHeight: '1.25'
              }}
            >
              {TRANSLATIONS[language].downloadPdfSubtitle}
            </p>
            <button 
              className="cursor-pointer flex items-center justify-center text-white font-bold transition-all duration-300 hover:scale-105 active:scale-95"
              style={{
                backgroundColor: '#A72F26',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '9999px',
                padding: '12px 32px',
                fontSize: '1.1rem',
                fontFamily: "'Montserrat', sans-serif",
                boxShadow: '0 4px 14px rgba(167, 47, 38, 0.45)',
                outline: 'none',
              }}
              onClick={() => { const a = document.createElement('a'); a.href = '/assets/mapa_bahia_historica.pdf'; a.download = 'Mapa_Bahia_Historica_Acapulco.pdf'; a.click(); }}
            >
              {TRANSLATIONS[language].downloadPdfBtn}
            </button>
          </div>

          {/* Overlay de Descarga PDF para Móvil (Título + Subtítulo + Botón #A72F26) */}
          <div 
            className="absolute flex md:hidden flex-col items-start justify-center text-left"
            style={{
              top: '24%',
              left: '4%',
              width: '88%',
              zIndex: 20
            }}
          >
            <h2 
              style={{
                fontFamily: "'Antonio', sans-serif",
                fontWeight: 'bold',
                fontSize: '28px',
                color: '#FFFFFF',
                lineHeight: '1.1',
                margin: '0 0 4px 0'
              }}
            >
              {TRANSLATIONS[language].downloadPdfTitle}
            </h2>
            <p 
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 500,
                fontSize: '14px',
                color: '#FFFFFF',
                margin: '0 0 12px 0',
                lineHeight: '1.3'
              }}
            >
              {TRANSLATIONS[language].downloadPdfSubtitle}
            </p>
            <button 
              className="cursor-pointer flex items-center justify-center text-white font-bold text-center active:scale-95 transition-transform" 
              style={{ 
                backgroundColor: '#A72F26',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '9999px',
                padding: '8px 20px',
                fontSize: '13px',
                fontFamily: "'Montserrat', sans-serif",
                boxShadow: '0 4px 12px rgba(167, 47, 38, 0.4)',
                outline: 'none',
              }}
              title={TRANSLATIONS[language].downloadPdfBtn}
              onClick={() => { const a = document.createElement('a'); a.href = '/assets/mapa_bahia_historica.pdf'; a.download = 'Mapa_Bahia_Historica_Acapulco.pdf'; a.click(); }}
            >
              {TRANSLATIONS[language].downloadPdfBtn}
            </button>
          </div>
        </div>
      </div>

      {/* GovFooter — Pie de página institucional estilo gob.mx */}
      <div className="w-full relative z-10">
        <GovFooter />
      </div>

      {/* Badge Message Custom Popup */}
      {badgeMessage && (
        <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm text-center animate-in fade-in zoom-in duration-200">
            <div className="text-[#A72F26] mb-4">
              {badgeMessage === TRANSLATIONS[language].geo.validating ? (
                <svg className="w-12 h-12 mx-auto animate-spin text-[#e14e29]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
            </div>
            <p className="text-lg font-bold text-gray-800 mb-6">{badgeMessage}</p>
            {badgeMessage === TRANSLATIONS[language].geo.validating && (
              <p className="text-sm text-gray-500 bg-gray-50 border border-gray-100 rounded-lg p-3 mb-6 leading-relaxed">
                {TRANSLATIONS[language].geo.howItWorks}
              </p>
            )}
            {badgeMessage !== TRANSLATIONS[language].geo.validating && (
              <button
                onClick={() => {
                  setBadgeMessage(null);
                  setShowInfo(-1);
                  setShowProfile(true);
                }}
                className="bg-[#e14e29] hover:brightness-110 text-white px-8 py-2 rounded-xl font-bold transition w-full cursor-pointer"
              >
                OK
              </button>
            )}
          </div>
        </div>
      )}

      {/* Info modal */}
      {showInfo >= 0 && (() => {
        const infoIdx = showInfo === 0 ? 1 : (showInfo === 1 ? 0 : showInfo);
        const info = language === 'en' ? SITIOS_INFO_EN[infoIdx] : SITIOS_INFO[infoIdx];
        const dir = textContents[`${showInfo}-direccion`] || info?.direccion;
        const hor = textContents[`${showInfo}-horario`] || info?.horario;
        const acc = textContents[`${showInfo}-acceso`] || info?.acceso;
        const desc = textContents[`${showInfo}-descripcion`] || info?.descripcion;

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.85)' }}
            onClick={() => setShowInfo(-1)}
          >
            <div
              className="relative rounded-xl origin-center flex-shrink-0"
              style={{
                width: '380px',
                height: '535px',
                transform: `scale(${modalScale})`,
              }}
              onClick={e => e.stopPropagation()}
            >
              {/* Imagen del modal informativo:
                  Mismo intercambio que las cards: punto 1 muestra info de Marinabus (info_1)
                  y punto 2 muestra info del Malecón (info_0) */}
              <img
                src={`/assets/info_${showInfo === 0 ? 1 : (showInfo === 1 ? 0 : showInfo)}.svg`}
                alt={SVG_PUNTOS[showInfo]?.name}
                className="w-full h-full object-cover rounded-xl"
              />
              
              {(() => {
                // Layouts exactos calculados a partir de las coordenadas de los iconos en los SVGs originales
                const getSiteLayout = (index) => {
                  if (index === 4) {
                    // Museo de las Ocho Regiones (Horario ajustado un poquito más abajo)
                    return { top: '27%', h1: '38px', h2: '61px' };
                  }
                  if (index === 5) {
                    // Museo de la Máscara (Horario ajustado un poquitito más abajo)
                    return { top: '26%', h1: '36px', h2: '70px' };
                  }
                  if (index === 6) {
                    // Museo Histórico Naval de Acapulco (Acceso/Costo ajustado un poquitito más arriba)
                    return { top: '26%', h1: '36px', h2: '72px' };
                  }
                  if (index === 7) {
                    // Edificio Oviedo (Todo ajustado más arriba, color de tipografía #A72F26)
                    return { top: '22%', h1: '105px', h2: '47px', color: '#A72F26' };
                  }
                  if (index === 11) {
                    // Hotel Misión (Todo ajustado en 24%, descripción aún más arriba, color de tipografía #A72F26)
                    return { top: '24%', h1: '112px', h2: '47px', color: '#A72F26', descMargin: '-mt-2' };
                  }
                  if (index === 8) {
                    // Plaza Juan Álvarez / Zócalo (Acceso ajustado más más abajo)
                    return { top: '26%', h1: '44px', h2: '64px', color: '#FFF4E5' };
                  }
                  if (index === 9) {
                    // Catedral (Dirección ajustada más arriba, Acceso/Horario se mantienen)
                    return { top: '28%', h1: '26px', h2: '99px', descMargin: 'mt-8' };
                  }
                  if (index === 10) {
                    // Murales de Sofía Bassi (Dirección en 25.5%, Acceso/Horario se mantienen)
                    return { top: '25.5%', h1: '40px', h2: '111px', descMargin: 'mt-6' };
                  }
                  if (index === 13) {
                    // Hotel El Mirador (Dirección un poco más arriba, Acceso se mantiene en su posición)
                    return { top: '18%', h1: '118px', h2: '47px' };
                  }
                  if (index === 12) {
                    // Monumento al Galeón de Manila (Dirección en 22%, Acceso ajustado un poco más arriba)
                    return { top: '22%', h1: '115px', h2: '47px' };
                  }
                  if (index === 14) {
                    // La Quebrada (Iconos en Y: 239, 310, 398, ajustado sustancialmente más arriba)
                    return { top: '24%', h1: '49px', h2: '61px' };
                  }
                  if (index === 3) {
                    // Fuerte de San Diego (Dirección ajustada un poco más abajo, color de tipografía #A72F26)
                    return { top: '27%', h1: '36px', h2: '128px', color: '#A72F26' };
                  }
                  if (index === 2) {
                    // Jardín del Puerto (Dirección/Horario ajustados, Descripción un poquitito más arriba)
                    return { top: '26%', h1: '36px', h2: '73px', descMargin: 'mt-2' };
                  }
                  if (index === 0) {
                    // Marinabus
                    return { top: '24.5%', h1: '50px', h2: '87px', descMargin: 'mt-2' };
                  }
                  if (index === 1) {
                    // El Malecón
                    return { top: '26%', h1: '34px', h2: '69px', descMargin: 'mt-2' };
                  }
                  return { top: '30.7%', h1: '46px', h2: '47px' };
                };

                const layout = getSiteLayout(showInfo);
                const isHorFirst = [8].includes(showInfo);

                return (
                  <div
                    className="absolute left-6 right-4 bottom-4 rounded-xl flex flex-col pointer-events-auto"
                    style={getTextStyle(`block-${showInfo}`, {
                      top: layout.top,
                      // NOTA: Para la tarjeta "Museo de las Ocho Regiones" (showInfo === 4) 
                      // se ha dejado que aplique el color por defecto (blanco puro #FFFFFF) 
                      // removiéndolo de la condición que fuerza el color rosado (#E2797A).
                      color: layout.color || (showInfo === 8 ? '#E2797A' : '#FFFFFF')
                    })}
                  >
                    {isHorFirst ? (
                      <div className="p-4 flex flex-col shrink-0">
                        {dir && (
                          <div style={{ height: layout.h1, display: 'flex', alignItems: 'center' }}>
                            <p className="text-xs ml-10 outline-none leading-snug">{dir}</p>
                          </div>
                        )}
                        {hor && (
                          <div style={{ height: layout.h2, display: 'flex', alignItems: 'center' }}>
                            <p className="text-xs ml-10 outline-none leading-snug">{hor}</p>
                          </div>
                        )}
                        {acc && (
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <p className="text-xs ml-10 outline-none leading-snug">{acc}</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col p-4 shrink-0">
                        {dir && (
                          <div style={{ height: layout.h1, display: 'flex', alignItems: 'center' }}>
                            <p className="text-xs ml-10 outline-none leading-snug">{dir}</p>
                          </div>
                        )}
                        {acc && (
                          <div style={{ height: layout.h2, display: 'flex', alignItems: 'center' }}>
                            <p className="text-xs ml-10 outline-none leading-snug">{acc}</p>
                          </div>
                        )}
                        {hor && (
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <p className="text-xs ml-10 outline-none leading-snug">{hor}</p>
                          </div>
                        )}
                      </div>
                    )}
                    
                    <div className="overflow-y-auto fuerte-scroll mt-2 px-4 flex-1">
                      {desc && (
                        <p className={`text-xs ${layout.descMargin || 'mt-2'} leading-relaxed outline-none mb-4`}>{desc}</p>
                      )}
                    </div>
                    
                    <div className="flex justify-center mt-2 mb-2 shrink-0 pointer-events-auto">
                      <button
                        className="flex items-center justify-center gap-2 rounded-2xl bg-[#e14e29] text-white px-6 py-3 text-xs font-bold transition transform hover:scale-105 shadow-md"
                        onClick={() => {
                          const searchParams = new URLSearchParams(window.location.search);
                          // SEGURIDAD: bypass GPS sólo habilitado en entorno de desarrollo.
                          const bypassGPS = import.meta.env.DEV && searchParams.get('bypass-gps') === 'true';

                          if (bypassGPS) {
                            console.log('GPS bypass enabled via query parameter.');
                            // 1. Registrar en Local Storage (sellos de la ruta)
                            const allStamps = JSON.parse(localStorage.getItem('stamps') || '{}');
                            const currentStamps = allStamps[userId] || [];
                            if (!currentStamps.includes(showInfo)) {
                              currentStamps.push(showInfo);
                              allStamps[userId] = currentStamps;
                              localStorage.setItem('stamps', JSON.stringify(allStamps));
                              setStampTick(t => t + 1);
                            }

                            // 2. Registrar en Supabase (check-ins de perfil)
                            checkin(showInfo, SVG_PUNTOS[showInfo]?.name || 'Sitio Histórico', null, false)
                              .then(() => {
                                console.log('Check-in registrado en Supabase (Bypass).');
                              })
                              .catch(err => {
                                console.error('Error al registrar check-in en Supabase (Bypass):', err);
                              });

                            fireConfetti();
                            setBadgeMessage(TRANSLATIONS[language].geo.success);
                            setShowInfo(-1);
                            setShowProfile(true);
                            return;
                          }

                          const coords = getSiteCoordinates(showInfo, allFeatures);
                          if (!coords) {
                            setBadgeMessage(TRANSLATIONS[language].geo.noCoords);
                            return;
                          }
                          if (!navigator.geolocation) {
                            setBadgeMessage(TRANSLATIONS[language].geo.noGeo);
                            return;
                          }
                          setBadgeMessage(TRANSLATIONS[language].geo.validating);
                          
                          const onSuccess = (pos) => {
                             const userLng = pos.coords.longitude;
                             const userLat = pos.coords.latitude;
                             const deg2rad = (deg) => deg * (Math.PI / 180);
                             const [lng1, lat1] = [userLng, userLat];
                             const [lng2, lat2] = coords;
                             const R = 6371000;
                             const dLat = deg2rad(lat2 - lat1);
                             const dLng = deg2rad(lng2 - lng1);
                             const a = Math.sin(dLat / 2) ** 2 + Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLng / 2) ** 2;
                             const distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

                             console.log('GPS SUCCESS:', {
                               user: [userLng, userLat],
                               target: coords,
                               distance_meters: distance
                             });

                             if (distance <= 100) {
                               // 1. Registrar en Local Storage (sellos de la ruta)
                               const allStamps = JSON.parse(localStorage.getItem('stamps') || '{}');
                               const currentStamps = allStamps[userId] || [];
                               if (!currentStamps.includes(showInfo)) {
                                 currentStamps.push(showInfo);
                                 allStamps[userId] = currentStamps;
                                 localStorage.setItem('stamps', JSON.stringify(allStamps));
                                 setStampTick(t => t + 1);
                               }

                               // 2. Registrar en Supabase (check-ins de perfil)
                               checkin(showInfo, SVG_PUNTOS[showInfo]?.name || 'Sitio Histórico', null, false)
                                 .then(() => {
                                   console.log('Check-in registrado en Supabase.');
                                 })
                                 .catch(err => {
                                   console.error('Error al registrar check-in en Supabase:', err);
                                 });

                               fireConfetti();
                               setBadgeMessage(TRANSLATIONS[language].geo.success);
                             } else {
                               setBadgeMessage(TRANSLATIONS[language].geo.notInRange);
                             }
                             setShowInfo(-1);
                             setShowProfile(true);
                           };

                            const onError = (err) => {
                              console.error('GPS ERROR CALLBACK TRIGGERED:', err.code, err.message);
                              let msg = TRANSLATIONS[language].geo.notInRange;
                              if (err.code === 1) {
                                msg = language === 'en'
                                  ? 'Location permission denied. Please allow it in your browser settings.'
                                  : 'Permiso de ubicación denegado. Por favor, actívalo en los permisos de tu navegador.';
                              } else if (err.code === 3) {
                                msg = language === 'en'
                                  ? 'GPS request timed out. Please try again.'
                                  : 'Tiempo de espera de GPS agotado. Por favor, inténtalo de nuevo.';
                              }
                              setBadgeMessage(msg);
                              setShowInfo(-1);
                              setShowProfile(true);
                            };

                           navigator.geolocation.getCurrentPosition(
                             onSuccess,
                             (err) => {
                               console.warn('First GPS attempt failed, retrying with low accuracy... Error:', err.message);
                               navigator.geolocation.getCurrentPosition(onSuccess, onError, {
                                 enableHighAccuracy: false,
                                 timeout: 10000,
                                 maximumAge: 10000
                               });
                             },
                             { enableHighAccuracy: true, timeout: 4000 }
                           );
                        }}
                      >
                        {TRANSLATIONS[language].profileModal.getBadge}
                      </button>
                    </div>
                  </div>
                );
              })()}

              <button
                onClick={() => setShowInfo(-1)}
                style={{
                  position: 'absolute', top: '12px', right: '12px',
                  background: 'rgba(0,0,0,0.5)', color: 'white', border: 'none',
                  width: '32px', height: '32px', borderRadius: '50%',
                  fontSize: '18px', cursor: 'pointer', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                }}
              >
                ✕
              </button>
            </div>
          </div>
        );
      })()}
      <canvas id="confetti-canvas" className="fixed inset-0 pointer-events-none z-[9999]" />
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState('siguiente');

  const handleNavigate = (p) => {
    if (p === 'siguiente') {
      localStorage.setItem('appPage', 'siguiente');
    } else {
      localStorage.removeItem('appPage');
    }
    setPage(p);
  };

  return (
    <>
      {page === 'landing' ? (
        <LandingPage onNavigate={handleNavigate} />
      ) : (
        <SiguientePage />
      )}
    </>
  );
}
