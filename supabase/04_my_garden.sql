-- ============================================================
-- RSEED 🏡 マイガーデン
-- SupabaseのSQL Editorに全文貼り付けて Run してください。
-- 庭の飾り配置はサーバー側で「所持しているか」を検証（改ざん不能）
-- ============================================================

-- 庭：12スロット（3x4グリッド）の配列。例 ["🌸", null, "🐟", ...]
alter table public.users add column if not exists garden jsonb not null default '[]'::jsonb;

-- 公開ページで庭を見せるため、読み取りだけ許可
grant select (garden) on public.users to anon, authenticated;

-- ---------- RPC：庭を保存（所持検証つき） ----------
create or replace function public.set_garden(p_items jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  u record;
  item text;
  n int;
  ac int;
  ok boolean;
begin
  if uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' then raise exception 'BAD_ITEMS'; end if;
  if jsonb_array_length(p_items) > 12 then raise exception 'BAD_ITEMS'; end if;

  select * into u from users where id = uid;
  if not found then raise exception 'NO_USER'; end if;
  ac := coalesce(u.arigatou_count, 0);

  -- 各スロットのアイテムが「解放済みか」を1つずつ検証
  for n in 0..(coalesce(jsonb_array_length(p_items), 0) - 1) loop
    if jsonb_typeof(p_items -> n) = 'null' then continue; end if;
    if jsonb_typeof(p_items -> n) <> 'string' then raise exception 'BAD_ITEMS'; end if;
    item := p_items ->> n;
    if char_length(item) > 12 then raise exception 'BAD_ITEMS'; end if;

    ok := false;
    -- 基本アイテム（誰でも）
    if item in ('🪨', '🌿', '🪵') then ok := true; end if;
    -- 花（もらったありがとう数で解放）
    if not ok then
      ok := (item = '🌼' and ac >= 5) or (item = '🌷' and ac >= 15) or (item = '🌸' and ac >= 30)
         or (item = '🌹' and ac >= 60) or (item = '🌻' and ac >= 100) or (item = '💐' and ac >= 200);
    end if;
    -- 称号で解放（SPROUT/BLOOM/LEGEND）
    if not ok then
      ok := (item = '🪴' and ac >= 10) or (item = '⛲' and ac >= 100) or (item = '🏰' and ac >= 500);
    end if;
    -- 釣った魚（図鑑にいる魚は庭に放せる）
    if not ok and coalesce(u.fish_caught, '{}'::jsonb) ? item then ok := true; end if;
    -- 解放済みの限定スタンプ
    if not ok and item = any(coalesce(u.unlocked_stamps, '{}')) then ok := true; end if;

    if not ok then raise exception 'ITEM_LOCKED'; end if;
  end loop;

  update users set garden = p_items where id = uid;
  return json_build_object('ok', true);
end $$;
