# Arquitetura — Jampa Experience

## 1. Visão Geral
O **Jampa Experience** é uma plataforma turística web responsiva (Mobile-First) construída com **Next.js 16 (App Router)**, **React 19**, **TypeScript** e **Tailwind CSS v4**, conectada ao **Supabase** (PostgreSQL + Auth + RLS) e ao **Mercado Pago** (Pix, Cartão de Crédito e Webhooks).

## 2. Separação de Ambientes (Route Groups)
- **`(public)`**: Landing Page (`/`), Checkout (`/checkout`) e documentos legais (`/termos`, `/privacidade`, `/politica-de-moderacao`).
- **`(auth)`**: Login (`/login`), Cadastro (`/cadastro`), Recuperação de Senha (`/recuperar-senha`) e Callback SSR (`/auth/callback`).
- **`(private)`**: Guia Turístico Privado (`/guia`, `/guia/categorias/[slug]`, `/guia/bairros/[slug]`, `/guia/dicas`, `/guia/hospedagens`, `/guia/emergencia`) e Páginas Individuais dos Estabelecimentos (`/estabelecimentos/[slug]`), protegidos por sessão e `user_access`.
- **`(admin)`**: Painel Administrativo independente (`/admin` + 12 sub-rotas cobrindo os 13 módulos de gestão e moderação).

## 3. Banco de Dados & Segurança
- Schema relacional completo em `supabase/migrations/0001_initial_schema.sql` a `0004_rls_guide_tables.sql`.
- **Row Level Security (RLS)** ativado em todas as 27 tabelas.
- **Cadastro Único Multidestino:** estabelecimentos gravados 1 única vez e associados a múltiplas categorias (`establishment_categories`) e regiões/praias (`establishment_regions`).
- **Avaliações & Moderação:** constraint `UNIQUE (establishment_id, user_id)`, recálculo automático de média via trigger considerando apenas avaliações `published`, bloqueio específico por estabelecimento (`establishment_review_blocks`), bloqueio global opcional e trilha imutável de auditoria (`review_moderation_actions`).
- **Pagamentos:** chaves privadas exclusivas no servidor (`/api/checkout/create-preference` e `/api/webhooks/mercadopago`).

## 4. Status das Fases
Todas as **15 fases** do planejamento foram implementadas, verificadas em build (`npm run lint && npm run build`) e testadas em segurança e responsividade (`360px` a `1280px`).
