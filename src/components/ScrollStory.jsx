/**
 * ScrollStory — Componente principal del mapa interactivo SVG.
 *
 * Control de zoom automático por scroll:
 * - Al cargar la página: zoom máximo (zoomMax = 5 clicks de acercamiento).
 * - En el primer scroll: cambia a zoom normal (normalZoom).
 * - Al llegar al punto 15 (final del recorrido, progress >= 0.99): zoom mínimo
 *   (zoomMin = 3 clicks de alejamiento).
 * - Los botones +/- siempre pueden ajustar el zoom manualmente, pero el
 *   scroll sobrescribe el valor automático.
 *
 * Límites de zoom (botones +/-):
 *   Desktop: step 0.2, min 0.6, max 2.2, normal 1.2
 *   Mobile:  step 0.5, min 2.5, max 6.5, normal 4.0
 *
 * @param {Array}  allFeatures - Features GeoJSON para los sitios.
 * @param {Function} onSiteSelect - Callback al seleccionar un sitio.
 * @param {Function} onSiteClick - Callback al hacer clic en un sitio.
 * @param {number} selectedSite - Índice del sitio seleccionado.
 */
import { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';
import { SVG_PUNTOS } from '../utils/routeData';


const SVG_W = 2971.72;
const SVG_H = 1648.12;
const MASK_R = 25; // radius to hide route elements inside each numbered circle

function ScrollStory({ allFeatures, onSiteSelect, onSiteClick, selectedSite }) {
  const containerRef = useRef(null);
  const svgWrapRef = useRef(null);
  const pathRef = useRef(null);
  const markerRef = useRef(null);
  const sectionsRef = useRef([]);
  const fixedCardsRef = useRef(null);
  const scrollHintRef = useRef(null);
  const prevSectionRef = useRef(-1);
  const lockedSiteRef = useRef(-1);
  const prevSiteRef = useRef(0);
  const [goingForward, setGoingForward] = useState(true);
  const goingForwardRef = useRef(true);
  const lastScrollTopRef = useRef(0);
  const [ready, setReady] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(-1);
  const [pulseSite, setPulseSite] = useState(-1);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const initPt = { x: 825, y: 520 };
  const [focusPoint, setFocusPoint] = useState(initPt);
  const focusPointRef = useRef(initPt);
  const [renderedFocus, setRenderedFocus] = useState(initPt);
  const smoothFocusRef = useRef({ ...initPt });
  const animMarkerRef = useRef(null);
  const currentMarkerFracRef = useRef(0);
  const [outroActive, setOutroActive] = useState(false);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [visibleCardIdx, setVisibleCardIdx] = useState(-1);
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef(null);
  const panCurrentRef = useRef({ x: 0, y: 0 });
  const [isManualPan, setIsManualPan] = useState(false);
  const [breathingIdx, setBreathingIdx] = useState(-1);
  const lastTapRef = useRef(0);
  const scrollingFromClickRef = useRef(false);
  const isManualScrollRef = useRef(false);
  const isMovingTimeoutRef = useRef(null);
  const [isMarkerMoving, setIsMarkerMoving] = useState(false);

  const markMoving = useCallback(() => {
    setIsMarkerMoving(true);
    if (isMovingTimeoutRef.current) clearTimeout(isMovingTimeoutRef.current);
    isMovingTimeoutRef.current = setTimeout(() => setIsMarkerMoving(false), 600);
  }, []);
  const scrollStartedRef = useRef(false);
  const hasScrolledRef = useRef(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [mapZoom, setMapZoom] = useState(isMobile ? 0.70 : 0.48);
  const mapZoomRef = useRef(isMobile ? 0.70 : 0.48);
  useEffect(() => { mapZoomRef.current = mapZoom; }, [mapZoom]);

  // Desplazamiento y rotación persistentes en localStorage (v2 para el nuevo trazo SVG)
  const [routeOffset, setRouteOffset] = useState(() => {
    try {
      const saved = localStorage.getItem('tianguis_route_offset_v2');
      return saved ? JSON.parse(saved) : { x: 0, y: 0 };
    } catch (_) {
      return { x: 0, y: 0 };
    }
  });

  const [routeRotation, setRouteRotation] = useState(() => {
    try {
      const saved = localStorage.getItem('tianguis_route_rotation_v2');
      return saved ? parseFloat(saved) : 0;
    } catch (_) {
      return 0;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('tianguis_route_offset_v2', JSON.stringify(routeOffset));
      localStorage.setItem('tianguis_route_rotation_v2', String(routeRotation));
    } catch (_) {}
  }, [routeOffset, routeRotation]);
  const routeDragStartRef = useRef(null);
  const routeDraggingRef = useRef(false);
  const [renderedZoom, setRenderedZoom] = useState(isMobile ? 0.70 : 0.48);
  const smoothZoomRef = useRef(isMobile ? 0.70 : 0.48);
  const zoomStep = isMobile ? 0.5 : 0.2;
  // zoomMin: Vista panorámica alejada donde se observan perfectamente los 15 puntos al mismo tiempo.
  const zoomMin = isMobile ? 0.70 : 0.48;
  const zoomMax = isMobile ? 7.0 : 3.0;
  // normalZoom: Vista cercana para seguir a Roqueto de cerca en los puntos 2 al 14.
  const normalZoom = isMobile ? 5.0 : 2.2;

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);


  // Coordenadas ajustables de los círculos numerados persistentes en localStorage
  const [customPuntos, setCustomPuntos] = useState(() => {
    try {
      const saved = localStorage.getItem('tianguis_custom_puntos_v2');
      return saved ? JSON.parse(saved) : SVG_PUNTOS;
    } catch (_) {
      return SVG_PUNTOS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('tianguis_custom_puntos_v2', JSON.stringify(customPuntos));
    } catch (_) {}
  }, [customPuntos]);

  // Estado para el modo de ajuste interactivo de círculos rojos
  const [isEditPuntos, setIsEditPuntos] = useState(false);

  // Posiciones de los círculos numerados sobre el mapa
  const pixelPositions = useMemo(() => {
    const list = customPuntos || SVG_PUNTOS;
    return list.map((p) => ({ ...p, sx: p.x, sy: p.y }));
  }, [customPuntos]);
  const totalSites = pixelPositions.length;

  // Coordenadas deformadas de la trayectoria persistentes en localStorage (v2)
  const [customRoutePoints, setCustomRoutePoints] = useState(() => {
    try {
      const saved = localStorage.getItem('tianguis_custom_route_points_v2');
      return saved ? JSON.parse(saved) : null;
    } catch (_) {
      return null;
    }
  });

  useEffect(() => {
    if (customRoutePoints) {
      try {
        localStorage.setItem('tianguis_custom_route_points_v2', JSON.stringify(customRoutePoints));
      } catch (_) {}
    }
  }, [customRoutePoints]);

  // Ruta: nueva trayectoria SVG deformable exportada desde Figma Vector 3
  const flatRoute = useMemo(() => {
    if (customRoutePoints && customRoutePoints.length > 0) return customRoutePoints;
    const raw = [
      [994.051,334],[1000.13,303],[1006.63,280],[1022.05,260],[1038.05,241.5],[1057.55,225],[1076.05,220.5],[1089.55,235.5],[1097.55,208.5],[1120.55,198.5],[1150.05,191],[1179.05,186.5],[1202.05,186.5],[1220.55,191],[1234.55,217.5],[1245.55,191],[1280.05,182.5],[1306.55,182.5],[1342.55,182.5],[1372.55,178],[1398.05,178],[1421.55,178],[1446.55,178],[1472.05,178],[1497.05,178],[1510.55,150.5],[1530.05,141],[1556.05,141],[1584.55,141],[1632.55,131],[1652.55,119],[1663.05,94],[1663.05,56.5],[1632.55,21.5],[1614.55,0.5],[1593.05,0.5],[1571.55,21.5],[1556.05,38],[1530.05,49],[1497.05,56.5],[1461.55,64],[1398.05,72],[1332.55,80.5],[1289.05,109.5],[1261.55,124.5],[1220.55,124.5],[1188.55,124.5],[1150.05,100],[1120.55,87.5],[1089.55,87.5],[1066.05,100],[1051.05,133.5],[1030.55,159],[1013.05,186.5],[994.051,220],[979.551,241.5],[965.551,270.5],[954.551,289],[943.051,307],[921.551,315.5],[899.051,302],[891.551,280],[885.551,254.5],[879.551,217.5],[879.551,186.5],[879.551,150.5],[879.551,124.5],[879.551,100],[879.551,72],[867.551,49],[843.551,56.5],[830.051,87.5],[821.051,115],[810.551,150.5],[796.551,186.5],[785.551,217.5],[770.551,260],[749.051,307],[708.051,346],[672.051,373.5],[682.551,426.5],[641.051,418.5],[587.551,435],[522.051,447],[452.051,457],[412.551,470.5],[382.551,492.5],[338.551,521],[311.551,538.5],[276.051,565],[241.551,599],[210.051,626.5],[145.051,639],[133.551,608],[133.551,575.5],[117.551,545.5],[73.5505,538.5],[20.5505,540],[0.550537,565],[10.0505,599],[44.0505,626.5]
    ];
    return raw;
  }, []);

  const pixelPath = useMemo(() => {
    return 'M' + flatRoute.map(p => `${p[0]},${p[1]}`).join('L');
  }, [flatRoute]);

  // Fracción acumulada de la trayectoria en cada vértice SVG_PUNTO
  const siteFractions = useMemo(() => {
    const cumLens = [];
    let totalLen = 0;
    let px = flatRoute[0][0], py = flatRoute[0][1];
    for (let i = 1; i < flatRoute.length; i++) {
      totalLen += Math.sqrt((flatRoute[i][0] - px) ** 2 + (flatRoute[i][1] - py) ** 2);
      px = flatRoute[i][0]; py = flatRoute[i][1];
    }
    // Para cada SVG_PUNTO, encuentra el punto más cercano de flatRoute y calcula la fracción
    return SVG_PUNTOS.map((pt) => {
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < flatRoute.length; i++) {
        const d = (flatRoute[i][0] - pt.x) ** 2 + (flatRoute[i][1] - pt.y) ** 2;
        if (d < bestDist) { bestDist = d; bestIdx = i; }
      }
      // Distancia acumulada hasta bestIdx
      let cum = 0;
      let cx = flatRoute[0][0], cy = flatRoute[0][1];
      for (let i = 1; i <= bestIdx; i++) {
        cum += Math.sqrt((flatRoute[i][0] - cx) ** 2 + (flatRoute[i][1] - cy) ** 2);
        cx = flatRoute[i][0]; cy = flatRoute[i][1];
      }
      return totalLen > 0 ? cum / totalLen : 0;
    });
  }, []);

  const siteMap = useMemo(() => {
    const m = new Map();
    allFeatures.forEach((f) => m.set(f.id, f));
    return m;
  }, [allFeatures]);


  // Pulso momentáneo en cada círculo numerado cuando el scroll llega a él
  useEffect(() => {
    if (currentIdx >= 0 && currentIdx < totalSites) {
      setPulseSite(currentIdx + 1);
      const t = setTimeout(() => setPulseSite(-1), 1000);
      return () => clearTimeout(t);
    }
  }, [currentIdx, totalSites]);

  // Pulso sutil de zoom solo en escritorio — DESHABILITADO
  // const pulseTimerRef = useRef(null);
  // useEffect(() => { ... }, [currentIdx]);

  // Marca como listo después de un breve retraso para asegurar que el DOM esté dibujado
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 100);
    return () => clearTimeout(t);
  }, []);

  // Fuerza el sitio inicial a 1 y restablece la posición de scroll
  useEffect(() => {
    if (containerRef.current) containerRef.current.scrollTop = 0;
    setCurrentIdx(0);
    setVisibleCardIdx(0);
  }, []);

  // Animación de scroll
  useEffect(() => {
    const container = containerRef.current;
    const pathEl = pathRef.current;
    const markerEl = markerRef.current;
    if (!container || !pathEl || !markerEl || totalSites === 0 || !pixelPath || !ready) return;

    const sections = sectionsRef.current.filter(Boolean);
    if (sections.length < totalSites) return;

    let initialPathLen = 0;
    try { initialPathLen = pathEl.getTotalLength(); } catch (_) {}

    // Oculta la trayectoria inicialmente, coloca el marcador al inicio (si es posible)
    if (initialPathLen > 0) {
      pathEl.style.strokeDasharray = String(initialPathLen);
      pathEl.style.strokeDashoffset = String(initialPathLen);
      const startPt = pathEl.getPointAtLength(0);
      markerEl.style.transform = `translate(${startPt.x}px, ${startPt.y}px)`;
      markerEl.style.opacity = '1';
      // Foco inicial al comienzo de la ruta para PC y móvil
      setFocusPoint({ x: startPt.x, y: startPt.y });
      focusPointRef.current = { x: startPt.x, y: startPt.y };
    }

    const startPt = pathEl.getPointAtLength(0);
    markerEl.style.transform = `translate(${startPt.x}px, ${startPt.y}px)`;
    markerEl.style.opacity = '1';
    // Foco inicial al comienzo de la ruta para que el usuario vea la línea de tiempo desde el punto 1 en todos los dispositivos
    setFocusPoint({ x: startPt.x, y: startPt.y });
    focusPointRef.current = { x: startPt.x, y: startPt.y };

    // Oculta todos los paneles inicialmente — manejado por el estado visibleCardIdx
    // (se omite el restablecimiento inicial del DOM; visibleCardIdx comienza en -1)

    const updateScroll = () => {
      if (scrollingFromClickRef.current) return;
      try {
        let currentPathLen = 0;
        try { currentPathLen = pathEl.getTotalLength(); } catch (_) {}
        if (currentPathLen <= 0) return;
        pathEl.style.strokeDasharray = String(currentPathLen); // Ensure it's set if initially 0

        const scrollDist = container.scrollHeight - container.clientHeight;
        if (scrollDist <= 0) return;

        const st = container.scrollTop;
        if (Math.abs(st - lastScrollTopRef.current) > 2) {
          const isFwd = st > lastScrollTopRef.current;
          if (isFwd !== goingForwardRef.current) {
            goingForwardRef.current = isFwd;
            setGoingForward(isFwd);
          }
          lastScrollTopRef.current = st;
        }

        const progress = Math.min(st / scrollDist, 1);

        if (st > 2 && !hasScrolledRef.current) {
          hasScrolledRef.current = true;
          setHasScrolled(true);
        }

        // Restablece el paneo manual cuando el usuario hace scroll (móvil: reanuda el seguimiento de la línea de viaje)
        if (container.scrollTop > 2) {
          setIsManualPan(false);
          if (!scrollingFromClickRef.current) setBreathingIdx(-1);
        }

        // Oculta la indicación de scroll en el primer scroll
        if (container.scrollTop > 2 && scrollHintRef.current) {
          scrollHintRef.current.style.opacity = '0';
          scrollHintRef.current.style.pointerEvents = 'none';
        }

        // Cierre (Outro) basado en la sección de scroll (calculado antes — usado por el seguimiento de foco en móvil)
        const showOutro = Math.floor(progress * totalSites) >= totalSites;

        // Dibujado de trayectoria mediante stroke-dashoffset — retrasado hasta que el progreso alcance el primer sitio
        const adjustedProgress = Math.max(0, (progress - siteFractions[0]) / (1 - siteFractions[0]));
        pathEl.style.strokeDashoffset = String(currentPathLen * (1 - adjustedProgress));

        isManualScrollRef.current = true;

        // Cancela la animación del marcador cuando el usuario hace scroll manual
        if (!scrollingFromClickRef.current && animMarkerRef.current) {
          animMarkerRef.current = null;
        }

        markMoving();

        // NOTA DE CORRECCIÓN: La variable markerPt se declara aquí arriba (fuera del 'if') 
        // para que la cámara (focusPoint) pueda leer sus coordenadas abajo, sin causar un ReferenceError que congele el mapa.
        let markerPt = null;
        if (!animMarkerRef.current) {
          markerPt = pathEl.getPointAtLength(adjustedProgress * currentPathLen);
          markerEl.style.transform = `translate3d(${markerPt.x}px, ${markerPt.y}px, 0px)`;
          markerEl.style.opacity = '1';
          currentMarkerFracRef.current = adjustedProgress;
        } else {
          markerPt = pathEl.getPointAtLength(currentMarkerFracRef.current * currentPathLen);
        }

        // Paneles de información: muestra la tarjeta del último PUNTO que ha pasado el marcador
        let siteIndex = -1;
        for (let i = 0; i < siteFractions.length; i++) {
          if (adjustedProgress >= siteFractions[i]) siteIndex = i;
        }
        // En el primer scroll, muestra el sitio 0 incluso antes de que la trayectoria lo alcance
        if (container.scrollTop > 2 && siteIndex < 0) siteIndex = 0;
        // Cuando se hizo clic en un índice de la barra lateral, bloquea la tarjeta en ese sitio
        if (lockedSiteRef.current >= 0) {
          siteIndex = lockedSiteRef.current;
        }

        // Sigue a Roqueto en todo momento durante el recorrido de forma totalmente fluida y continua
        if (!isManualPan) {
          const isAtStart = !hasScrolledRef.current && adjustedProgress < 0.005;
          const pt = isAtStart ? { x: 825, y: 520 } : { x: markerPt.x, y: markerPt.y };
          setFocusPoint(pt);
          focusPointRef.current = pt;
        }

        // Zoom automático fluido: panorámico al inicio/fin (Puntos 1 y 15), cercano mientras Roqueto camina (Puntos 2 al 14)
        if (siteIndex <= 0 || siteIndex >= 14 || (!hasScrolledRef.current && adjustedProgress < 0.005) || showOutro) {
          setMapZoom(zoomMin);
        } else {
          setMapZoom(normalZoom);
        }

        // Destaca el sitio 15 en la barra lateral al llegar al final
        if (showOutro && prevSectionRef.current !== -2) {
          prevSectionRef.current = -2;
          setCurrentIdx(14);
          setOutroActive(true);
          setPanOffset({ x: 0, y: 0 });
          panCurrentRef.current = { x: 0, y: 0 };
        }

        if (siteIndex !== prevSectionRef.current) {
          const wasOutro = prevSectionRef.current === -2;
          prevSectionRef.current = siteIndex;
          if (siteIndex >= 0) {
            setCurrentIdx(siteIndex);
            setVisibleCardIdx(siteIndex);
            if (onSiteSelect) onSiteSelect(siteIndex);
          }
          if (wasOutro && siteIndex >= 0) setOutroActive(false);
        }

      } catch (_) {}
    };

    container.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();

    return () => container.removeEventListener('scroll', updateScroll);
  }, [totalSites, pixelPath, ready]);

  // Mantiene la referencia sincronizada con el estado focusPoint
  useEffect(() => { focusPointRef.current = focusPoint; }, [focusPoint]);

  const selectedSiteRef = useRef(selectedSite);
  useEffect(() => { selectedSiteRef.current = selectedSite; }, [selectedSite]);

  // Seguimiento suave de la cámara + animación del marcador
  useEffect(() => {
    let raf;
    const step = () => {
      const fp = focusPointRef.current;
      const sf = smoothFocusRef.current;
      if (fp && sf) {
        const dx = fp.x - sf.x;
        const dy = fp.y - sf.y;
        if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
          sf.x += dx * 0.22; // Easing ultra-fluido y receptivo a 60fps
          sf.y += dy * 0.22;
          setRenderedFocus({ x: sf.x, y: sf.y });
        } else if (sf.x !== fp.x || sf.y !== fp.y) {
          sf.x = fp.x;
          sf.y = fp.y;
          setRenderedFocus({ x: sf.x, y: sf.y });
        }
      }
      // Animar el zoom suavemente
      let targetZoom = mapZoomRef.current;
      // Si estamos transitando al punto 1 o 15 pero el personaje sigue viajando,
      // mantenemos el zoom normal de cerca para no perderlo de vista
      if ((selectedSiteRef.current <= 0 || selectedSiteRef.current >= 14) && animMarkerRef.current) {
        targetZoom = normalZoom;
      }
      const sz = smoothZoomRef.current;
      if (typeof sz === 'number') {
        const dz = targetZoom - sz;
        if (Math.abs(dz) > 0.005) {
          smoothZoomRef.current += dz * 0.18; // Transición de zoom súper suave a 60fps
          setRenderedZoom(smoothZoomRef.current);
        } else if (sz !== targetZoom) {
          smoothZoomRef.current = targetZoom;
          setRenderedZoom(targetZoom);
        }
      }
      // Animación del marcador
      if (animMarkerRef.current && pathRef.current && markerRef.current) {
        const { startFrac, endFrac, startTime, duration } = animMarkerRef.current;
        const elapsed = Date.now() - startTime;
        const t = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        const frac = startFrac + (endFrac - startFrac) * eased;
        currentMarkerFracRef.current = frac;
        try {
          const pathLen = pathRef.current.getTotalLength();
          if (pathLen > 0) {
            const pt = pathRef.current.getPointAtLength(frac * pathLen);
            const rx = Math.round(pt.x);
            const ry = Math.round(pt.y);
            markerRef.current.style.transform = `translate(${rx}px, ${ry}px)`;
            
            // NOTA: Se asegura que la línea de viaje roja se dibuje siguiendo exactamente el avance automático de Roqueto.
            pathRef.current.style.strokeDashoffset = String(pathLen * (1 - frac));
            
            focusPointRef.current = { x: rx, y: ry };
            // Actualiza de manera fluida el punto de enfoque de la cámara (viewBox) siguiendo a Roqueto
            setFocusPoint({ x: rx, y: ry });

            // Solo actualiza el índice actual para el efecto de respiración, sin desatar onSiteSelect
            let animSiteIndex = -1;
            for (let i = 0; i < siteFractions.length; i++) {
              if (frac >= siteFractions[i] - 0.001) animSiteIndex = i;
            }
            if (animSiteIndex >= 0 && animSiteIndex !== prevSectionRef.current) {
              prevSectionRef.current = animSiteIndex;
              setCurrentIdx(animSiteIndex);
              setVisibleCardIdx(animSiteIndex);
              if (onSiteSelect) onSiteSelect(animSiteIndex);
            }
          }
        } catch (_) {}
        if (t >= 1) {
          animMarkerRef.current = null;
          setIsMarkerMoving(false);
          
          // Al terminar de viajar al punto 1 o 15, establece el foco panorámico
          // para que la cámara se desplace suavemente hacia el centro de la bahía.
          if (selectedSiteRef.current <= 0 || selectedSiteRef.current >= 14) {
            const targetY = SVG_PUNTOS[selectedSiteRef.current < 0 ? 0 : Math.min(14, selectedSiteRef.current)].y;
            if (!isMobile) {
              setFocusPoint({ x: 1040, y: targetY });
              focusPointRef.current = { x: 1040, y: targetY };
            } else {
              setFocusPoint({ x: 1040, y: targetY });
              focusPointRef.current = { x: 1040, y: targetY };
            }
          }
        }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Sincroniza el mapa cuando la selección de tarjeta cambia a través de los botones de flecha o scroll
  useEffect(() => {
    if (selectedSite < 0 || selectedSite >= SVG_PUNTOS.length) return;
    const prev = prevSiteRef.current;
    if (selectedSite !== prev) {
      prevSiteRef.current = selectedSite;
      if (!hasScrolledRef.current) {
        hasScrolledRef.current = true;
        setHasScrolled(true);
      }
      
      // Restablecer el paneo manual al continuar el recorrido automático
      setPanOffset({ x: 0, y: 0 });
      panCurrentRef.current = { x: 0, y: 0 };
    }

    const isExternalChange = selectedSite !== prevSectionRef.current;

    setCurrentIdx(selectedSite);
    setVisibleCardIdx(selectedSite);
    
    // Fuerza la actualización del zoom al cambiar de tarjeta (ya que el scroll suave puede saltarse la actualización final)
    if (selectedSite <= 0 || selectedSite >= 14) {
      setMapZoom(zoomMin);
    } else {
      setMapZoom(normalZoom);
    }

    const pt = SVG_PUNTOS[selectedSite];
    const markerEl = markerRef.current;
    const pathEl = pathRef.current;

    if (isExternalChange && !scrollingFromClickRef.current) {
      scrollingFromClickRef.current = true;
      setTimeout(() => { scrollingFromClickRef.current = false; }, 1200);
      setIsManualPan(false);

      const container = containerRef.current;
      if (container) {
        const scrollDist = container.scrollHeight - container.clientHeight;
        if (selectedSite < 14) {
          const frac = siteFractions[selectedSite] || 0;
          const frac0 = siteFractions[0] || 0;
          const epsilon = scrollDist * 0.005;
          const target = Math.min((frac0 + frac * (1 - frac0)) * scrollDist + epsilon, scrollDist);
          container.scrollTo({ top: target, behavior: 'smooth' });
        } else {
          container.scrollTo({ top: scrollDist, behavior: 'smooth' });
        }
      }
    }

    // Si no hay animación programada, o si el movimiento proviene de un scroll manual directo,
    // actualizamos el punto de enfoque instantáneamente. Si no, dejamos que el bucle
    // de animación desplace la cámara de manera suave siguiendo la trayectoria de Roqueto.
    if (!markerEl || !pathEl || isManualScrollRef.current) {
      if (!hasScrolledRef.current || selectedSite <= 0 || selectedSite >= 14) {
        setFocusPoint({ x: 825, y: 420 });
        focusPointRef.current = { x: 825, y: 420 };
      } else {
        setFocusPoint({ x: pt.x, y: pt.y });
        focusPointRef.current = { x: pt.x, y: pt.y };
      }
    }

    // Mueve el marcador a lo largo de la trayectoria (solo para cambios externos directos del usuario)
    if (isExternalChange && markerEl && pathEl) {
      try {
        const pathLen = pathEl.getTotalLength();
        if (pathLen > 0 && siteFractions[selectedSite] !== undefined) {
          const targetFrac = siteFractions[selectedSite];
          if (!isManualScrollRef.current) {
            animMarkerRef.current = {
              startFrac: currentMarkerFracRef.current,
              endFrac: targetFrac,
              startTime: Date.now(),
              duration: 1200,
            };
            markMoving();
          } else {
            const markerPt = pathEl.getPointAtLength(targetFrac * pathLen);
            markerEl.style.transform = `translate(${markerPt.x}px, ${markerPt.y}px)`;
            currentMarkerFracRef.current = targetFrac;
          }
        }
      } catch (_) {}
    }
    isManualScrollRef.current = false;
  }, [selectedSite]);

  // Control del zoom en móvil (al no haber scroll automático, se basa en selectedSite)
  useEffect(() => {
    if (isMobile && !hasScrolled) {
      if (selectedSite <= 0 || selectedSite >= 14) {
        setMapZoom(zoomMin); // Vista panorámica en 1 y 15
      } else {
        setMapZoom(normalZoom); // Vista normal en los demás
      }
    }
  }, [selectedSite, isMobile, zoomMin, normalZoom, hasScrolled]);

  const renderSiteSections = () =>
    pixelPositions.map((site, i) => (
      <section key={site.id} ref={(el) => { sectionsRef.current[i] = el; }} style={{ height: '100vh' }} />
    ));



  const startPan = (clientX, clientY) => {
    panStartRef.current = { x: clientX, y: clientY };
    setIsPanning(true);
    setIsManualPan(true);
    
    // Al empezar a arrastrar, detenemos el seguimiento automático de la cámara 
    // para darle control total al usuario.
    setFocusPoint(null);
    focusPointRef.current = null;
    panCurrentRef.current = { x: panOffset.x, y: panOffset.y };
  };

  const movePan = (clientX, clientY) => {
    if (!panStartRef.current) return;
    const dx = clientX - panStartRef.current.x;
    const dy = clientY - panStartRef.current.y;
    
    // Acumulamos el desplazamiento total de X e Y
    panCurrentRef.current.x += dx;
    panCurrentRef.current.y += dy;
    
    panStartRef.current = { x: clientX, y: clientY };
    setPanOffset({ x: panCurrentRef.current.x, y: panCurrentRef.current.y });
  };

  const endPan = () => {
    panStartRef.current = null;
    setIsPanning(false);
  };

  const startRouteDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    routeDraggingRef.current = true;
    if (e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId);
    const svg = pathRef.current ? pathRef.current.ownerSVGElement : null;
    const ctm = svg ? svg.getScreenCTM() : null;
    const scale = ctm && ctm.a !== 0 ? 1 / ctm.a : 1;
    routeDragStartRef.current = { px: e.clientX, py: e.clientY, offset: routeOffset, rotation: routeRotation, isShift: e.shiftKey, scale };
  };

  const moveRouteDrag = (e) => {
    const s = routeDragStartRef.current;
    if (!s) return;
    if (e.shiftKey || s.isShift) {
      // Shift + Arrastrar -> Rotar línea con el mouse en tiempo real
      const dx = e.clientX - s.px;
      setRouteRotation(s.rotation + dx * 0.25);
    } else {
      // Arrastrar normal -> Mover/Trasladar línea
      const dx = (e.clientX - s.px) * s.scale;
      const dy = (e.clientY - s.py) * s.scale;
      setRouteOffset({ x: s.offset.x + dx, y: s.offset.y + dy });
    }
  };

  const endRouteDrag = () => {
    routeDraggingRef.current = false;
    routeDragStartRef.current = null;
  };

  const pathDeformStartRef = useRef(null);

  const startPathDeformDrag = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const svg = pathRef.current ? pathRef.current.ownerSVGElement : null;
    if (!svg) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const cursor = pt.matrixTransform(svg.getScreenCTM().inverse());
    
    const localX = cursor.x - routeOffset.x;
    const localY = cursor.y - routeOffset.y;

    let closestIdx = 0;
    let minSqDist = Infinity;
    flatRoute.forEach(([vx, vy], i) => {
      const d = (vx - localX) ** 2 + (vy - localY) ** 2;
      if (d < minSqDist) {
        minSqDist = d;
        closestIdx = i;
      }
    });

    pathDeformStartRef.current = {
      idx: closestIdx,
      startCursor: { x: localX, y: localY },
      originalRoute: flatRoute.map(p => [...p])
    };
    if (e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId);
  };

  const movePathDeformDrag = (e) => {
    const s = pathDeformStartRef.current;
    if (!s) return;
    const svg = pathRef.current ? pathRef.current.ownerSVGElement : null;
    if (!svg) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const cursor = pt.matrixTransform(svg.getScreenCTM().inverse());
    const localX = cursor.x - routeOffset.x;
    const localY = cursor.y - routeOffset.y;

    const dx = localX - s.startCursor.x;
    const dy = localY - s.startCursor.y;

    const radius = 6;
    const updated = s.originalRoute.map(([vx, vy], i) => {
      const distFromIdx = Math.abs(i - s.idx);
      if (distFromIdx <= radius) {
        const weight = Math.cos((distFromIdx / (radius + 1)) * (Math.PI / 2));
        return [vx + dx * weight, vy + dy * weight];
      }
      return [vx, vy];
    });

    setCustomRoutePoints(updated);
  };

  const endPathDeformDrag = () => {
    pathDeformStartRef.current = null;
  };

  const startPuntoDrag = (ptId, e) => {
    e.preventDefault();
    e.stopPropagation();
    const svg = pathRef.current ? pathRef.current.ownerSVGElement : null;
    if (!svg) return;

    const getCursorPos = (ev) => {
      const pt = svg.createSVGPoint();
      pt.x = ev.clientX;
      pt.y = ev.clientY;
      return pt.matrixTransform(svg.getScreenCTM().inverse());
    };

    const startCursor = getCursorPos(e);
    const initialPuntos = (customPuntos || SVG_PUNTOS).map(p => ({ ...p }));
    const targetPoint = initialPuntos.find(p => p.id === ptId);
    if (!targetPoint) return;

    const initialX = targetPoint.x;
    const initialY = targetPoint.y;

    const onMove = (ev) => {
      ev.preventDefault();
      const currentCursor = getCursorPos(ev);
      const dx = currentCursor.x - startCursor.x;
      const dy = currentCursor.y - startCursor.y;

      const updated = (customPuntos || SVG_PUNTOS).map(p => {
        if (p.id === ptId) {
          return {
            ...p,
            x: Math.round((initialX + dx) * 100) / 100,
            y: Math.round((initialY + dy) * 100) / 100
          };
        }
        return p;
      });

      setCustomPuntos(updated);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleMouseDown = (e) => { if (routeDraggingRef.current) return; startPan(e.clientX, e.clientY); };
  const handleMouseMove = (e) => { if (!panStartRef.current) return; movePan(e.clientX, e.clientY); };
  const handleMouseUp = endPan;
  const handleMouseLeave = endPan;

  let svgTransform, svgOrigin;
  // Solo aplicar zoom (scale) en el CSS transform, el paneo se maneja en el viewBox
  if (isMobile && outroActive) {
    svgTransform = `scale(1.8)`;
    svgOrigin = 'center center';
  } else if (isMobile) {
    svgTransform = `scale(1.0)`;
    svgOrigin = 'center center';
  } else if (!isMobile && outroActive) {
    svgTransform = `scale(1.8)`;
    svgOrigin = 'top left';
  } else {
    const desktopScale = 1.0;
    svgTransform = `scale(${desktopScale})`;
    svgOrigin = 'center center';
  }

  // Calcula el área visible de la cámara (ViewBox) en dispositivos móviles
  const getMobileViewBox = () => {
    // Si no hay foco activo, usa el punto central de la bahía (x: 825, y: 520)
    const rawPt = renderedFocus || (currentIdx >= 0 && currentIdx < pixelPositions.length ? pixelPositions[currentIdx] : { x: 825, y: 520 });
    const pt = {
      x: rawPt.x + routeOffset.x,
      y: rawPt.y + routeOffset.y
    };
    const zoom = renderedZoom;
    const vw = 1100 / zoom;
    const vh = 1600 / zoom;
    
    // Centra el lente de la cámara en el objetivo
    let x = pt.x - vw / 2 - (panOffset.x / zoom);
    let y = pt.y - vh / 2 - (panOffset.y / zoom);
    
    // Ajusta los límites para no salirse del mapa ni mostrar el cielo azul superior
    x = Math.max(-350, Math.min(x, SVG_W - vw));
    y = Math.max(220, Math.min(y, SVG_H - vh));
    
    return `${Math.round(x)} ${Math.round(y)} ${Math.round(vw)} ${Math.round(vh)}`;
  };

  // Calcula el área visible de la cámara (ViewBox) en computadoras de escritorio
  const getDesktopViewBox = () => {
    // Punto de enfoque actual o centro de la bahía
    const rawPt = renderedFocus || (currentIdx >= 0 && currentIdx < pixelPositions.length ? pixelPositions[currentIdx] : { x: 825, y: 520 });
    const pt = {
      x: rawPt.x + routeOffset.x,
      y: rawPt.y + routeOffset.y
    };
    const zoom = renderedZoom;
    const vw = 1550 / zoom;
    const vh = 800 / zoom;
    
    // Centra el encuadre horizontal y verticalmente
    let x = pt.x - vw / 2 - (panOffset.x / zoom);
    let y = pt.y - vh / 2 - (panOffset.y / zoom);
    
    // Límite x=-350 para mostrar del punto 1 al 15 completos y y=220 para recortar el cielo azul
    x = Math.max(-350, Math.min(x, SVG_W - vw));
    y = Math.max(220, Math.min(y, SVG_H - vh));
    
    return `${Math.round(x)} ${Math.round(y)} ${Math.round(vw)} ${Math.round(vh)}`;
  };

  const svgViewBox = isMobile ? getMobileViewBox() : getDesktopViewBox();

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
    <div
      ref={containerRef}
      className="scroll-container"
      style={{
        width: '100%',
        height: '100%',
        overflowY: 'auto',
        overflowX: 'hidden',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
        position: 'relative',
        backgroundColor: '#85A1D3',
      }}
    >
      {/* Estilos del diseño móvil */}
      <style>{`
        .scroll-container::-webkit-scrollbar { display: none; }
        .scroll-container { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes breathe {
          0%, 100% { transform: scale(1); opacity: 0.85; box-shadow: 0 0 0 0 rgba(250,94,89,0.4); }
          50% { transform: scale(1.25); opacity: 1; box-shadow: 0 0 12px 3px rgba(250,94,89,0.6); }
        }
        @keyframes breathe-pulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
      `}</style>

      {/* Contenedor SVG pegajoso (sticky): centrado, tarjetas de texto a la derecha */}
      <div
        ref={svgWrapRef}
        className="story-svg-wrap"
        style={{
          position: 'sticky',
          top: 0,
          left: 0,
          transform: 'none',
          width: '100%',
          height: isMobile ? '100%' : '100vh',
          marginBottom: isMobile ? '0' : '-100vh',
          zIndex: isMobile ? 20 : 1,
          pointerEvents: 'none',
          flexShrink: 0,
          overflow: 'hidden',
        }}
      >
          <svg
            className="story-svg-inner"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
            onTouchStart={(e) => startPan(e.touches[0].clientX, e.touches[0].clientY)}
            onTouchMove={(e) => { if (!panStartRef.current) return; movePan(e.touches[0].clientX, e.touches[0].clientY); }}
            onTouchEnd={endPan}
          style={{
            position: 'absolute',
            top: isMobile ? '-20px' : '0px',
            left: isMobile ? '0' : '0px',
            width: '100%',
            height: '100%',
            display: 'block',
            backgroundColor: isMobile ? 'transparent' : '#85A1D3',
            transform: svgTransform,
            transformOrigin: svgOrigin,
            transition: isMobile
              ? `transform ${isPanning ? '0s' : '0.4s'} ease-in-out, top 0.5s ease-out`
              : `transform ${isPanning ? '0s' : '0.35s'} ease-in-out`,
            pointerEvents: 'auto',
            cursor: isPanning ? 'grabbing' : 'grab',
            touchAction: 'none' // Evita que el navegador intente hacer scroll por defecto mientras se panea en móvil
          }}
          viewBox={svgViewBox}
          preserveAspectRatio={isMobile ? 'xMidYMin meet' : 'xMidYMid slice'}
        >
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <mask id="route-mask">
              <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="white" />
              {pixelPositions.map(p => (
                <circle key={p.id} cx={p.sx} cy={p.sy} r={MASK_R} fill="black" />
              ))}
            </mask>
          </defs>

            {/* Mapa ilustrado como fondo */}
            <image
              href="/assets/Mapa interactivo actualizado.svg"
              x="-110"
              y="0"
              width={SVG_W}
              height={SVG_H}
            />

          {/* Grupo trasladable y rotable: línea de viaje + círculos numerados + Roqueto se mueven juntos */}
          <g transform={`translate(${routeOffset.x}, ${routeOffset.y}) rotate(${routeRotation}, 800, 300)`}>
          <g mask="url(#route-mask)" style={{ opacity: ready ? 1 : 0, transition: 'opacity 0.8s ease' }}>
            <path
              d={pixelPath}
              fill="none"
              stroke="#FF7F7F"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.3"
            />

            <path
              ref={pathRef}
              d={pixelPath}
              fill="none"
              stroke="#FF7F7F"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={isMobile ? { transition: 'stroke-dashoffset 0.08s linear' } : {}}
            />

            {pixelPositions.length > 0 && (
              <g filter="url(#glow)">
                <circle cx={pixelPositions[0].sx} cy={pixelPositions[0].sy} r="12" fill="#fa5e59" stroke="white" strokeWidth="3" opacity="0.9" />
                <circle cx={pixelPositions[0].sx} cy={pixelPositions[0].sy} r="4" fill="white" />
              </g>
            )}

            {totalSites > 0 && (
              <g filter="url(#glow)">
                <circle cx={pixelPositions[totalSites - 1].sx} cy={pixelPositions[totalSites - 1].sy} r="12" fill="#fa5e59" stroke="white" strokeWidth="3" opacity="0.9" />
                <circle cx={pixelPositions[totalSites - 1].sx} cy={pixelPositions[totalSites - 1].sy} r="4" fill="white" />
              </g>
            )}


          </g>

            {pixelPositions.map((pt, idx) => {
              const isPulsing = pulseSite === pt.id;
              // Se intercambian los círculos 0 y 1 para que coincidan con el orden de las cards:
              // El punto 1 de la ruta muestra la card de Marinabus (círculo índice 1)
              // y el punto 2 muestra la card del Malecón (círculo índice 0)
              const mappedIdx = idx === 0 ? 1 : (idx === 1 ? 0 : idx);
              const isFinal = currentIdx === mappedIdx;
              const isCurrentOrBreathing = isPulsing || isFinal;
              const showRedCircle = isEditPuntos || isCurrentOrBreathing;
              
              return (
                <g key={pt.id} style={isCurrentOrBreathing ? {
                  transformOrigin: `${pt.sx}px ${pt.sy}px`,
                  animation: 'breathe 1s ease-in-out infinite',
                } : {}}>
                  {showRedCircle && (
                    <g>
                      <circle
                        cx={pt.sx} cy={pt.sy} r={20}
                        fill="#fa5e59" stroke="white" strokeWidth="2.5"
                        opacity={isEditPuntos ? "0.9" : "0.85"}
                      />
                      {isEditPuntos && (
                        <text
                          x={pt.sx} y={pt.sy + 5}
                          textAnchor="middle"
                          fill="white"
                          fontSize="13"
                          fontWeight="bold"
                          style={{ pointerEvents: 'none', userSelect: 'none' }}
                        >
                          {pt.id}
                        </text>
                      )}
                    </g>
                  )}
                  <circle
                    cx={pt.sx} cy={pt.sy} r={22}
                    fill="transparent"
                    style={{ cursor: isEditPuntos ? 'grab' : 'pointer', touchAction: 'manipulation' }}
                    onPointerDown={(e) => {
                      if (isEditPuntos) {
                        startPuntoDrag(pt.id, e);
                        return;
                      }
                      e.preventDefault();
                      scrollingFromClickRef.current = true;
                      setTimeout(() => { scrollingFromClickRef.current = false; }, 1200);
                      setIsManualPan(false);
                      const container = containerRef.current;
                      if (!container) return;
                      const scrollDist = container.scrollHeight - container.clientHeight;
                      if (idx < 14) {
                        lockedSiteRef.current = idx;
                        prevSectionRef.current = -1;
                        setCurrentIdx(idx);
                        setVisibleCardIdx(idx);
                        setBreathingIdx(idx);
                        if (!isMobile) {
                          const frac = siteFractions[idx];
                          const frac0 = siteFractions[0];
                          const epsilon = scrollDist * 0.005;
                          const target = Math.min((frac0 + frac * (1 - frac0)) * scrollDist + epsilon, scrollDist);
                          container.scrollTo({ top: target, behavior: 'smooth' });
                        }
                        setTimeout(() => { lockedSiteRef.current = -1; }, 800);
                      } else {
                        lockedSiteRef.current = -1;
                        setBreathingIdx(idx);
                        if (!isMobile) {
                          container.scrollTo({ top: scrollDist, behavior: 'smooth' });
                        }
                      }
                      if (onSiteClick) onSiteClick(idx);
                      if (scrollHintRef.current) {
                        scrollHintRef.current.style.opacity = '0';
                        scrollHintRef.current.style.pointerEvents = 'none';
                      }
                    }}
                  />
                </g>
              );
            })}

            <g
              ref={markerRef}
              style={{ opacity: 0, pointerEvents: 'none' }}
            >
              <image 
                href={
                  isMarkerMoving
                    ? (goingForward 
                        ? (currentIdx < 4 ? "/assets/roquetodot.png" : "/assets/roqueto_4a15.png")
                        : (currentIdx >= 4 ? "/assets/roquetodot.png" : "/assets/roqueto_4a15.png"))
                    : "/assets/roqueto_en_punto.png"
                } 
                x="-44" y="-44" width="88" height="88" 
              />
            </g>
          </g>
        </svg>
      </div>

      {/* Secciones de scroll para detección de avance */}
      {renderSiteSections()}

    </div>

    {/* Botones de zoom y rotación - siempre visibles sobre el mapa pero debajo de modales */}
    <div id="zoom-controls" style={{ position: 'absolute', bottom: isMobile ? '4px' : '16px', left: '16px', zIndex: 30, display: 'flex', flexDirection: 'column', gap: '6px', pointerEvents: 'auto' }}>
      <button
        onClick={() => setMapZoom(z => Math.min(z + zoomStep, zoomMax))}
        title="Acercar"
        style={{
          width: '32px', height: '32px', borderRadius: '8px',
          background: 'rgba(0,0,0,0.5)', color: 'white', border: '1px solid rgba(255,255,255,0.3)',
          fontSize: '18px', fontWeight: 'bold', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backdropFilter: 'blur(4px)',
        }}
      >+</button>
      <button
        onClick={() => setMapZoom(z => Math.max(z - zoomStep, zoomMin))}
        title="Alejar"
        style={{
          width: '32px', height: '32px', borderRadius: '8px',
          background: 'rgba(0,0,0,0.5)', color: 'white', border: '1px solid rgba(255,255,255,0.3)',
          fontSize: '22px', fontWeight: 'bold', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backdropFilter: 'blur(4px)',
        }}
      >−</button>
    </div>
  </div>
  );
}

ScrollStory.propTypes = {
  allFeatures: PropTypes.array.isRequired,
  onSiteSelect: PropTypes.func,
  onSiteClick: PropTypes.func,
  selectedSite: PropTypes.number,
};

export default ScrollStory;
