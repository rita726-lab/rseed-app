-- ============================================================
-- RSEED 本番セキュリティ移行 ステップ1：サーバー側関数（RPC）
-- SupabaseのSQL Editorに全文貼り付けて Run してください。
-- ※この段階ではRLSはまだオンにしません（既存アプリはそのまま動きます）
-- ============================================================

-- ---------- 引換コードをサーバー側に隠すテーブル ----------
create table if not exists public.redeem_codes (
  code text primary key,          -- 大文字で登録
  reward numeric not null,        -- もらえるRSEED
  max_uses int,                   -- 先着人数（nullなら無制限）
  active boolean not null default true
);

insert into public.redeem_codes (code, reward, max_uses, active) values
  ('WELCOME', 1, null, true),
  ('RSEED2026', 5, null, true),
  ('RITATASEED1000!', 1000, 100, false)  -- 一時停止中（再開時に active=true へ）
on conflict (code) do update
  set reward = excluded.reward, max_uses = excluded.max_uses, active = excluded.active;

-- ---------- 共通ヘルパー：供給逓減とハードキャップ ----------
create or replace function public.rseed_issuance_factor(p_supply numeric)
returns numeric language sql immutable as $$
  select power(0.5, floor(least(p_supply / 20000000.0, 0.9999) / 0.25))
$$;

-- ---------- ログイン時：自分の行を用意＋スタミナ回復＋プロフィール取得 ----------
create or replace function public.ensure_user()
returns json language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  u record;
  regen int;
  st numeric;
  now_ts timestamptz := now();
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  insert into users (id, rseed, arigatou_count, email)
  values (uid, 0, 0, auth.jwt()->>'email')
  on conflict (id) do nothing;

  select * into u from users where id = uid for update;
  regen := floor(extract(epoch from (now_ts - coalesce(u.stamina_updated, now_ts))) / 3600.0);
  st := least(coalesce(u.stamina, 20) + greatest(regen, 0), 20);
  if st is distinct from u.stamina then
    update users set stamina = st, stamina_updated = now_ts where id = uid;
  end if;

  return json_build_object(
    'rseed', u.rseed, 'last_mined', u.last_mined, 'arigatou_count', u.arigatou_count,
    'username', u.username, 'avatar', u.avatar, 'last_daily', u.last_daily,
    'stamina', st, 'mining_buff_until', u.mining_buff_until, 'unlocked_stamps', u.unlocked_stamps
  );
end $$;

-- ---------- マイニング受け取り ----------
create or replace function public.claim_mining()
returns json language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  u record; hours numeric; mult numeric; supply numeric; earned numeric; nb numeric;
  now_ts timestamptz := now();
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select * into u from users where id = uid for update; -- 行ロック＝同時実行の巻き戻り防止
  if not found then raise exception 'NO_USER'; end if;
  if u.last_mined is null then hours := 24;
  else hours := least(extract(epoch from (now_ts - u.last_mined)) / 3600.0, 24); end if;
  mult := case when u.mining_buff_until is not null and u.mining_buff_until > now_ts then 10 else 1 end;
  select coalesce(sum(rseed), 0) into supply from users;
  earned := greatest(least(hours * 0.001 * mult * rseed_issuance_factor(supply), 20000000.0 - supply), 0);
  nb := u.rseed + earned;
  update users set rseed = nb, last_mined = now_ts where id = uid;
  if earned > 0 then
    insert into history (user_id, type, amount) values (uid, 'mine', earned);
  end if;
  return json_build_object('earned', earned, 'balance', nb, 'last_mined', now_ts);
end $$;

-- ---------- デイリーボーナス ----------
create or replace function public.claim_daily()
returns json language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  u record; supply numeric; amt numeric; st numeric; nb numeric;
  now_ts timestamptz := now();
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select * into u from users where id = uid for update;
  if not found then raise exception 'NO_USER'; end if;
  if u.last_daily is not null and u.last_daily::date = now_ts::date then
    raise exception 'ALREADY_CLAIMED';
  end if;
  select coalesce(sum(rseed), 0) into supply from users;
  amt := greatest(least(0.005 * rseed_issuance_factor(supply), 20000000.0 - supply), 0);
  st := least(coalesce(u.stamina, 20) + 5, 20);
  nb := u.rseed + amt;
  update users set rseed = nb, last_daily = now_ts, stamina = st, stamina_updated = now_ts where id = uid;
  if amt > 0 then
    insert into history (user_id, type, amount) values (uid, 'daily', amt);
  end if;
  return json_build_object('amount', amt, 'balance', nb, 'stamina', st, 'last_daily', now_ts);
end $$;

-- ---------- ありがとう送信（スタミナ制・双方ボーナス・プール積立） ----------
create or replace function public.send_arigatou(p_target text, p_n int, p_msg text default '')
returns json language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  me record; tgt record; tre record;
  regen int; st numeric; supply numeric; f numeric; raw_total numeric; scale numeric;
  r_sender numeric; r_receiver numeric; r_pool numeric;
  now_ts timestamptz := now();
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if p_n is null or p_n < 1 or p_n > 10 then raise exception 'BAD_AMOUNT'; end if;

  select * into me from users where id = uid for update;
  if not found then raise exception 'NO_USER'; end if;
  select * into tgt from users where username = trim(p_target) and id <> '00000000-0000-0000-0000-000000000000' for update;
  if not found then raise exception 'USER_NOT_FOUND'; end if;
  if tgt.id = uid then raise exception 'SELF_THANKS'; end if; -- 自分への送信は不可（自作自演防止）

  -- スタミナ回復→消費チェック
  regen := floor(extract(epoch from (now_ts - coalesce(me.stamina_updated, now_ts))) / 3600.0);
  st := least(coalesce(me.stamina, 20) + greatest(regen, 0), 20);
  if st < p_n then raise exception 'NOT_ENOUGH_STAMINA'; end if;
  st := st - p_n;

  -- 供給逓減＋ハードキャップ内に比例で収める（未発行プールから発行）
  select coalesce(sum(rseed), 0) into supply from users;
  f := rseed_issuance_factor(supply);
  raw_total := (0.002 + 0.005 + 0.003) * p_n * f;
  scale := case when raw_total > 0 then least(greatest(20000000.0 - supply, 0) / raw_total, 1) else 0 end;
  r_sender := 0.002 * p_n * f * scale;
  r_receiver := 0.005 * p_n * f * scale;
  r_pool := 0.003 * p_n * f * scale;

  update users set rseed = me.rseed + r_sender, stamina = st, stamina_updated = now_ts where id = uid;
  update users set rseed = tgt.rseed + r_receiver, arigatou_count = coalesce(tgt.arigatou_count, 0) + 1 where id = tgt.id;
  select * into tre from users where id = '00000000-0000-0000-0000-000000000000' for update;
  update users set rseed = coalesce(tre.rseed, 0) + r_pool where id = '00000000-0000-0000-0000-000000000000';

  insert into history (user_id, type, amount, message, to_username)
    values (uid, 'arigatou_bonus', r_sender, left(coalesce(p_msg, ''), 50), trim(p_target));
  insert into history (user_id, type, amount, message, from_username)
    values (tgt.id, 'arigatou_received', r_receiver, left(coalesce(p_msg, ''), 50), me.username);

  return json_build_object('sender_reward', r_sender, 'balance', me.rseed + r_sender, 'stamina', st);
end $$;

-- ---------- ありがとうおみくじ（100%プール還元） ----------
create or replace function public.draw_omikuji()
returns json language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  u record; tre record; r numeric; kind text; new_stamp text; buff timestamptz;
  all_stamps text[] := array['🌟','🍀','🌈','💎','🔥','🎐'];
  remaining text[];
  cost numeric := 0.01;
  now_ts timestamptz := now();
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select * into u from users where id = uid for update;
  if not found then raise exception 'NO_USER'; end if;
  if u.rseed < cost then raise exception 'NOT_ENOUGH_RSEED'; end if;

  -- おみくじ料は100%みんなのプールへ（燃やさない）
  select * into tre from users where id = '00000000-0000-0000-0000-000000000000' for update;
  update users set rseed = coalesce(tre.rseed, 0) + cost where id = '00000000-0000-0000-0000-000000000000';

  r := random(); -- 抽選はサーバー側（改ざん不能）
  if r < 0.01 then
    kind := 'dai';
    buff := now_ts + interval '24 hours';
    update users set rseed = u.rseed - cost, mining_buff_until = buff where id = uid;
  elsif r < 0.10 then
    kind := 'chu';
    remaining := array(select unnest(all_stamps) except select unnest(coalesce(u.unlocked_stamps, '{}')));
    if array_length(remaining, 1) > 0 then
      new_stamp := remaining[1 + floor(random() * array_length(remaining, 1))::int];
      update users set rseed = u.rseed - cost, unlocked_stamps = coalesce(u.unlocked_stamps, '{}') || new_stamp where id = uid;
    else
      update users set rseed = u.rseed - cost where id = uid;
    end if;
  else
    kind := 'sho';
    update users set rseed = u.rseed - cost where id = uid;
  end if;

  insert into history (user_id, type, amount) values (uid, 'kuji', cost);
  return json_build_object('kind', kind, 'stamp', new_stamp, 'buff_until', buff, 'balance', u.rseed - cost);
end $$;

-- ---------- 引換コード（コードはサーバーの中・先着も厳密） ----------
create or replace function public.redeem_code(p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  u record; c record; used_count int; supply numeric; grant_amt numeric;
  code_norm text := upper(trim(p_code));
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select * into c from redeem_codes where code = code_norm and active = true;
  if not found then raise exception 'INVALID_CODE'; end if;
  select * into u from users where id = uid for update;
  if not found then raise exception 'NO_USER'; end if;

  perform 1 from history where user_id = uid and type = 'redeem' and message = code_norm limit 1;
  if found then raise exception 'CODE_USED'; end if;

  if c.max_uses is not null then
    select count(*) into used_count from history where type = 'redeem' and message = code_norm;
    if used_count >= c.max_uses then raise exception 'CODE_FULL'; end if;
  end if;

  select coalesce(sum(rseed), 0) into supply from users;
  grant_amt := greatest(least(c.reward, 20000000.0 - supply), 0); -- 約束額・上限だけ厳守
  update users set rseed = u.rseed + grant_amt where id = uid;
  insert into history (user_id, type, amount, message) values (uid, 'redeem', grant_amt, code_norm);
  return json_build_object('granted', grant_amt, 'balance', u.rseed + grant_amt);
end $$;

-- ---------- みんなのプール分配（貢献度＝送った＋もらった数で傾斜） ----------
create or replace function public.distribute_pool()
returns json language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  pool numeric; total_score numeric := 0; my_share numeric := 0; rec record;
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select rseed into pool from users where id = '00000000-0000-0000-0000-000000000000' for update; -- ロック＝二重分配を厳密に防止
  if pool is null or pool < 10 then return json_build_object('distributed', false); end if;
  update users set rseed = 0 where id = '00000000-0000-0000-0000-000000000000';

  create temp table _scores on commit drop as
    select u.id, u.rseed, (coalesce(u.arigatou_count, 0) + coalesce(s.cnt, 0))::numeric as score
    from users u
    left join (select user_id, count(*) cnt from history where type in ('arigatou_sent', 'arigatou_bonus') group by user_id) s
      on s.user_id = u.id
    where u.id <> '00000000-0000-0000-0000-000000000000';

  select coalesce(sum(score), 0) into total_score from _scores;
  if total_score <= 0 then
    update users set rseed = pool where id = '00000000-0000-0000-0000-000000000000'; -- 貢献者ゼロなら戻す
    return json_build_object('distributed', false);
  end if;

  for rec in select * from _scores where score > 0 loop
    update users set rseed = rec.rseed + pool * (rec.score / total_score) where id = rec.id;
    insert into history (user_id, type, amount) values (rec.id, 'pool_share', pool * (rec.score / total_score));
    if rec.id = uid then my_share := pool * (rec.score / total_score); end if;
  end loop;

  return json_build_object('distributed', true, 'my_share', my_share, 'pool', pool);
end $$;

-- 完了。次はアプリ側をRPC呼び出しに切り替えます（ステップ2）。
