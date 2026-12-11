-- 바이트링 아레나 클라우드 세이브 테이블
-- Supabase 대시보드 > SQL Editor 에 붙여 넣고 Run 하세요. 한 번만 하면 됩니다.
create table if not exists public.saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.saves enable row level security;
drop policy if exists "own save read" on public.saves;
drop policy if exists "own save insert" on public.saves;
drop policy if exists "own save update" on public.saves;
create policy "own save read"   on public.saves for select using (auth.uid() = user_id);
create policy "own save insert" on public.saves for insert with check (auth.uid() = user_id);
create policy "own save update" on public.saves for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 로그인한 사용자가 이 테이블을 읽고 쓸 수 있게 권한을 줍니다 (Data API 노출)
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.saves to authenticated;
-- API가 새 테이블을 바로 알아보도록 스키마 캐시를 새로고칩니다
notify pgrst, 'reload schema';
