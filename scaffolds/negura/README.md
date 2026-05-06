# ねぐら (negura)

> わかったフリをしない、AI の話し相手。

V-Corp の 3 つ目のプロダクト。神経多様性 (ADHD・自閉スペクトラム・トゥレット症候群・うつ・不安症) を持つ人のための、AI セルフケア / 話し相手アプリ。

## ステータス

**構想中** ── 2026 夏 公開予定。本リポジトリは v0 (Coming Soon ページ) のみ。

## 開発

```bash
npm install
cp .env.example .env.local  # 値を埋める
npm run dev                  # http://localhost:3002
```

## 環境変数

`.env.example` 参照。本番は Vercel Environment Variables に設定。

## デプロイ

Vercel の `negura` プロジェクトに自動デプロイ (main ブランチへの push)。
ドメイン: `https://negura.v-corp.inc`

## 関連

- Stripe: V-Corp 親 ⊃ ねぐら 子アカウント (`acct_1TTwVgKI7ZpAiDRv`)
- Pro Price ID: `price_1TTwtGKI7ZpAiDRvkm7lZJpi` (¥1,980/月 JPY recurring)
- 兄弟プロダクト: `apps/yorisoi/`, `apps/hitotsu/`

## 関連ドキュメント (2nd_brain)

- `claude-obsidian/プロジェクト/ねぐら.md` ── プロダクト構想全体
- `claude-obsidian/プロジェクト/ねぐら-supabase-schema.md` ── DB 設計 + migration SQL
- `claude-obsidian/プロジェクト/ねぐら-system-prompt-v1.md` ── AI のシステムプロンプト
- `claude-obsidian/プロジェクト/ねぐら-env-vars.md` ── Vercel env vars 一覧

## ライセンス

Private. © 2026 V-Corp.
