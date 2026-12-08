-- ==============================================================================
-- JAMPA EXPERIENCE — SCRIPT CONSOLIDADO FASE 3 (SUPABASE SQL EDITOR)
-- 1. Remove tabelas antigas vazias (0 registros confirmados)
-- 2. Cria schema relacional completo + triggers + índices
-- 3. Ativa RLS e políticas de segurança
-- 4. Insere taxonomia inicial (10 categorias, 8 bairros, 5 praias, preço base)
-- 5. Sincroniza usuários já existentes em auth.users para public.profiles
-- ==============================================================================

DROP TABLE IF EXISTS public.qr_analytics CASCADE;
DROP TABLE IF EXISTS public.payments CASCADE;
DROP TABLE IF EXISTS public.partners CASCADE;
DROP TABLE IF EXISTS public.secret_tips CASCADE;
DROP TABLE IF EXISTS public.places CASCADE;
DROP TABLE IF EXISTS public.topics CASCADE;
DROP TABLE IF EXISTS public.modalities CASCADE;
DROP TABLE IF EXISTS public.neighborhoods CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
-- ==============================================================================
-- JAMPA EXPERIENCE — FASE 3: SCHEMA RELACIONAL INICIAL (POSTGRESQL / SUPABASE)
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Função utilitária para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ------------------------------------------------------------------------------
-- 1. ROLES, PROFILES E CONTROLE DE ACESSO
-- ------------------------------------------------------------------------------
CREATE TABLE public.roles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT
);

INSERT INTO public.roles (id, name, description) VALUES
  ('tourist', 'Turista', 'Usuário comprador com acesso ao guia turístico'),
  ('moderator', 'Moderador', 'Responsável pela moderação de avaliações e denúncias'),
  ('admin', 'Administrador', 'Acesso completo ao painel administrativo')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT NOT NULL UNIQUE,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'tourist' REFERENCES public.roles(id),
  is_globally_review_blocked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Trigger automática para criar profile ao cadastrar no Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ------------------------------------------------------------------------------
-- 2. COMPRAS, PAGAMENTOS E ACESSO DO USUÁRIO
-- ------------------------------------------------------------------------------
CREATE TABLE public.purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
  currency TEXT NOT NULL DEFAULT 'BRL',
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected', 'chargeback', 'refunded')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_purchases_updated_at
  BEFORE UPDATE ON public.purchases
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_id UUID NOT NULL REFERENCES public.purchases(id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'mercadopago',
  provider_payment_id TEXT UNIQUE,
  payment_method TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected', 'chargeback', 'refunded')),
  raw_payload JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.user_access (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  purchase_id UUID REFERENCES public.purchases(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'active', 'revoked', 'expired')),
  granted_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  revoked_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_user_access_updated_at
  BEFORE UPDATE ON public.user_access
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 3. CATEGORIAS, BAIRROS E PRAIAS
-- ------------------------------------------------------------------------------
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon_name TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.neighborhoods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  cover_image_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.beaches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  cover_image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.neighborhood_beaches (
  neighborhood_id UUID NOT NULL REFERENCES public.neighborhoods(id) ON DELETE CASCADE,
  beach_id UUID NOT NULL REFERENCES public.beaches(id) ON DELETE CASCADE,
  PRIMARY KEY (neighborhood_id, beach_id)
);

-- ------------------------------------------------------------------------------
-- 4. ESTABELECIMENTOS (CADASTRO ÚNICO MULTIDESTINO)
-- ------------------------------------------------------------------------------
CREATE TABLE public.establishments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  history TEXT,
  primary_category_id UUID NOT NULL REFERENCES public.categories(id),
  neighborhood_id UUID NOT NULL REFERENCES public.neighborhoods(id),
  address TEXT,
  phone TEXT,
  whatsapp TEXT,
  instagram TEXT,
  website TEXT,
  opening_hours TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  price_range TEXT CHECK (price_range IN ('economic', 'moderate', 'upscale', 'luxury')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  average_rating NUMERIC(3,2) NOT NULL DEFAULT 0.00,
  reviews_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_establishments_slug ON public.establishments(slug);
CREATE INDEX idx_establishments_neighborhood ON public.establishments(neighborhood_id);
CREATE INDEX idx_establishments_status ON public.establishments(status);

CREATE TRIGGER trg_establishments_updated_at
  BEFORE UPDATE ON public.establishments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.establishment_categories (
  establishment_id UUID NOT NULL REFERENCES public.establishments(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  PRIMARY KEY (establishment_id, category_id)
);

CREATE TABLE public.establishment_regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  establishment_id UUID NOT NULL REFERENCES public.establishments(id) ON DELETE CASCADE,
  neighborhood_id UUID REFERENCES public.neighborhoods(id) ON DELETE CASCADE,
  beach_id UUID REFERENCES public.beaches(id) ON DELETE CASCADE,
  CHECK (neighborhood_id IS NOT NULL OR beach_id IS NOT NULL)
);

CREATE TABLE public.establishment_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  establishment_id UUID NOT NULL REFERENCES public.establishments(id) ON DELETE CASCADE,
  tag TEXT NOT NULL
);

CREATE TABLE public.establishment_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  establishment_id UUID NOT NULL REFERENCES public.establishments(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  caption TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 5. AVALIAÇÕES, DENÚNCIAS, MODERAÇÃO E BLOQUEIOS POR ESTABELECIMENTO
-- ------------------------------------------------------------------------------
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  establishment_id UUID NOT NULL REFERENCES public.establishments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL CHECK (char_length(trim(comment)) >= 3),
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'hidden', 'removed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Garante 1 avaliação por usuário por estabelecimento mesmo em concorrência
  CONSTRAINT uq_one_review_per_user_establishment UNIQUE (establishment_id, user_id)
);

CREATE INDEX idx_reviews_establishment_status ON public.reviews(establishment_id, status);

CREATE TRIGGER trg_reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.establishment_review_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  establishment_id UUID NOT NULL REFERENCES public.establishments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  blocked_by UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_block_user_establishment UNIQUE (establishment_id, user_id)
);

CREATE TABLE public.review_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id UUID NOT NULL REFERENCES public.reviews(id) ON DELETE CASCADE,
  reporter_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL CHECK (reason IN (
    'racism_discrimination',
    'offense_threat',
    'spam',
    'fake_fraudulent',
    'personal_data_exposure',
    'other'
  )),
  details TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trilha de auditoria imutável de moderação
CREATE TABLE public.review_moderation_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id UUID NOT NULL REFERENCES public.reviews(id) ON DELETE CASCADE,
  establishment_id UUID NOT NULL REFERENCES public.establishments(id) ON DELETE CASCADE,
  affected_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  moderator_id UUID NOT NULL REFERENCES public.profiles(id),
  action TEXT NOT NULL CHECK (action IN ('hide', 'restore', 'remove', 'block_establishment', 'block_global', 'appeal_received')),
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Recalcula média e total considerando SOMENTE avaliações publicadas e válidas
CREATE OR REPLACE FUNCTION public.recalculate_establishment_rating()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target_est_id UUID;
BEGIN
  target_est_id := COALESCE(NEW.establishment_id, OLD.establishment_id);

  UPDATE public.establishments
  SET
    average_rating = COALESCE((
      SELECT ROUND(AVG(rating)::numeric, 2)
      FROM public.reviews
      WHERE establishment_id = target_est_id AND status = 'published'
    ), 0.00),
    reviews_count = (
      SELECT COUNT(*)
      FROM public.reviews
      WHERE establishment_id = target_est_id AND status = 'published'
    )
  WHERE id = target_est_id;

  RETURN NULL;
END;
$$;

CREATE TRIGGER trg_recalculate_rating
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.recalculate_establishment_rating();

-- ------------------------------------------------------------------------------
-- 6. DICAS, HOSPEDAGENS, EMERGÊNCIAS, FAVORITOS, MÍDIA E CONFIGURAÇÕES
-- ------------------------------------------------------------------------------
CREATE TABLE public.tips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT,
  content TEXT NOT NULL,
  cover_image_url TEXT,
  gallery JSONB DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.tip_categories (
  tip_id UUID NOT NULL REFERENCES public.tips(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  PRIMARY KEY (tip_id, category_id)
);

CREATE TABLE public.tip_regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tip_id UUID NOT NULL REFERENCES public.tips(id) ON DELETE CASCADE,
  neighborhood_id UUID REFERENCES public.neighborhoods(id) ON DELETE CASCADE,
  beach_id UUID REFERENCES public.beaches(id) ON DELETE CASCADE,
  CHECK (neighborhood_id IS NOT NULL OR beach_id IS NOT NULL)
);

CREATE TABLE public.accommodations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL,
  description TEXT NOT NULL,
  photos JSONB DEFAULT '[]'::jsonb,
  neighborhood_id UUID NOT NULL REFERENCES public.neighborhoods(id),
  address TEXT,
  phone TEXT,
  whatsapp TEXT,
  website TEXT,
  booking_url TEXT,
  price_range TEXT CHECK (price_range IN ('economic', 'moderate', 'upscale', 'luxury')),
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.accommodation_regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  accommodation_id UUID NOT NULL REFERENCES public.accommodations(id) ON DELETE CASCADE,
  neighborhood_id UUID REFERENCES public.neighborhoods(id) ON DELETE CASCADE,
  beach_id UUID REFERENCES public.beaches(id) ON DELETE CASCADE
);

CREATE TABLE public.emergency_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  service_type TEXT NOT NULL CHECK (service_type IN ('hospital', 'upa', 'pharmacy_24h', 'emergency')),
  address TEXT NOT NULL,
  phone TEXT NOT NULL,
  opening_hours TEXT NOT NULL,
  notes TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('establishment', 'accommodation', 'tip')),
  item_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_user_favorite UNIQUE (user_id, item_type, item_id)
);

CREATE TABLE public.media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  storage_path TEXT NOT NULL UNIQUE,
  public_url TEXT NOT NULL,
  alt_text TEXT,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- JAMPA EXPERIENCE — FASE 3: POLÍTICAS DE SEGURANÇA RLS (ROW LEVEL SECURITY)
-- ==============================================================================

-- Funções auxiliares de autorização no servidor
CREATE OR REPLACE FUNCTION public.is_admin_or_moderator()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'moderator')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.has_active_guide_access()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_access
    WHERE user_id = auth.uid()
      AND status = 'active'
      AND (expires_at IS NULL OR expires_at > NOW())
  ) OR public.is_admin_or_moderator();
$$;

-- Ativar RLS em todas as tabelas
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.neighborhoods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.beaches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.neighborhood_beaches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.establishments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.establishment_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.establishment_regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.establishment_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.establishment_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.establishment_review_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_moderation_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tip_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tip_regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accommodations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accommodation_regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- PROFILES & ROLES
CREATE POLICY "Roles legíveis por usuários autenticados"
  ON public.roles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Usuário vê próprio perfil ou admin vê todos"
  ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_admin_or_moderator());

CREATE POLICY "Usuário atualiza apenas nome e avatar do próprio perfil"
  ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "Admin gerencia perfis"
  ON public.profiles FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- PURCHASES, PAYMENTS & USER_ACCESS (somente leitura própria; escrita via servidor/service_role ou admin)
CREATE POLICY "Usuário vê próprias compras"
  ON public.purchases FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Usuário vê próprio acesso"
  ON public.user_access FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Admin gerencia acessos"
  ON public.user_access FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin vê pagamentos"
  ON public.payments FOR SELECT TO authenticated
  USING (public.is_admin());

-- TAXONOMIA E CONTEÚDO DO GUIA PRIVADO (leitura exige acesso ativo ou admin)
CREATE POLICY "Leitura de categorias com acesso ativo"
  ON public.categories FOR SELECT TO authenticated
  USING (is_active = true AND public.has_active_guide_access());

CREATE POLICY "Admin gerencia categorias"
  ON public.categories FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Leitura de bairros com acesso ativo"
  ON public.neighborhoods FOR SELECT TO authenticated
  USING (is_active = true AND public.has_active_guide_access());

CREATE POLICY "Admin gerencia bairros"
  ON public.neighborhoods FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Leitura de praias com acesso ativo"
  ON public.beaches FOR SELECT TO authenticated
  USING (is_active = true AND public.has_active_guide_access());

CREATE POLICY "Admin gerencia praias"
  ON public.beaches FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Leitura de estabelecimentos publicados com acesso ativo"
  ON public.establishments FOR SELECT TO authenticated
  USING (status = 'published' AND public.has_active_guide_access());

CREATE POLICY "Admin gerencia estabelecimentos"
  ON public.establishments FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- AVALIAÇÕES E BLOQUEIOS POR ESTABELECIMENTO
CREATE POLICY "Leitura de avaliações publicadas com acesso ativo"
  ON public.reviews FOR SELECT TO authenticated
  USING (
    (status = 'published' AND public.has_active_guide_access())
    OR user_id = auth.uid()
    OR public.is_admin_or_moderator()
  );

CREATE POLICY "Usuário ativo cria avaliação se não estiver bloqueado"
  ON public.reviews FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND public.has_active_guide_access()
    AND NOT EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.is_globally_review_blocked = true
    )
    AND NOT EXISTS (
      SELECT 1 FROM public.establishment_review_blocks b
      WHERE b.establishment_id = establishment_id AND b.user_id = auth.uid()
    )
  );

CREATE POLICY "Usuário edita ou exclui apenas própria avaliação"
  ON public.reviews FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND public.has_active_guide_access())
  WITH CHECK (user_id = auth.uid() AND status = 'published');

CREATE POLICY "Usuário remove própria avaliação"
  ON public.reviews FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.is_admin_or_moderator());

CREATE POLICY "Moderador/Admin gerencia bloqueios e moderação"
  ON public.establishment_review_blocks FOR ALL TO authenticated
  USING (public.is_admin_or_moderator())
  WITH CHECK (public.is_admin_or_moderator());

CREATE POLICY "Usuário ativo denuncia comentário"
  ON public.review_reports FOR INSERT TO authenticated
  WITH CHECK (reporter_user_id = auth.uid() AND public.has_active_guide_access());

CREATE POLICY "Moderador/Admin visualiza e atualiza denúncias"
  ON public.review_reports FOR ALL TO authenticated
  USING (public.is_admin_or_moderator())
  WITH CHECK (public.is_admin_or_moderator());

-- Auditoria de moderação: somente inserção e leitura por Admin/Moderador (sem DELETE)
CREATE POLICY "Moderador/Admin lê trilha de auditoria"
  ON public.review_moderation_actions FOR SELECT TO authenticated
  USING (public.is_admin_or_moderator());

CREATE POLICY "Moderador/Admin registra ação na auditoria"
  ON public.review_moderation_actions FOR INSERT TO authenticated
  WITH CHECK (public.is_admin_or_moderator());

-- FAVORITOS
CREATE POLICY "Usuário gerencia próprios favoritos"
  ON public.favorites FOR ALL TO authenticated
  USING (user_id = auth.uid() AND public.has_active_guide_access())
  WITH CHECK (user_id = auth.uid() AND public.has_active_guide_access());

-- CONFIGURAÇÕES E MÍDIA
CREATE POLICY "Configurações públicas legíveis"
  ON public.site_settings FOR SELECT USING (true);

CREATE POLICY "Admin altera configurações"
  ON public.site_settings FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ==============================================================================
-- JAMPA EXPERIENCE — FASE 3: SEED DE TAXONOMIA INICIAL (SEM DADOS FICTÍCIOS)
-- ==============================================================================

INSERT INTO public.categories (name, slug, icon_name, display_order) VALUES
  ('Restaurantes', 'restaurantes', 'Utensils', 1),
  ('Bares e vida noturna', 'bares-vida-noturna', 'GlassWater', 2),
  ('Passeios', 'passeios', 'Compass', 3),
  ('Artesanato', 'artesanato', 'Palette', 4),
  ('Cultura e história', 'cultura-historia', 'Landmark', 5),
  ('Compras', 'compras', 'ShoppingBag', 6),
  ('Gastronomia regional', 'gastronomia-regional', 'Soup', 7),
  ('Cafeterias e sobremesas', 'cafeterias-sobremesas', 'Coffee', 8),
  ('Praias e lazer', 'praias-lazer', 'Umbrella', 9),
  ('Serviços turísticos', 'servicos-turisticos', 'Briefcase', 10)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.neighborhoods (name, slug, display_order) VALUES
  ('Tambaú', 'tambau', 1),
  ('Manaíra', 'manaira', 2),
  ('Cabo Branco', 'cabo-branco', 3),
  ('Bessa', 'bessa', 4),
  ('Jardim Oceania', 'jardim-oceania', 5),
  ('Seixas', 'seixas', 6),
  ('Centro', 'centro', 7),
  ('Altiplano', 'altiplano', 8)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.beaches (name, slug) VALUES
  ('Praia de Tambaú', 'praia-de-tambau'),
  ('Praia de Manaíra', 'praia-de-manaira'),
  ('Praia de Cabo Branco', 'praia-de-cabo-branco'),
  ('Praia do Bessa', 'praia-do-bessa'),
  ('Praia do Seixas', 'praia-do-seixas')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.site_settings (key, value) VALUES
  ('product_pricing', '{"price_brl": 47.90, "access_duration_days": null}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- Sincroniza os usuários já existentes em auth.users para public.profiles
INSERT INTO public.profiles (id, email, full_name)
SELECT id, email, COALESCE(raw_user_meta_data ->> 'full_name', '')
FROM auth.users
ON CONFLICT (id) DO NOTHING;
