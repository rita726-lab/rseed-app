-- ============================================================
-- RSEED 本番セキュリティ移行 ステップ3：RLS有効化（最終ロックダウン）
-- ⚠️ 必ず「01_rpc_functions.sql 実行 → アプリ側のRPC対応版がデプロイ済み」
--    を確認してから実行してください。順番を間違えるとアプリが止まります。
-- ============================================================

-- ---------- RLSをオンにする ----------
alter table public.users enable row level security;
alter table public.history enable row level security;
alter table public.redeem_codes enable row level security;

-- ---------- users：読みは公開（ランキング/公開ページ用）、書きは自分の行の安全な列だけ ----------
drop policy if exists users_select_all on public.users;
create policy users_select_all on public.users for select using (true);

drop policy if exists users_update_own on public.users;
create policy users_update_own on public.users for update
  using (auth.uid() = id) with check (auth.uid() = id);

-- 列レベルの締め付け：
-- メールアドレスは誰からも読めなくする（プライバシー保護）
revoke select on public.users from anon, authenticated;
grant select (id, created_at, username, rseed, arigatou_count, avatar,
              last_mined, last_daily, stamina, stamina_updated,
              mining_buff_until, unlocked_stamps)
  on public.users to anon, authenticated;

-- 直接更新できるのは username と avatar だけ（残高・スタミナ等はRPC経由のみ）
revoke insert, update, delete on public.users from anon, authenticated;
grant update (username, avatar) on public.users to authenticated;

-- ---------- history：読みは公開（週間ランキング/先着カウント用）、書き込みはRPCのみ ----------
drop policy if exists history_select_all on public.history;
create policy history_select_all on public.history for select using (true);

revoke insert, update, delete on public.history from anon, authenticated;

-- ---------- redeem_codes：クライアントからは一切見えない（コードは完全に秘密） ----------
revoke all on public.redeem_codes from anon, authenticated;

-- 完了。この時点で：
-- ・残高/スタミナ/プールの直接改ざん → 不可能
-- ・くじの当たり偽装・先着100名の突破・二重取り → 不可能
-- ・引換コードの中身 → ブラウザから見えない
-- ・他人のメールアドレス → 読めない
