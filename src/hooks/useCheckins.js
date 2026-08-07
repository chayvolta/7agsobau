import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

/**
 * useCheckins - Gancho personalizado para gestionar el historial de visitas (check-ins) del usuario.
 * Interactúa con la base de datos Supabase para consultar, validar e insertar visitas de sitios históricos.
 * 
 * @returns {Object} Un objeto con los estados de visitas y la función para hacer check-in.
 */
export const useCheckins = () => {
  const { user } = useAuth();
  
  // Activar base de datos simulada en memoria local (localStorage).
  // Nota sobre por qué hice esto: En oficinas del gobierno o de la empresa (como en FONATUR),
  // los cortafuegos/firewalls bloquean las peticiones a Supabase y la app se queda cargando para siempre.
  // Con esto, al entrar con "?bypass-gps=true" o "?mock-db=true", la app guarda todo en el navegador
  // de forma local para poder probar y mostrar el progreso de las medallas y la bitácora sin problemas.
  // SEGURIDAD: los parámetros de bypass sólo se respetan en entorno de desarrollo (import.meta.env.DEV).
  const isDev = import.meta.env.DEV === true;
  const searchParams = new URLSearchParams(window.location.search);
  const useMockDB = (isDev && (searchParams.get('mock-db') === 'true' || searchParams.get('bypass-gps') === 'true')) || !user;

  // checkins: Lista de registros de visitas del usuario actual
  const [checkins, setCheckins] = useState([]);
  
  // loading: Estado de carga durante las consultas a base de datos
  const [loading, setLoading] = useState(false);
  
  // error: Almacena mensajes de error durante las operaciones de base de datos
  const [error, setError] = useState(null);

  // Obtiene las visitas del usuario.
  // Si estamos en modo de prueba local (useMockDB), lee los datos de 'mock_checkins' en el localStorage.
  // Si no, hace la consulta normal a Supabase.
  const fetchCheckins = useCallback(async () => {
    if (useMockDB) {
      const mockData = JSON.parse(localStorage.getItem('mock_checkins') || '[]');
      setCheckins(mockData);
      return;
    }

    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('checkins')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCheckins(data || []);
    } catch (err) {
      console.error('Error al obtener los check-ins:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user, useMockDB]);

  /**
   * Efecto para cargar automáticamente el historial de check-ins
   * cada vez que cambie o se verifique el usuario logueado.
   */
  useEffect(() => {
    fetchCheckins();
  }, [fetchCheckins]);

  /**
   * hasVisited - Evalúa si un sitio histórico específico ya fue visitado por el usuario.
   * 
   * @param {string|number} siteId - ID del sitio a verificar.
   * @returns {boolean} True si ya se registró una visita en este sitio.
   */
  const hasVisited = useCallback(
    (siteId) => {
      return checkins.some((c) => Number(c.site_id) === Number(siteId));
    },
    [checkins]
  );

  // visitedSiteIds: Array simple con los IDs de todos los sitios visitados por el usuario
  const visitedSiteIds = checkins.map((c) => c.site_id);

  /**
   * checkin - Inserta un nuevo registro de visita para el usuario actual.
   * Suma puntos de gamificación (15 puntos si se valida por código QR, 10 en caso contrario).
   * 
   * @param {string|number} siteId - ID único del sitio histórico.
   * @param {string} siteName - Nombre descriptivo del sitio.
   * @param {string|null} photoUrl - Enlace a la foto cargada por el usuario (opcional).
   * @param {boolean} qrValidated - Bandera que indica si la visita se validó escaneando el QR del sitio.
   * @returns {Promise<Object>} El objeto de registro de check-in creado.
   */
  const checkin = useCallback(
    async (siteId, siteName, photoUrl = null, qrValidated = false) => {
      if (useMockDB) {
        setLoading(true);
        // Cargar el historial simulado actual desde LocalStorage
        const mockData = JSON.parse(localStorage.getItem('mock_checkins') || '[]');
        
        // Evitar duplicar visitas al mismo sitio en el historial simulado
        if (mockData.some((c) => Number(c.site_id) === Number(siteId))) {
          setLoading(false);
          throw new Error('Ya visitaste este sitio');
        }

        // Crear una réplica exacta del esquema de la tabla 'checkins' de Supabase
        const newCheckin = {
          id: Date.now(), // ID temporal numérico
          user_id: user?.id || 'mock-user-id', // Enlace al UID del usuario activo (si existe)
          site_id: Number(siteId), // ID del sitio histórico visitado
          site_name: siteName, // Nombre del sitio histórico
          photo_url: photoUrl, // Foto (opcional)
          qr_validated: qrValidated, // Si la visita fue por escaneo de QR
          points_earned: qrValidated ? 15 : 10, // Sumatoria de puntos (bonificación especial por QR)
          created_at: new Date().toISOString() // Estampa de tiempo estándar ISO
        };

        // Guardar el registro en el inicio del arreglo para mantener el orden cronológico descendente
        const updatedData = [newCheckin, ...mockData];
        localStorage.setItem('mock_checkins', JSON.stringify(updatedData));
        setCheckins(updatedData);
        setLoading(false);
        console.log('Mock check-in registered in LocalStorage:', newCheckin);
        return newCheckin;
      }

      if (!user) {
        throw new Error('Debes iniciar sesión para hacer check-in');
      }

      // Evitar duplicidades de check-ins en el mismo sitio
      if (hasVisited(siteId)) {
        throw new Error('Ya visitaste este sitio');
      }

      setLoading(true);
      setError(null);

      try {
        console.log('Supabase checkin insert starting for siteId:', siteId, 'siteName:', siteName);
        const { data, error } = await supabase
          .from('checkins')
          .insert({
            user_id: user.id,
            site_id: siteId,
            site_name: siteName,
            photo_url: photoUrl,
            qr_validated: qrValidated,
            points_earned: qrValidated ? 15 : 10, // Bonificación especial por QR
          })
          .select()
          .single();

        if (error) {
          console.error('Supabase checkin error returned:', error);
          throw error;
        }

        console.log('Supabase checkin success data returned:', data);

        // Añadir el nuevo check-in al inicio del estado local
        setCheckins((prev) => [data, ...prev]);
        
        return data;
      } catch (err) {
        console.error('Error al registrar check-in:', err);
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [user, hasVisited, useMockDB]
  );

  return {
    checkins,
    visitedSiteIds,
    loading,
    error,
    checkin,
    hasVisited,
    refetch: fetchCheckins,
  };
};

export default useCheckins;
