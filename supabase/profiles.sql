-- 바이트링 아레나 닉네임 테이블 (닉네임은 겹칠 수 없음)
-- Supabase 대시보드 > SQL Editor 에 붙여 넣고 Run 하세요. 한 번만 하면 됩니다.
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (nickname ~ '^[가-힣A-Za-z0-9_]{2,10}$'),
  created_at timestamptz not null default now()
);
-- 대소문자만 다른 닉네임도 같은 것으로 봅니다
create unique index if not exists profiles_nickname_uniq on public.profiles (lower(nickname));
alter table public.profiles enable row level security;
drop policy if exists "nick read" on public.profiles;
drop policy if exists "own nick insert" on public.profiles;
create policy "nick read" on public.profiles for select to authenticated using (true);
create policy "own nick insert" on public.profiles for insert to authenticated with check (auth.uid() = user_id);
grant usage on schema public to anon, authenticated;
grant select, insert on public.profiles to authenticated;
notify pgrst, 'reload schema';
