---
status: ready-to-migrate
created: 2026-05-06
target: KOE リポジトリ
purpose: V-Corp の ねぐら プロジェクト関連の全成果物を一括移管するためのパッケージ
---

# ねぐら → KOE 移管パッケージ

これは V-Corp の 3 番目のプロダクト「ねぐら」(神経多様性当事者向け Premium AI Companion) に関する全成果物を、新リポジトリ KOE に移管するためのアーカイブです。

このフォルダ全体を KOE の任意のディレクトリに `cp -r` してください。中の構造は変更しなくても、整理し直しても OK。

## 中身

```
migration/koe/
├── README.md (本ファイル)         # 移管インデックス + 外部サービス状態
├── docs/                          # 構想・設計ドキュメント (5 件)
│   ├── 01-concept.md              # メインの構想 (vision, 価格, ロードマップ)
│   ├── 02-pivot-history.md        # 障害者限定SNS から ねぐら へのピボット記録
│   ├── 03-system-prompt.md        # AI のシステムプロンプト v1 (155 行)
│   ├── 04-supabase-schema.md      # DB 設計 + migration SQL (342 行)
│   └── 05-env-vars.md             # Vercel env vars 一覧 (140 行)
└── scaffold/
    └── negura/                    # apps/negura/ サブアプリ scaffold (10 ファイル)
        ├── package.json
        ├── next.config.ts
        ├── tsconfig.json
        ├── postcss.config.mjs
        ├── .gitignore
        ├── .env.example
        ├── README.md
        └── app/
            ├── layout.tsx
            ├── page.tsx (Coming Soon)
            └── globals.css
```

---

## 外部サービスの状態 (移管不可、参照のみ)

これらは「アカウント / ドメイン / 課金」等のクラウドリソースなので、ファイルとして移管できない。KOE 側でも同じものを参照・運用する形になる。

### 1. Stripe (課金)

```
親アカウント: V-Corp
子アカウント: ねぐら (acct_1TTwVgKI7ZpAiDRv)
Dashboard: https://dashboard.stripe.com/acct_1TTwVgKI7ZpAiDRv

製品: ねぐら Pro
- Product ID:  prod_USseTkRrsuKDsV
- Price ID:    price_1TTwtGKI7ZpAiDRvkm7lZJpi
- 価格:        ¥1,980/月 (JPY recurring monthly, livemode)
- 状態:        作成済 (使用前)
```

KOE 側で:
- そのまま使用 → `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PRICE_ID` を環境変数に投入
- もし KOE で別 Stripe アカウントに切り替える場合 → 同じ Product / Price を再作成

### 2. ドメイン (DNS)

```
ドメイン:      v-corp.inc                 (Cloudflare 管理)
サブドメイン:  negura.v-corp.inc          (現在 Vercel 親 v-corp project に alias)
SSL:          Vercel 自動発行済
```

KOE 移管後の対応:
- `negura.v-corp.inc` を引き続き使うか、KOE 用の独自ドメインを使うかを決定
- 引き続き使う場合: 既存の Vercel `v-corp` プロジェクトから domain を外す → KOE 側の新規プロジェクトに追加

### 3. Vercel (デプロイ)

```
現在の構成:
- v-corp-endoarata team
- v-corp / hitotsu / yorisoi プロジェクト (それぞれ apps/* に対応)
- negura プロジェクトは未作成 (本パッケージの scaffold で作成可)
```

KOE 移管後の対応:
- KOE 用の Vercel team / project を作るかどうか決定
- もし v-corp-endoarata team を引き続き使うなら、`negura` project を新規作成 (Root Directory: `apps/negura/`)

### 4. Supabase (DB)

```
現在の構成:
- yorisoi 用プロジェクト (existing)
- hitotsu 用プロジェクト (existing)
- negura 用プロジェクト ── 未作成
```

KOE 移管後の対応:
- ねぐら専用 Supabase プロジェクトを新規作成 (ap-northeast-1)
- `docs/04-supabase-schema.md` の migration SQL を SQL Editor で実行

### 5. Anthropic API

```
現在: ひとつ で使ってる API キー (共有可能性あり、要確認)
推奨: ねぐら専用キー作成 (console.anthropic.com)
```

### 6. Resend (メール送信)

```
現在: ひとつ の招待メールで使用中
推奨: 共有でも OK、ねぐら専用キーでもどちらでも
```

---

## 進捗状況 (移管時点)

| 項目 | 状態 |
|------|------|
| プロダクト名「ねぐら」決定 | ✅ |
| Stripe Pro Product / Price 作成 | ✅ |
| Supabase スキーマ設計 | ✅ (未デプロイ) |
| AI システムプロンプト v1 | ✅ |
| Env vars テンプレ | ✅ (一部の値のみ確定) |
| `apps/negura/` scaffold | ✅ (未デプロイ) |
| サブドメイン (negura.v-corp.inc) DNS + SSL | ✅ (現状は v-corp 親に alias) |
| Vercel `negura` project | ❌ 未作成 |
| Supabase `negura` project | ❌ 未作成 |
| α招待制ロジック実装 | ❌ 未着手 |
| AI 会話実装 | ❌ 未着手 |
| LP に ねぐら ProductCard 追加 (v-corp.inc) | ✅ |

---

## 移管手順 (KOE 側)

### Step 1: 受け取り

```bash
# KOE リポジトリのローカルクローンに移動
cd ~/dev/KOE-repo

# このパッケージごとコピー (構造保ったまま)
cp -r ~/dev/2nd_brain/migration/koe ./negura-handover/
```

### Step 2: 中身確認

```bash
cd negura-handover
cat README.md       # = 本ファイル
ls docs/            # 5 件の構想
ls scaffold/negura/ # 10 件のコード
```

### Step 3: 反映 (KOE での運用方針による)

例 1: KOE がモノレポなら `apps/negura/` として組み込み

```bash
mv negura-handover/scaffold/negura ../apps/
mv negura-handover/docs ../docs/negura/
rm -rf negura-handover
```

例 2: docs だけ別の場所に整理

```bash
mv negura-handover/docs ./products/negura/specs/
# 必要な scaffold ファイルだけ別途取り出し
```

### Step 4: 外部サービスの引き継ぎ

KOE 側で:
1. Stripe 子アカウント (`acct_1TTwVgKI7ZpAiDRv`) を引き続き使用するか判断
2. Vercel team / project の整理
3. Supabase `negura` project の新規作成 (`docs/04-supabase-schema.md` 参照)
4. `negura.v-corp.inc` ドメインを KOE 側 Vercel project に切り替え

---

## 関連 (移管しないが参照可能)

これらは V-Corp 全体に関わるので、KOE には含めない。引き続き 2nd_brain で参照:

- `claude-obsidian/プロジェクト/傷ついた言葉メモ.md` (gitignored, sensitive)
- `claude-obsidian/プロジェクト/日記/` (gitignored, daily check-in)
- `~/.claude/CLAUDE.md` (ユーザープロフィール)
- `~/.claude/skills/` (カスタムスキル: /check-in, /reframe, /talk-to-me, /celebrate)

---

## チェックリスト

- [ ] このパッケージを KOE にコピー
- [ ] docs/01-concept.md を読み返す (構想の核)
- [ ] docs/03-system-prompt.md を読み返す (製品の魂)
- [ ] scaffold/negura/ を KOE の apps/ に配置
- [ ] Stripe 子アカウントの API キーを KOE 用 Vercel に投入
- [ ] Supabase `negura` プロジェクト作成 + migration SQL 実行
- [ ] Vercel `negura` project 作成 (Root Directory: apps/negura)
- [ ] negura.v-corp.inc を新 project に切り替え
- [ ] 動作確認 (https://negura.v-corp.inc/ で Coming Soon ページ)

---

© 2026 V-Corp. Migrated 2026-05-06.
