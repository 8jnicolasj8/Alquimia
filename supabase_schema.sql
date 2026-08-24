-- ========================================================
-- FIESTA ALQUIMIA - SUPABASE DATABASE SCHEMA SETUP
-- Copia y pega todo este script en el SQL Editor de Supabase
-- ========================================================

-- 1. Crear tabla para la configuración del CMS de la landing page
CREATE TABLE IF NOT EXISTS public.alquimia_cms_config (
  id TEXT PRIMARY KEY DEFAULT 'main_config',
  config JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Crear tabla para leads VIP / Entradas
CREATE TABLE IF NOT EXISTS public.vip_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  instagram TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Habilitar Row Level Security (RLS) en ambas tablas
ALTER TABLE public.alquimia_cms_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_leads ENABLE ROW LEVEL SECURITY;

-- 4. Crear políticas de acceso (Policies) para lectura y escritura pública/anon

-- Políticas para alquimia_cms_config
DROP POLICY IF EXISTS "Permitir lectura publica de config" ON public.alquimia_cms_config;
CREATE POLICY "Permitir lectura publica de config"
  ON public.alquimia_cms_config
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Permitir actualizacion publica de config" ON public.alquimia_cms_config;
CREATE POLICY "Permitir actualizacion publica de config"
  ON public.alquimia_cms_config
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Políticas para vip_leads
DROP POLICY IF EXISTS "Permitir insertar leads VIP publicamente" ON public.vip_leads;
CREATE POLICY "Permitir insertar leads VIP publicamente"
  ON public.vip_leads
  FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Permitir lectura publica de leads VIP" ON public.vip_leads;
CREATE POLICY "Permitir lectura publica de leads VIP"
  ON public.vip_leads
  FOR SELECT
  USING (true);

-- 5. Habilitar Realtime en la tabla de configuración para cambios instantáneos por WebSocket
ALTER PUBLICATION supabase_realtime ADD TABLE public.alquimia_cms_config;
