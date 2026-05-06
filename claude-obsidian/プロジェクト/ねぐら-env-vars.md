---
status: ready-to-paste
created: 2026-05-06
owner: 遠藤新大
file_purpose: ねぐら 用 Vercel Environment Variables の完全テンプレ
---

# ねぐら Environment Variables

`apps/negura/` の Vercel プロジェクトに設定する環境変数一覧。
ひとつ の `.env.example` 構成を踏襲。

## ステータス凡例

- ✅ 既に値あり (即コピペ可)
- 🔧 自分で生成 / 取得が必要
- 🔐 Secret (server-side only, NEVER expose to client)

---

## Vercel Environment Variables (全 10 項目)

### Supabase (3 項目)

```
NEXT_PUBLIC_SUPABASE_URL          🔧 Supabase ダッシュボード→プロジェクト→Settings→API→Project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY     🔧 同上→anon public key
SUPABASE_SERVICE_ROLE_KEY         🔐🔧 同上→service_role key (NEVER client expose)
```

**取り方**: Supabase ダッシュボードで `negura` プロジェクトを作成 (まだ未作成) → ap-northeast-1 リージョン → Settings → API から 3 つコピー

### Stripe (3 項目)

```
STRIPE_SECRET_KEY              🔐🔧 sk_live_... (ねぐら 子アカウント Dashboard→API キー)
STRIPE_WEBHOOK_SECRET          🔐🔧 whsec_... (Webhook 設定後に取得)
NEXT_PUBLIC_STRIPE_PRICE_ID    ✅ price_1TTwtGKI7ZpAiDRvkm7lZJpi
```

**取り方**:
- `STRIPE_SECRET_KEY`: https://dashboard.stripe.com/acct_1TTwVgKI7ZpAiDRv/apikeys → 「シークレットキー」をクリックして表示・コピー
- `STRIPE_WEBHOOK_SECRET`: 後ほど Webhook (`/api/stripe/webhook`) 設定時に発行
- `NEXT_PUBLIC_STRIPE_PRICE_ID`: 既に作成済 ↑

### Anthropic API (1 項目)

```
ANTHROPIC_API_KEY              🔐🔧 sk-ant-... (https://console.anthropic.com/settings/keys)
```

**取り方**: console.anthropic.com → API Keys → Create Key (例: 「ねぐら production」)
**重要**: ねぐら専用キーを作成し、ひとつ と分離。クォータ管理がしやすくなる。

### Site & Auth (1 項目)

```
NEXT_PUBLIC_SITE_URL           ✅ https://negura.v-corp.inc
```

### Resend (1 項目)

```
RESEND_API_KEY                 🔐🔧 re_... (https://resend.com/api-keys)
```

**取り方**: ひとつ で使ってる既存の Resend キーが使えるなら共有可。ねぐら専用にしたければ別途発行。
**Sender**: `noreply@v-corp.inc` (既に DNS 認証済みの想定)

### Admin / α 制御 (2 項目)

```
ADMIN_EMAILS                   ✅ arata@v-corp.inc
INVITE_REQUIRED                ✅ true        (α招待制 ON, 後日 false に切替)
```

---

## Vercel に追加する手順

### 前提
`negura` Vercel プロジェクトが必要。今は無いので、以下のどちらか:

**案 A**: 一旦 v-corp プロジェクトに alias 追加で済ます (前回の手順)
→ env vars 不要 (既存サイトを表示するだけなので)

**案 B**: 専用 negura Vercel プロジェクトを作成 (本格 MVP 着手フェーズ)
→ env vars 必要

### 案 B の場合: 設定方法

1. Vercel Dashboard → negura プロジェクト → Settings → Environment Variables
2. 上記 10 項目を 1 個ずつ追加
3. それぞれ Environments を設定:
   - `NEXT_PUBLIC_*` 系 → All (Production, Preview, Development)
   - `*_SECRET` / `*_API_KEY` 系 → Production のみ (preview に live キー入れない)
   - `INVITE_REQUIRED` → Production = `true`, Preview = `false`

### または Vercel CLI で一括投入

```bash
cd apps/negura
vercel env add NEXT_PUBLIC_SUPABASE_URL production
# ... 1 つずつ繰り返し
```

---

## 現状の即埋めできる値 (3 つだけ)

これだけは僕の手で値が確定済み、すぐ Vercel に入れられる:

```
NEXT_PUBLIC_STRIPE_PRICE_ID = price_1TTwtGKI7ZpAiDRvkm7lZJpi
NEXT_PUBLIC_SITE_URL        = https://negura.v-corp.inc
ADMIN_EMAILS                = arata@v-corp.inc
```

残り 7 項目は **遠藤さんが各サービスから取得する必要** があります。

---

## 次の決定: A or B

| | A: v-corp に alias | B: 専用 negura プロジェクト |
|---|-------------------|---------------------------|
| 速度 | 速い (DNS 1 件 + alias 1 件) | 遅い (apps/negura/ 作成 + Vercel 接続必要) |
| Stripe verification | OK (live URL になる) | OK |
| 本格 MVP 開発 | 後で B に移行が必要 | 即開発可能 |
| env vars | 不要 (今) | 10 項目必要 |

僕の推奨: **A で先にサブドメイン繋いで Stripe verification 通す → 後で B に移行**

---

## 関連

- [[ねぐら]] — プロダクト構想
- [[ねぐら-supabase-schema.md]] — DB 設計
- [[ねぐら-system-prompt-v1.md]] — AI のソウル
