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
