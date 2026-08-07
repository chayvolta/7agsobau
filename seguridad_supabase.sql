-- =====================================================================
-- SCRIPT DE SEGURIDAD GUBERNAMENTAL (POLÍTICAS RLS)
-- =====================================================================
-- Ejecuta este script en el editor SQL de tu panel de Supabase para
-- blindar por completo las tablas y evitar que los usuarios o hackers
-- puedan leer o modificar la información personal de otros.
-- =====================================================================

-- 1. Asegurar la tabla de Perfiles ('profiles')
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Regla: Permitir que los usuarios vean únicamente su propia información de perfil
CREATE POLICY "Permitir select de perfil propio" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Regla: Permitir que los usuarios creen únicamente su propio perfil (al registrarse)
CREATE POLICY "Permitir insert de perfil propio" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Regla: Permitir que los usuarios actualicen únicamente sus propios datos de perfil
CREATE POLICY "Permitir update de perfil propio" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Nota: No se definen políticas DELETE en 'profiles'.
-- Supabase bloquea DELETE por defecto cuando RLS está activo, protegiendo los perfiles de borrados.


-- 2. Asegurar la tabla de Visitas e Insignias ('checkins')
ALTER TABLE checkins ENABLE ROW LEVEL SECURITY;

-- Regla: Permitir que los usuarios consulten únicamente su propia bitácora de visitas
CREATE POLICY "Permitir select de checkins propios" ON checkins
  FOR SELECT USING (auth.uid() = user_id);

-- Regla: Permitir que los usuarios registren únicamente sus propias visitas
CREATE POLICY "Permitir insert de checkins propios" ON checkins
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Regla: Bloquear borrados y ediciones de visitas (una visita registrada es permanente)
-- (Al no definir políticas para UPDATE o DELETE, Supabase las bloquea por defecto)
