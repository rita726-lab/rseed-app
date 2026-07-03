# 🔧 ログインメール修復ガイド（RSEED）

## 症状
ログイン時、`signInWithOtp` が **HTTP 500 / "Error sending magic link email"** を返す。
→ Supabaseがマジックリンクのメールを送ろうとして、**メール送信の裏側（カスタムSMTP＝Resend）で失敗**している。
→ 結果、**誰もログインできない**（りたも友達も）。

---

## 道①：今すぐ直す（ドメイン不要・友達と今日遊ぶ用）

**Supabaseの「標準メール」に一旦切り替える**。Resendを使わずSupabase備え付けで送る。

1. Supabaseダッシュボード（`https://supabase.com/dashboard/project/yganctowxeavjctpizuz`）にログイン
2. 左メニュー **Authentication** → **Emails**（または ⚙️ Project Settings → Authentication）
3. **「SMTP Settings」** の **「Enable Custom SMTP」トグルをオフ** にして保存
4. 数分後、ログインを再テスト → メールが届けばOK

⚠️ 標準メールは **1時間に数通まで**＆迷惑メールに入りやすい。**友達数人で遊ぶ分には十分**、本番には不向き。

---

## 道②：ちゃんと直す（rseed.xyz + Resend・本番用）

Google確認が終わって `rseed.xyz` が使える状態になってから。

### ステップ1：Resendにドメインを登録
1. Resend（`https://resend.com`）にログイン → **Domains** → **Add Domain**
2. `rseed.xyz`（または送信専用に `send.rseed.xyz`）を追加
3. Resendが **DNSレコード一式（SPFのTXT / DKIMのTXT・CNAME / 送信用MX）** を表示する

### ステップ2：そのDNSレコードをお名前.comに追加
- お名前.com Navi → ドメイン → DNS → rseed.xyz → レコード追加
- Resendが出した各レコードを、**Google確認のTXTと同じ要領で**追加（ホスト名・TYPE・VALUEをResendの指示どおりに）
- 保存 → 反映を数分〜1時間待つ → Resend画面で **Verify** → 全部緑✅になればドメイン認証完了

### ステップ3：ResendのAPIキーを発行
- Resend → **API Keys** → **Create** → キー（`re_...`）をコピー（一度しか表示されないので注意）

### ステップ4：SupabaseのカスタムSMTPを設定
Supabase → Authentication → SMTP Settings → **Enable Custom SMTP をオン** にして:

| 項目 | 値 |
|---|---|
| Host | `smtp.resend.com` |
| Port | `465`（SSL）または `587` |
| Username | `resend` |
| Password | ResendのAPIキー（`re_...`） |
| Sender email | `noreply@rseed.xyz`（認証済みドメインのアドレス） |
| Sender name | `RSEED` |

保存 → ログイン再テスト → 届けば完了🌱（無制限・迷惑メールにも入りにくい）

---

## 動作テストのしかた
- りた以外のメアド（自分の別アドレス等）でログインを試し、**マジックリンクのメールが届くか**を見る。
- コマンドで直接叩くなら（ステータスだけ見る）：
  ```
  curl -s -o /dev/null -w "HTTP %{http_code}\n" -X POST "$SUPABASE_URL/auth/v1/otp" \
    -H "apikey: $ANON_KEY" -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","create_user":true}'
  ```
  `HTTP 200` なら送信成功、`500` ならまだメール設定が壊れている。

## おすすめの順番
1. **道①**でまず今日ログインを復活（友達と遊べる状態に）
2. `rseed.xyz` 認証後に **道②**で本番用に切り替え
