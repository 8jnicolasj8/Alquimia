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
-- (IF NOT EXISTS guard: evita error si la tabla ya está en la publicación)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND tablename = 'alquimia_cms_config'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.alquimia_cms_config;
  END IF;
END $$;

-- ========================================================
-- 6. CREAR BUCKET DE STORAGE PARA ARCHIVOS MULTIMEDIA
-- ========================================================
-- NOTA: Esto se ejecuta desde el SQL Editor también.
-- Crea el bucket público 'alquimia-media' para almacenar imágenes y videos.

INSERT INTO storage.buckets (id, name, public)
VALUES ('alquimia-media', 'alquimia-media', true)
ON CONFLICT (id) DO NOTHING;

-- Política: Permitir subir archivos públicamente (anon upload)
DROP POLICY IF EXISTS "Permitir upload publico al bucket alquimia-media" ON storage.objects;
CREATE POLICY "Permitir upload publico al bucket alquimia-media"
  ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'alquimia-media');

-- Política: Permitir lectura pública de archivos del bucket
DROP POLICY IF EXISTS "Permitir lectura publica del bucket alquimia-media" ON storage.objects;
CREATE POLICY "Permitir lectura publica del bucket alquimia-media"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'alquimia-media');

-- Política: Permitir actualizar/reemplazar archivos públicamente
DROP POLICY IF EXISTS "Permitir update publico del bucket alquimia-media" ON storage.objects;
CREATE POLICY "Permitir update publico del bucket alquimia-media"
  ON storage.objects
  FOR UPDATE
  USING (bucket_id = 'alquimia-media')
  WITH CHECK (bucket_id = 'alquimia-media');

-- Política: Permitir eliminar archivos públicamente
DROP POLICY IF EXISTS "Permitir delete publico del bucket alquimia-media" ON storage.objects;
CREATE POLICY "Permitir delete publico del bucket alquimia-media"
  ON storage.objects
  FOR DELETE
  USING (bucket_id = 'alquimia-media');
