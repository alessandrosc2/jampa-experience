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
