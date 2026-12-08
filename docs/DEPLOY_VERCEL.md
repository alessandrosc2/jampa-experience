# Guia de Deploy na Vercel — Jampa Experience

## 1. Pré-requisitos no Supabase
Certifique-se de que as migrations em `supabase/migrations/` foram aplicadas no projeto `likcbjgedhkisaxqdhwj`:
- `0001_initial_schema.sql` (tabelas, índices, constraints e triggers)
- `0002_rls_policies.sql` (políticas RLS principais)
- `0003_seed_taxonomy.sql` (10 categorias, 8 bairros, 5 praias e preço base)
- `0004_rls_guide_tables.sql` (políticas RLS para tabelas do guia, fotos, dicas, hospedagens e emergências)

---

## 2. Variáveis de Ambiente na Vercel
Em **Project Settings → Environment Variables**, configure (para **Production** e **Preview**):

| Variável | Visibilidade | Observação |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_APP_URL` | Pública | `https://www.jampaexperience.online` |
| `NEXT_PUBLIC_SUPABASE_URL` | Pública | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Pública | Chave pública (`anon`) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Privada (Servidor)** | Chave secreta (`sb_secret_...` / `service_role`) |
| `NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY` | Pública | Public Key de produção do Mercado Pago |
| `MERCADOPAGO_ACCESS_TOKEN` | **Privada (Servidor)** | Access Token de produção (`APP_USR-...`) |
| `MERCADOPAGO_WEBHOOK_SECRET` | **Privada (Servidor)** | Assinatura secreta de Webhooks |

> **Atenção:** Nunca exponha `SUPABASE_SERVICE_ROLE_KEY`, `MERCADOPAGO_ACCESS_TOKEN` ou `MERCADOPAGO_WEBHOOK_SECRET` com prefixo `NEXT_PUBLIC_`.

---

## 3. Configuração do Webhook no Mercado Pago
1. No painel do Mercado Pago Developers → **Webhooks**:
   - **URL de produção:** `https://www.jampaexperience.online/api/webhooks/mercadopago`
   - **Evento:** `Pagamentos (payments)`

---

## 4. Build Command na Vercel
- **Framework Preset:** `Next.js`
- **Root Directory:** raiz do repositório (`jampa-experience-platform`)
- **Build Command:** `npm run build`
- **Install Command:** `npm install`

---

## 5. Checklist Pós-Deploy
1. Acessar `https://www.jampaexperience.online` e validar Landing Page, `/termos`, `/privacidade` e `/politica-de-moderacao`.
2. Testar `/login` e `/cadastro`.
3. Validar redirecionamento de `/guia` e `/admin` quando deslogado.
4. Testar criação de preferência no `/checkout` com um usuário sem acesso ativo.
5. Conferir logs do Webhook no Mercado Pago após pagamento Pix/Cartão real.
