-- ============================================================
-- 修正：history.type の CHECK制約に、v6.0/移行で増えたタイプを許可する
-- （kuji / arigatou_bonus / pool_share が弾かれて「保存に失敗」になっていた）
-- SupabaseのSQL Editorに貼って Run してください。安全（既存データは壊しません）。
-- ============================================================

-- 既存の type 用 CHECK制約を探して外し、新しい許可リストで作り直す
do $$
declare
  con record;
begin
  for con in
    select conname from pg_constraint
    where conrelid = 'public.history'::regclass and contype = 'c'
  loop
    execute format('alter table public.history drop constraint %I', con.conname);
  end loop;
end $$;

alter table public.history
  add constraint history_type_check check (
    type in (
      'mine', 'daily', 'redeem',
      'arigatou_sent', 'arigatou_received', 'arigatou_bonus',
      'kuji', 'pool_share'
    )
  );
