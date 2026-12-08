-- ==============================================================================
-- JAMPA EXPERIENCE — FASE 5/6/7: POLÍTICAS RLS PARA TABELAS DO GUIA E ADMIN
-- ==============================================================================

-- 1. Tabelas associativas de estabelecimentos e bairros
CREATE POLICY "Leitura de neighborhood_beaches com acesso ativo"
  ON public.neighborhood_beaches FOR SELECT TO authenticated
  USING (public.has_active_guide_access());

CREATE POLICY "Admin gerencia neighborhood_beaches"
  ON public.neighborhood_beaches FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Leitura de establishment_categories com acesso ativo"
  ON public.establishment_categories FOR SELECT TO authenticated
  USING (public.has_active_guide_access());

CREATE POLICY "Admin gerencia establishment_categories"
  ON public.establishment_categories FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Leitura de establishment_regions com acesso ativo"
  ON public.establishment_regions FOR SELECT TO authenticated
  USING (public.has_active_guide_access());

CREATE POLICY "Admin gerencia establishment_regions"
  ON public.establishment_regions FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Leitura de establishment_tags com acesso ativo"
  ON public.establishment_tags FOR SELECT TO authenticated
  USING (public.has_active_guide_access());

CREATE POLICY "Admin gerencia establishment_tags"
  ON public.establishment_tags FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Leitura de establishment_photos com acesso ativo"
  ON public.establishment_photos FOR SELECT TO authenticated
  USING (public.has_active_guide_access());

CREATE POLICY "Admin gerencia establishment_photos"
  ON public.establishment_photos FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 2. Dicas, Hospedagens, Emergências e Mídia
CREATE POLICY "Leitura de dicas publicadas com acesso ativo"
  ON public.tips FOR SELECT TO authenticated
  USING ((status = 'published' AND public.has_active_guide_access()) OR public.is_admin());

CREATE POLICY "Admin gerencia dicas"
  ON public.tips FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Leitura de tip_categories com acesso ativo"
  ON public.tip_categories FOR SELECT TO authenticated
  USING (public.has_active_guide_access());

CREATE POLICY "Admin gerencia tip_categories"
  ON public.tip_categories FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Leitura de tip_regions com acesso ativo"
  ON public.tip_regions FOR SELECT TO authenticated
  USING (public.has_active_guide_access());

CREATE POLICY "Admin gerencia tip_regions"
  ON public.tip_regions FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Leitura de hospedagens publicadas com acesso ativo"
  ON public.accommodations FOR SELECT TO authenticated
  USING ((status = 'published' AND public.has_active_guide_access()) OR public.is_admin());

CREATE POLICY "Admin gerencia hospedagens"
  ON public.accommodations FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Leitura de accommodation_regions com acesso ativo"
  ON public.accommodation_regions FOR SELECT TO authenticated
  USING (public.has_active_guide_access());

CREATE POLICY "Admin gerencia accommodation_regions"
  ON public.accommodation_regions FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Leitura de emergências ativas com acesso ativo"
  ON public.emergency_services FOR SELECT TO authenticated
  USING ((is_active = true AND public.has_active_guide_access()) OR public.is_admin());

CREATE POLICY "Admin gerencia emergências"
  ON public.emergency_services FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Leitura de mídia com acesso ativo"
  ON public.media FOR SELECT TO authenticated
  USING (public.has_active_guide_access());

CREATE POLICY "Admin gerencia mídia"
  ON public.media FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
