---
status: design
created: 2026-05-06
owner: 遠藤新大
file_purpose: ねぐら Supabase プロジェクトのスキーマ設計 (v0 MVP)
---

# ねぐら Supabase Schema Design (v0)

## アーキテクチャ判断

**専用 Supabase プロジェクト** (ひとつ パターン踏襲):
- プロジェクト名: `negura`
- リージョン: `ap-northeast-1` (ひとつと同じ)
- 後で URL: `https://supabase.com/dashboard/project/<id>`

理由:
- データ分離 = 漏洩時の被害局所化
- スケーリング独立
- アクセス権限独立

## v0 で必要なテーブル (MVP)

| テーブル | 役割 |
|---------|------|
| `profiles` | ユーザー拡張情報 (購読プラン、設定) |
| `conversations` | 会話セッション |
| `messages` | 個別メッセージ (user / assistant) |
| `crisis_events` | クライシス介入の発火ログ (内容は記録しない) |
| `invite_codes` | 招待コード台帳 (ひとつ と同じパターン) |
| `waitlist` | ウェイトリスト |

## v1+ で追加 (今回はスキップ)

- `personal_manuals` (Pro 機能: 取扱説明書ジェネレーター)
- `family_links` (Family プラン: 当事者+身内の連携)
- `mood_logs` (構造化された日次ログ)
- `therapist_clients` (B2B プラン: 専門家がクライアント管理)

## RLS 設計方針

- 全テーブル RLS 有効
- デフォルト deny、明示的 allow のみ
- ユーザーは `auth.uid()` 一致のみアクセス可
- service_role は admin 操作 / webhook で bypass

## センシティブデータの扱い

ねぐら はメンタルヘルス関連で **特にセンシティブ**。原則:
- メッセージ本文は **暗号化 at-rest** (Supabase デフォルトで AES-256)
- 削除権の保証 (ユーザー削除時に CASCADE)
- crisis_events は **キーワードヒットの事実のみ記録**、内容は保存しない
- 監査ログは別途必要 (v1+)

---

## Migration: 001_init.sql

```sql
-- Migration: Initial schema for ねぐら (v0 MVP)
-- Tables: profiles, conversations, messages, crisis_events, invite_codes, waitlist
-- Created: 2026-05-06

-- =========================================================
-- profiles: ユーザー拡張情報
-- =========================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  user_id                uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name           text,
  subscription_tier      text NOT NULL DEFAULT 'free'
                              CHECK (subscription_tier IN ('free','pro','family','therapist','admin')),
  subscription_expires_at timestamptz,
  stripe_customer_id     text UNIQUE,
  stripe_subscription_id text UNIQUE,
  timezone               text NOT NULL DEFAULT 'Asia/Tokyo',
  -- メタ
  created_at             timestamptz NOT NULL DEFAULT now(),
  updated_at             timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS profiles_tier_idx ON public.profiles (subscription_tier);
CREATE INDEX IF NOT EXISTS profiles_stripe_customer_idx ON public.profiles (stripe_customer_id);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 自分のプロフィールのみ参照・更新可
CREATE POLICY profiles_self_select ON public.profiles
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY profiles_self_update ON public.profiles
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- INSERT は service_role のみ (auth.users 作成時に webhook/trigger で投入)


-- =========================================================
-- conversations: 会話セッション
-- =========================================================
CREATE TABLE IF NOT EXISTS public.conversations (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title           text,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  last_message_at timestamptz,
  archived        boolean NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS conversations_user_idx
  ON public.conversations (user_id, last_message_at DESC NULLS LAST)
  WHERE archived = false;

ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY conversations_self_all ON public.conversations
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());


-- =========================================================
-- messages: 個別メッセージ
-- =========================================================
CREATE TABLE IF NOT EXISTS public.messages (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role            text NOT NULL CHECK (role IN ('user','assistant','system')),
  content         text NOT NULL,
  token_count     integer,
  model           text,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS messages_conversation_idx
  ON public.messages (conversation_id, created_at);
CREATE INDEX IF NOT EXISTS messages_user_idx
  ON public.messages (user_id, created_at DESC);

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY messages_self_all ON public.messages
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());


-- =========================================================
-- crisis_events: クライシス介入の発火ログ
-- =========================================================
-- 設計意図: 内容そのものは保存しない。発火事実とパターンのみ。
CREATE TABLE IF NOT EXISTS public.crisis_events (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  conversation_id    uuid REFERENCES public.conversations(id) ON DELETE SET NULL,
  trigger_type       text NOT NULL
                          CHECK (trigger_type IN ('suicidal_ideation','self_harm','imminent_danger','distress')),
  hotline_offered    boolean NOT NULL DEFAULT false,
  user_acknowledged  boolean NOT NULL DEFAULT false,
  created_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS crisis_events_user_idx
  ON public.crisis_events (user_id, created_at DESC);

ALTER TABLE public.crisis_events ENABLE ROW LEVEL SECURITY;

-- 一般ユーザーには見せない (本人にも見せない設計)
-- service_role / admin のみアクセス
-- → 許可ポリシー定義しない (RLS 有効で全拒否)


-- =========================================================
-- invite_codes: 招待コード台帳 (α 期間用、ひとつパターン踏襲)
-- =========================================================
CREATE TABLE IF NOT EXISTS public.invite_codes (
  code         text PRIMARY KEY,
  product      text NOT NULL DEFAULT 'negura'
                    CHECK (product IN ('negura')),
  created_by   uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  used_by      uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  used_at      timestamptz,
  expires_at   timestamptz,
  source       text NOT NULL DEFAULT 'manual'
                    CHECK (source IN ('manual','x_reply','waitlist','founder')),
  note         text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS invite_codes_unused_idx
  ON public.invite_codes (created_at DESC)
  WHERE used_at IS NULL;
CREATE INDEX IF NOT EXISTS invite_codes_used_by_idx
  ON public.invite_codes (used_by);

ALTER TABLE public.invite_codes ENABLE ROW LEVEL SECURITY;
-- service_role のみアクセス (一般ユーザーには非公開)


-- =========================================================
-- waitlist: ウェイトリスト
-- =========================================================
CREATE TABLE IF NOT EXISTS public.waitlist (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email        text NOT NULL,
  product      text NOT NULL DEFAULT 'negura'
                    CHECK (product IN ('negura')),
  source       text NOT NULL DEFAULT 'lp'
                    CHECK (source IN ('lp','login','x','referral','other')),
  invited_at   timestamptz,
  invited_code text REFERENCES public.invite_codes(code) ON DELETE SET NULL,
  note         text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS waitlist_email_uidx
  ON public.waitlist (lower(email));
CREATE INDEX IF NOT EXISTS waitlist_uninvited_idx
  ON public.waitlist (created_at ASC)
  WHERE invited_at IS NULL;

ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;

-- 一般ユーザーは insert のみ可 (LP からの登録)
CREATE POLICY waitlist_anon_insert ON public.waitlist
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);


-- =========================================================
-- ヘルパ関数: 招待コード検証 (atomic)
-- =========================================================
CREATE OR REPLACE FUNCTION public.invite_code_is_valid(p_code text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.invite_codes
    WHERE code = p_code
      AND used_at IS NULL
      AND (expires_at IS NULL OR expires_at > now())
      AND product = 'negura'
  );
$$;

GRANT EXECUTE ON FUNCTION public.invite_code_is_valid(text) TO anon, authenticated;


-- =========================================================
-- 自動 profiles 作成 trigger
-- =========================================================
-- auth.users に新規挿入があったら public.profiles も作成
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id) VALUES (NEW.id);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- =========================================================
-- updated_at 自動更新 trigger (profiles, conversations)
-- =========================================================
CREATE OR REPLACE FUNCTION public.tg_set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE TRIGGER conversations_updated_at
  BEFORE UPDATE ON public.conversations
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
```

---

## デプロイ手順

1. Supabase ダッシュボードで新規プロジェクト作成 (`negura`, ap-northeast-1)
2. 上記 SQL を SQL Editor で実行 (または `supabase db push`)
3. 認証設定: Magic Link 有効化、メールテンプレートをひとつから流用
4. Webhook 設定 (Stripe → Supabase, subscription 同期用) は v1 で

## v1+ で追加予定のテーブル設計案 (備忘)

### personal_manuals (Pro 機能)
```sql
CREATE TABLE personal_manuals (
  id          uuid PK,
  user_id     uuid FK,
  title       text,           -- 例: "家族向け"
  content     text,            -- markdown
  audience    text,            -- 'family','work','school',...
  shareable_token uuid,        -- nullable, 共有 URL 用
  created_at, updated_at
);
```

### family_links (Family プラン)
```sql
CREATE TABLE family_links (
  id              uuid PK,
  primary_user_id uuid FK,    -- 当事者
  linked_user_id  uuid FK,    -- 身内
  relationship    text,
  permissions     jsonb,       -- {can_view_status: bool, can_view_journal: bool, ...}
  status          text,        -- 'pending', 'active', 'revoked'
  accepted_at, created_at,
  -- max 3 active per primary_user_id (アプリ層で enforce)
);
```

### mood_logs (Pro 任意)
構造化された日次チェックイン。/check-in スキル相当。

## 関連

- [[ねぐら]] — プロダクト構想
- [[ねぐら-system-prompt-v1]] — AI のシステムプロンプト
