export const revalidate = 3600;

export default function Home() {
  return (
    <main className="min-h-screen px-6 py-20 sm:px-12 sm:py-28">
      <div className="mx-auto max-w-2xl">
        <header className="mb-24">
          <p className="text-xs tracking-[0.3em] text-sage-400 uppercase">
            V-Corp · Product 03
          </p>
          <h1 className="mt-3 text-6xl sm:text-7xl font-semibold tracking-tight">
            ねぐら
          </h1>
          <p className="mt-10 text-xl sm:text-2xl text-sage-800 leading-[1.7]">
            わかったフリをしない、
            <br />
            AI の話し相手。
          </p>

          <div className="mt-10 inline-flex items-center gap-3 px-4 py-2.5 rounded-full bg-cream-100 border border-cream-300 text-sm">
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full bg-sakura-300 animate-pulse"
            />
            <span className="text-sage-700">構想中 — 2026 夏 公開予定</span>
          </div>
        </header>

        <Section label="What">
          <p>
            発達特性 (ADHD・自閉スペクトラム・トゥレット)、うつ、不安症 ──
            <br />
            神経多様性を持つ人のための、AI セルフケア / 話し相手アプリ。
          </p>
          <p className="mt-5">
            既存の AI チャットは「わかる〜」と薄い共感を返してしまう。
            <br />
            ねぐら は最初から当事者の文脈を知っている。
          </p>
          <p className="mt-5">
            励まさない、診断しない、急かさない。
            <br />
            ただ、ねぐらのように、ここにいる。
          </p>
        </Section>

        <Section label="Why">
          <p>
            開発者 (V-Corp 代表 / 19 歳) 自身が
            <br />
            ADHD・トゥレット症候群の当事者。
          </p>
          <p className="mt-5">「自分が一番欲しい」を、AI で形にしている。</p>
        </Section>

        <Section label="Pricing">
          <p>月額 ¥1,980 (Pro) / ¥4,980 (Family)</p>
          <p className="mt-3 text-sm text-sage-500">
            無料プランも用意予定 (制限付き)。価格・内容は構想段階。
          </p>
        </Section>

        <Section label="Updates">
          <p>
            開発進捗は{" "}
            <a
              className="text-sage-900 underline underline-offset-4 decoration-sage-300 hover:decoration-sage-700 transition-colors"
              href="https://x.com/arata_vcorp"
              target="_blank"
              rel="noreferrer"
            >
              @arata_vcorp
            </a>{" "}
            で公開中。
          </p>
          <p className="mt-3">
            興味がある方は メールでも:{" "}
            <a
              className="text-sage-900 underline underline-offset-4 decoration-sage-300 hover:decoration-sage-700 transition-colors"
              href="mailto:arata@v-corp.inc?subject=%E3%81%AD%E3%81%90%E3%82%89%20%E3%81%AB%E8%88%88%E5%91%B3%E3%81%8C%E3%81%82%E3%82%8A%E3%81%BE%E3%81%99"
            >
              arata@v-corp.inc
            </a>
          </p>
        </Section>

        <footer className="pt-12 mt-20 border-t border-cream-200 space-y-4 text-sm text-sage-400">
          <div>
            <a
              href="https://v-corp.inc/"
              className="hover:text-sage-800 transition-colors"
            >
              ← V-Corp に戻る
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a
              href="https://v-corp.inc/legal/terms"
              className="hover:text-sage-800 transition-colors"
            >
              利用規約
            </a>
            <a
              href="https://v-corp.inc/legal/privacy"
              className="hover:text-sage-800 transition-colors"
            >
              プライバシーポリシー
            </a>
            <a
              href="https://v-corp.inc/legal/tokushoho"
              className="hover:text-sage-800 transition-colors"
            >
              特定商取引法に基づく表記
            </a>
          </div>
          <div>© 2026 V-Corp · ねぐら</div>
        </footer>
      </div>
    </main>
  );
}

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-20">
      <h2 className="text-xs tracking-[0.3em] text-sage-400 uppercase mb-6">
        {label}
      </h2>
      <div className="text-sage-700 leading-[1.9]">{children}</div>
    </section>
  );
}
