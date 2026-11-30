-- Segurança da tabela "processes"
--
-- A chave "anon" do Supabase fica pública no JavaScript do site (e neste
-- repositório público). Sem RLS, qualquer pessoa com essa chave consegue
-- LER, ALTERAR e APAGAR todos os processos direto pela API REST, sem login.
-- Esta migration garante que só usuários autenticados acessem a tabela.
--
-- Como aplicar: Supabase Dashboard > SQL Editor > colar e executar
-- (ou `supabase db push` se usar a CLI).
--
-- IMPORTANTE: desative também o cadastro público em
-- Authentication > Sign In / Providers > "Allow new users to sign up".
-- Caso contrário, qualquer pessoa pode criar uma conta pela API e passar a
-- ser "authenticated".

-- 1) Liga o RLS (sem policy = ninguém acessa) e força até para o dono da tabela
alter table public.processes enable row level security;
alter table public.processes force row level security;

-- 2) Visitantes anônimos não têm nenhum privilégio
revoke all on table public.processes from anon;
grant select, insert, update, delete on table public.processes to authenticated;

-- 3) Policies: apenas usuários logados
drop policy if exists "processes_select_authenticated" on public.processes;
drop policy if exists "processes_insert_authenticated" on public.processes;
drop policy if exists "processes_update_authenticated" on public.processes;
drop policy if exists "processes_delete_authenticated" on public.processes;

create policy "processes_select_authenticated"
  on public.processes for select
  to authenticated
  using (true);

create policy "processes_insert_authenticated"
  on public.processes for insert
  to authenticated
  with check (true);

create policy "processes_update_authenticated"
  on public.processes for update
  to authenticated
  using (true)
  with check (true);

create policy "processes_delete_authenticated"
  on public.processes for delete
  to authenticated
  using (true);

-- 4) Validação no servidor (o frontend pode ser burlado).
--    NOT VALID: vale para novos INSERT/UPDATE sem quebrar linhas antigas.
alter table public.processes drop constraint if exists processes_status_check;
alter table public.processes add constraint processes_status_check
  check (status in ('pendente', 'concluido', 'atrasado')) not valid;

alter table public.processes drop constraint if exists processes_lengths_check;
alter table public.processes add constraint processes_lengths_check
  check (
    char_length(name) between 1 and 200
    and char_length(coalesce(responsible, '')) <= 120
    and char_length(coalesce(observations, '')) <= 5000
    and char_length(protocol) <= 64
  ) not valid;
