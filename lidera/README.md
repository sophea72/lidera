# LIDERA

Web app para rede de líderes e coordenadores: cadastro por link de indicação, dashboard com mapa em tempo real (Manaus), CRM (aniversariantes e mensagens) e gamificação (badges e ranks).

## Stack

- **Next.js 15** (App Router) + TypeScript + Tailwind CSS
- **Supabase**: Auth, Database, Realtime, RLS
- **Google Maps**: Geocoding (server), Map (client)
- **react-hook-form + zod**: formulários e validação

## Setup

### 1. Dependências

```bash
cd lidera
npm install
```

Se o login não abrir a página `/app` ou houver erros estranhos, faça uma instalação limpa (versões travadas: Next 15.3.6, @supabase/ssr 0.8.0):

```bash
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json
npm install
```

Detalhes do fluxo de auth em `docs/AUTH_FLOW.md`.

### 2. Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha:

- `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`: do painel Supabase
- `SUPABASE_SERVICE_ROLE_KEY`: apenas no servidor (signup, ref/resolve, geocode)
- `GOOGLE_MAPS_API_KEY`: Geocoding + Maps (restrinja por domínio e APIs)
- `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`: mesmo valor (ou chave separada só para Maps no cliente)
- Opcional: `RESEND_API_KEY` e `RESEND_FROM` para envio real de e-mails em massa

### 3. Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. No SQL Editor, execute na ordem:
   - `supabase/migrations/001_schema.sql`
   - `supabase/migrations/002_rls.sql`
   - `supabase/migrations/003_badges_award.sql`
3. Em **Database > Replication**, habilite replicação em tempo real para a tabela `profiles` (para o mapa atualizar sem F5).
4. Em Authentication > Providers, habilite **Email** (e confirme e-mail se quiser).
5. **Seed (dados de demonstração)** — opcional:
   ```bash
   npm run seed
   ```
   Cria usuários de teste (admin, coordenador, 2 líderes, 4 membros) e links de indicação `LID1` e `LID2`. Senha de todos: **Demo123!**  
   Ou crie o primeiro admin manualmente:
   - Cadastre-se pela aplicação em `/cadastro` (sem ref).
   - No Supabase SQL Editor:  
     `UPDATE profiles SET role = 'admin' WHERE email = 'seu@email.com';`

### 4. Rodar

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Fluxos principais

- **Cadastro com indicação**: `/cadastro?ref=CODE` → API `/api/ref/resolve` valida o código → formulário envia para `/api/signup` com `lider_id` e `coordenador_id` (herdado no DB por trigger).
- **Mapa**: página `/app/mapa` carrega perfis com lat/lng e inscreve em Realtime; pins atualizam sem F5.
- **CRM**: `/app/crm/aniversariantes` lista aniversariantes do dia com link WhatsApp e e-mail; `/app/mensagens` (admin) envia e-mail por zona e registra em `messages`.
- **Gamificação**: contadores em `profiles` (cadastros_diretos, lideres_ativos_na_base, rede_total) atualizados por triggers; badges atribuídos em `003_badges_award.sql` ao atingir 50 diretos (Líder Master) ou 20 líderes (Coordenador Master).

## Segurança

- RLS ativo em todas as tabelas; políticas por papel (admin, coordenador, líder, membro).
- Chave de serviço Supabase **nunca** no cliente; usada só em rotas de API (signup, ref/resolve, geocode).
- Restrinja a chave do Google por referrer e use apenas as APIs necessárias.

## Estrutura de pastas (resumo)

- `src/app`: rotas (login, cadastro, app/*, api/*)
- `src/lib`: Supabase client (browser/server), auth helpers, CPF
- `src/types`: tipos (Profile, etc.)
- `supabase/migrations`: schema, RLS, triggers e badges

## Deploy (Vercel)

1. Conecte o repositório e configure as env vars.
2. Defina `NEXT_PUBLIC_SITE_URL` com a URL do app (ex: `https://lidera.vercel.app`) para redirects pós-logout.

---

Para um primeiro admin sem usar a interface: crie o usuário em Supabase Auth e insira/atualize o registro em `profiles` com `role = 'admin'`.
