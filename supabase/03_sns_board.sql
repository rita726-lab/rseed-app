-- ============================================================
-- RSEED SNS掲示板（釣りタブ内・Q&Aスレッド式）
-- SupabaseのSQL Editorに全文貼り付けて Run してください。
-- 投稿/返信/通報/モデレーションはすべてサーバー側で検証（改ざん不能）
-- ============================================================

-- ---------- テーブル ----------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  username text not null,
  avatar text,
  category text not null check (category in ('question', 'chat', 'notice')),
  body text not null check (char_length(body) between 1 and 500),
  reply_count int not null default 0,
  report_count int not null default 0,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists posts_created_idx on public.posts (created_at desc);

create table if not exists public.post_replies (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id),
  username text not null,
  avatar text,
  body text not null check (char_length(body) between 1 and 300),
  report_count int not null default 0,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists post_replies_post_idx on public.post_replies (post_id, created_at);

create table if not exists public.post_reports (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('post', 'reply')),
  target_id uuid not null,
  reporter_id uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  unique (reporter_id, target_type, target_id)  -- 同じ人の二重通報を防止
);

-- 管理者（モデレーター）テーブル。りたのuidをメールから自動登録
create table if not exists public.app_admins (
  user_id uuid primary key references auth.users(id)
);
insert into public.app_admins (user_id)
select id from auth.users where email = 'rita.sunada26@gmail.com'
on conflict (user_id) do nothing;

-- ---------- RPC：管理者かどうか（管理UIの出し分け用） ----------
create or replace function public.am_i_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from app_admins where user_id = auth.uid())
$$;

-- ---------- RPC：投稿を作る ----------
create or replace function public.create_post(p_category text, p_body text)
returns json language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  u record;
  body_norm text := trim(coalesce(p_body, ''));
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if p_category not in ('question', 'chat', 'notice') then raise exception 'BAD_CATEGORY'; end if;
  if char_length(body_norm) < 1 or char_length(body_norm) > 500 then raise exception 'BAD_BODY'; end if;
  select * into u from users where id = uid;
  if not found or u.username is null or u.username = '' then raise exception 'NO_USERNAME'; end if;
  -- 「お知らせ」は管理者のみ投稿できる
  if p_category = 'notice' and not exists (select 1 from app_admins where user_id = uid) then
    raise exception 'NOT_ADMIN';
  end if;
  insert into posts (user_id, username, avatar, category, body)
  values (uid, u.username, u.avatar, p_category, body_norm);
  return json_build_object('ok', true);
end $$;

-- ---------- RPC：返信を作る ----------
create or replace function public.create_reply(p_post_id uuid, p_body text)
returns json language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  u record;
  body_norm text := trim(coalesce(p_body, ''));
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if char_length(body_norm) < 1 or char_length(body_norm) > 300 then raise exception 'BAD_BODY'; end if;
  select * into u from users where id = uid;
  if not found or u.username is null or u.username = '' then raise exception 'NO_USERNAME'; end if;
  perform 1 from posts where id = p_post_id and hidden = false;
  if not found then raise exception 'POST_NOT_FOUND'; end if;
  insert into post_replies (post_id, user_id, username, avatar, body)
  values (p_post_id, uid, u.username, u.avatar, body_norm);
  update posts set reply_count = reply_count + 1 where id = p_post_id;
  return json_build_object('ok', true);
end $$;

-- ---------- RPC：通報（3件たまると自動で非表示） ----------
create or replace function public.report_content(p_target_type text, p_target_id uuid)
returns json language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  owner uuid;
  cnt int;
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if p_target_type not in ('post', 'reply') then raise exception 'BAD_TYPE'; end if;
  if p_target_type = 'post' then
    select user_id into owner from posts where id = p_target_id;
  else
    select user_id into owner from post_replies where id = p_target_id;
  end if;
  if owner is null then raise exception 'NOT_FOUND'; end if;
  if owner = uid then raise exception 'SELF_REPORT'; end if; -- 自分の投稿は通報できない
  begin
    insert into post_reports (target_type, target_id, reporter_id)
    values (p_target_type, p_target_id, uid);
  exception when unique_violation then
    raise exception 'ALREADY_REPORTED';
  end;
  -- 通報3件で自動非表示（しきい値はここで調整可能）
  if p_target_type = 'post' then
    update posts set report_count = report_count + 1,
      hidden = hidden or (report_count + 1 >= 3)
      where id = p_target_id returning report_count into cnt;
  else
    update post_replies set report_count = report_count + 1,
      hidden = hidden or (report_count + 1 >= 3)
      where id = p_target_id returning report_count into cnt;
  end if;
  return json_build_object('reported', true, 'count', cnt);
end $$;

-- ---------- RPC：モデレーション（管理者のみ・非表示/復活） ----------
create or replace function public.moderate_content(p_target_type text, p_target_id uuid, p_hidden boolean)
returns json language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if not exists (select 1 from app_admins where user_id = uid) then raise exception 'NOT_ADMIN'; end if;
  if p_target_type = 'post' then
    update posts set hidden = p_hidden where id = p_target_id;
  elsif p_target_type = 'reply' then
    update post_replies set hidden = p_hidden where id = p_target_id;
  else
    raise exception 'BAD_TYPE';
  end if;
  return json_build_object('ok', true);
end $$;

-- ---------- RLS：読みは「非表示以外」だけ公開、書き込みはRPC経由のみ ----------
alter table public.posts enable row level security;
alter table public.post_replies enable row level security;
alter table public.post_reports enable row level security;
alter table public.app_admins enable row level security;

drop policy if exists posts_select_visible on public.posts;
create policy posts_select_visible on public.posts for select using (hidden = false);
drop policy if exists replies_select_visible on public.post_replies;
create policy replies_select_visible on public.post_replies for select using (hidden = false);

revoke insert, update, delete on public.posts from anon, authenticated;
revoke insert, update, delete on public.post_replies from anon, authenticated;
revoke all on public.post_reports from anon, authenticated;
revoke all on public.app_admins from anon, authenticated;

-- 完了。アプリ側の「💬 SNS」ビューから利用します。
