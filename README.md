# Jampa Experience — Seu Guia Turístico Premium

Plataforma turística premium de João Pessoa/PB construída com **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Supabase** (PostgreSQL + Auth + RLS) e **Mercado Pago**.

---

## Ambientes da Plataforma

- **`/`** — Landing Page Pública de Vendas (R$ 47,90), FAQ e documentos LGPD (`/termos`, `/privacidade`, `/politica-de-moderacao`).
- **`/checkout`** — Checkout autenticado integrado à API de preferências do Mercado Pago (Pix + Cartão) e Webhook (`/api/webhooks/mercadopago`).
- **`/login`, `/cadastro`, `/recuperar-senha`** — Autenticação isolada via Supabase Auth.
- **`/guia`** — Guia Turístico Privado protegido por sessão e `user_access`:
  - `/guia/categorias/[slug]`
  - `/guia/bairros/[slug]`
  - `/estabelecimentos/[slug]` (galeria ampliável, mapa, Como Chegar, favoritos, compartilhamento e avaliações com denúncia)
  - `/guia/dicas`, `/guia/hospedagens`, `/guia/emergencia`
- **`/admin`** — Painel Administrativo independente (acesso exclusivo `admin` / `moderator`):
  - Dashboard (`/admin`)
  - Estabelecimentos — Cadastro Único Multidestino (`/admin/estabelecimentos`)
  - Categorias (`/admin/categorias`)
  - Bairros & Praias (`/admin/bairros`)
  - Dicas (`/admin/dicas`), Hospedagens (`/admin/hospedagens`), Emergências (`/admin/emergencias`)
  - Avaliações & Moderação com Trilha de Auditoria (`/admin/moderacao`)
  - Usuários & Acessos (`/admin/usuarios`)
  - Vendas & Pagamentos (`/admin/vendas`)
  - Biblioteca de Imagens (`/admin/midia`)
  - Configurações (`/admin/configuracoes`)

---

## Como Executar Localmente

```bash
cd jampa-experience-platform
npm install
cp .env.example .env.local
# Preencha .env.local com suas credenciais reais
npm run dev
```

Acesse `http://localhost:3000`.

---

## Documentação Adicional
- [Arquitetura do Sistema](docs/ARCHITECTURE.md)
- [Guia de Deploy na Vercel](docs/DEPLOY_VERCEL.md)
