'use client'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

// RSEED 法人ホームページ（法人名は設立準備中のため「未定」表記）

const FOREST = '#2c5f2d'
const DEEP = '#1a3a1e'
const MOSS = '#97bc62'
const LIGHTMOSS = '#ddebcb'
const INK = '#243524'
const MUTED = '#6e8a6e'
const CREAM = '#f4f8ef'
const GOLD = '#e2a33a'

const container: CSSProperties = { maxWidth: 880, margin: '0 auto', padding: '0 24px' }
const section: CSSProperties = { padding: '72px 0' }
const h2: CSSProperties = { fontSize: 26, fontWeight: 700, color: FOREST, marginBottom: 8 }
const lead: CSSProperties = { fontSize: 15, color: MUTED, lineHeight: 1.9 }

// スクロールで現れるアニメーション
function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ob = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); ob.disconnect() } }, { threshold: 0.12 })
    ob.observe(el)
    return () => ob.disconnect()
  }, [])
  return (
    <div ref={ref} style={{ opacity: shown ? 1 : 0, transform: shown ? 'translateY(0)' : 'translateY(26px)', transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms` }}>
      {children}
    </div>
  )
}

export default function CompanyHome() {
  const [heroIn, setHeroIn] = useState(false)
  useEffect(() => { const id = setTimeout(() => setHeroIn(true), 80); return () => clearTimeout(id) }, [])
  const heroStep = (i: number): CSSProperties => ({ opacity: heroIn ? 1 : 0, transform: heroIn ? 'translateY(0)' : 'translateY(18px)', transition: `opacity 0.8s ease ${i * 160}ms, transform 0.8s ease ${i * 160}ms` })

  // 疑似3D視差：マウス（PC）＋スクロール（スマホ）で奥行きレイヤーが動く
  const [par, setPar] = useState({ x: 0, y: 0 })
  const [sy, setSy] = useState(0)
  useEffect(() => {
    const onScroll = () => setSy(window.scrollY)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const onHeroMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setPar({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 })
  }
  // 遠景/中景/近景の3レイヤー（fが大きいほど手前＝大きく動く）
  const HERO_LAYERS = [
    { f: 6, blur: 1.5, size: 16, op: 0.10, items: [['🌿', 8, 18], ['🌱', 78, 12], ['🌸', 30, 70]] as [string, number, number][] },
    { f: 14, blur: 0.5, size: 22, op: 0.16, items: [['💚', 88, 40], ['🌳', 14, 60], ['🌱', 60, 20]] as [string, number, number][] },
    { f: 26, blur: 0, size: 30, op: 0.22, items: [['🌸', 72, 74], ['🌿', 40, 34], ['🌱', 90, 66]] as [string, number, number][] },
  ]

  return (
    <main style={{ fontFamily: 'system-ui, -apple-system, "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif', color: INK, background: '#fff', margin: 0 }}>

      {/* 1. ヒーロー（疑似3D：3層パララックス＋マウス/スクロール視差） */}
      <div onMouseMove={onHeroMove}
        style={{ background: `linear-gradient(160deg, ${DEEP} 0%, ${FOREST} 70%, #3a7d44 100%)`, color: '#fff', padding: '96px 0 84px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        {HERO_LAYERS.map((L, li) => (
          <div key={li} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', transform: `translate3d(${par.x * L.f}px, ${par.y * L.f * 0.6 - sy * L.f * 0.012}px, 0)`, transition: 'transform 0.25s ease-out', filter: L.blur ? `blur(${L.blur}px)` : 'none' }}>
            {L.items.map(([e, left, top], i) => (
              <div key={i} style={{ position: 'absolute', left: `${left}%`, top: `${top}%`, fontSize: L.size, opacity: L.op, animation: `floaty ${4 + li + i}s ease-in-out infinite` }}>{e}</div>
            ))}
          </div>
        ))}
        <div style={{ ...container, transform: `translate3d(${par.x * -6}px, ${par.y * -4}px, 0)`, transition: 'transform 0.3s ease-out' }}>
          <div style={{ ...heroStep(0), fontSize: 52, marginBottom: 12, animation: heroIn ? 'floaty 5s ease-in-out infinite' : 'none' }}>🌱</div>
          <h1 style={{ ...heroStep(1), fontSize: 44, fontWeight: 700, letterSpacing: 3, margin: '0 0 14px' }}>RSEED</h1>
          <p style={{ ...heroStep(2), fontSize: 19, color: LIGHTMOSS, margin: '0 0 8px' }}>感謝が価値になる世界をつくる</p>
          <p style={{ ...heroStep(2), fontSize: 13, color: MOSS, letterSpacing: 1, marginBottom: 30 }}>A world where gratitude becomes value.</p>
          <div style={{ ...heroStep(3), display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="/" style={{ display: 'inline-block', padding: '14px 32px', borderRadius: 30, background: '#fff', color: FOREST, fontWeight: 700, fontSize: 15, textDecoration: 'none' }}>アプリを使ってみる →</a>
            <a href="mailto:rita.sunada@rseed.xyz" style={{ display: 'inline-block', padding: '14px 32px', borderRadius: 30, background: 'transparent', color: '#fff', fontWeight: 600, fontSize: 15, textDecoration: 'none', border: '1.5px solid rgba(255,255,255,0.55)' }}>お問い合わせ</a>
          </div>
        </div>
      </div>

      {/* 2. ニュース */}
      <div style={{ ...section, padding: '48px 0', background: '#fff' }}>
        <div style={container}>
          <Reveal>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 14 }}>
              <h2 style={{ ...h2, marginBottom: 0, fontSize: 20 }}>お知らせ</h2>
              <span style={{ color: MUTED, fontSize: 11, letterSpacing: 1 }}>NEWS</span>
            </div>
            {[
              { d: '2026.07', txt: 'RSEED v6.0 大型アップデートを公開（スタミナ制ありがとう・みんなの木・釣り・掲示板など）' },
              { d: '2026.07', txt: '公式サイト・アプリを rseed.xyz で本番公開しました' },
              { d: '2026.07', txt: '法人設立の準備を進めています（社名は決定次第お知らせします）' },
            ].map((n, i) => (
              <div key={i} style={{ display: 'flex', gap: 18, padding: '13px 4px', borderBottom: '1px solid #edf3e8', alignItems: 'baseline' }}>
                <div style={{ color: MOSS, fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>{n.d}</div>
                <div style={{ color: INK, fontSize: 14, lineHeight: 1.7 }}>{n.txt}</div>
              </div>
            ))}
          </Reveal>
        </div>
      </div>

      {/* 3. ビジョン */}
      <div style={{ ...section, background: CREAM }}>
        <div style={container}>
          <Reveal>
            <h2 style={h2}>私たちのビジョン</h2>
            <p style={lead}>
              「ありがとう」という気持ちには、本当は大きな価値があるはずです。RSEEDは、その感謝そのものに価値を持たせる
              <strong>“感謝の経済圏”</strong>をつくる取り組みです。
            </p>
            <p style={{ ...lead, marginTop: 14 }}>
              誰かが得をすれば誰かが損をする——そんな奪い合いではなく、<strong>感謝を送り合うほど、みんなが豊かになる</strong>。
              私たちはこれを「ポジティブサム」と呼び、すべての設計の軸にしています。
            </p>
            <div style={{ marginTop: 26, padding: '18px 22px', background: '#fff', borderRadius: 16, border: '1px solid #dcebcb', display: 'inline-block' }}>
              <span style={{ color: FOREST, fontSize: 17, fontWeight: 700 }}>「誰も損せず、みんなで育てる」</span>
            </div>
          </Reveal>
        </div>
      </div>

      {/* 4. 事業①RSEED */}
      <div style={section}>
        <div style={container}>
          <Reveal>
            <div style={{ color: MOSS, fontSize: 12, fontWeight: 700, letterSpacing: 2, marginBottom: 4 }}>SERVICE 01</div>
            <h2 style={h2}>感謝の経済圏アプリ「RSEED」</h2>
            <p style={lead}>スマホにインストールできるWebアプリ（PWA）。メール登録だけで、今すぐ「感謝が巡る」体験ができます。日本語・英語対応。</p>
          </Reveal>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, marginTop: 26 }}>
            {[
              { e: '💚', t: 'ありがとうを贈る', d: '残高を減らさず、送るほど自分も相手もコミュニティも豊かになるスタミナ制' },
              { e: '🌳', t: 'みんなの木', d: 'コミュニティ全体のありがとうで、1本の木がみんなで育つ' },
              { e: '🎣', t: 'ありがとう釣り', d: 'タイミングで魚を釣って図鑑コンプ。週間の釣り大会も開催' },
              { e: '🎋', t: 'ありがとうおみくじ', d: '誰も損しないエンタメ。使った分は全額みんなのプールへ' },
              { e: '🏆', t: '感謝が輝くランキング', d: '残高よりも「一番感謝された人」が主役になる3軸ランキング' },
              { e: '💬', t: 'みんなの掲示板', d: 'わからないことを教え合うQ&Aコミュニティ（通報・モデレーション完備）' },
            ].map((c, i) => (
              <Reveal key={i} delay={i * 90}>
                <div style={{ border: '1px solid #dcebcb', borderRadius: 16, padding: 20, height: '100%' }}>
                  <div style={{ fontSize: 30, marginBottom: 8 }}>{c.e}</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: INK, marginBottom: 6 }}>{c.t}</div>
                  <div style={{ fontSize: 13, color: MUTED, lineHeight: 1.8 }}>{c.d}</div>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <div style={{ textAlign: 'center', marginTop: 34 }}>
              <a href="/" style={{ display: 'inline-block', padding: '14px 34px', borderRadius: 30, background: FOREST, color: '#fff', fontWeight: 700, fontSize: 15, textDecoration: 'none' }}>RSEEDをはじめる →</a>
            </div>
          </Reveal>
        </div>
      </div>

      {/* 5. 事業②ローカルAIデータ分析 */}
      <div style={{ ...section, background: DEEP, color: '#fff' }}>
        <div style={container}>
          <Reveal>
            <div style={{ color: MOSS, fontSize: 12, fontWeight: 700, letterSpacing: 2, marginBottom: 4 }}>SERVICE 02</div>
            <h2 style={{ ...h2, color: '#fff' }}>ローカルAIによるデータ分析</h2>
            <p style={{ ...lead, color: '#cfe0c0' }}>
              自社サーバー上で動作する<strong style={{ color: '#fff' }}>ローカルAI（オンプレミス型AI）</strong>で、企業からお預かりしたデータを分析します。
              <strong style={{ color: '#fff' }}>データを外部クラウドに送らず、閉じた環境の中だけで扱える</strong>——それが最大の強みです。
            </p>
          </Reveal>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginTop: 26 }}>
            {[
              { e: '🔒', t: '機密データも安心', d: 'クラウドに出さず自社環境で完結。機密性の高いデータの分析に' },
              { e: '📊', t: '分析の受託', d: 'データの受け取りから分析・レポートまで一貫対応' },
              { e: '🌐', t: '分析サイトの制作', d: 'データ受け渡し・結果閲覧用のWebサイトも制作' },
            ].map((c, i) => (
              <Reveal key={i} delay={i * 110}>
                <div style={{ border: '1px solid rgba(255,255,255,0.18)', borderRadius: 16, padding: 20, height: '100%' }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{c.e}</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#fff', marginBottom: 6 }}>{c.t}</div>
                  <div style={{ fontSize: 12.5, color: '#cfe0c0', lineHeight: 1.8 }}>{c.d}</div>
                </div>
              </Reveal>
            ))}
          </div>
          {/* 分析の流れ */}
          <Reveal>
            <div style={{ marginTop: 40 }}>
              <div style={{ color: MOSS, fontSize: 13, fontWeight: 700, marginBottom: 16 }}>ご依頼の流れ</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
                {[
                  { n: '1', t: 'ご相談', d: 'メールでお気軽に' },
                  { n: '2', t: 'データお預かり', d: '安全な方法で受領' },
                  { n: '3', t: 'ローカルAIで分析', d: '自社環境内で実行' },
                  { n: '4', t: 'レポート納品', d: '結果をわかりやすく' },
                ].map((s, i) => (
                  <div key={i} style={{ background: 'rgba(255,255,255,0.07)', borderRadius: 14, padding: '16px 14px', textAlign: 'center' }}>
                    <div style={{ width: 30, height: 30, borderRadius: '50%', background: MOSS, color: DEEP, fontWeight: 800, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>{s.n}</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>{s.t}</div>
                    <div style={{ fontSize: 11, color: '#cfe0c0', marginTop: 4 }}>{s.d}</div>
                  </div>
                ))}
              </div>
              <div style={{ textAlign: 'center', marginTop: 26 }}>
                <a href="mailto:rita.sunada@rseed.xyz" style={{ display: 'inline-block', padding: '13px 30px', borderRadius: 30, background: MOSS, color: DEEP, fontWeight: 700, fontSize: 14, textDecoration: 'none' }}>分析のご相談はこちら ✉️</a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      {/* 6. 代表メッセージ */}
      <div style={{ ...section, background: CREAM }}>
        <div style={container}>
          <Reveal>
            <h2 style={h2}>代表メッセージ</h2>
            <div style={{ background: '#fff', border: '1px solid #dcebcb', borderRadius: 20, padding: '28px 26px', marginTop: 16 }}>
              <p style={{ ...lead, color: INK }}>
                私はエンジニアではありません。コードを一行も書けないところから、AIと対話を重ねて、このRSEEDをつくりました。
              </p>
              <p style={{ ...lead, color: INK, marginTop: 12 }}>
                作りながらずっと考えていたのは、「ありがとう」の居場所のことです。感謝は、渡しても減らない。むしろ渡すほど増えていく。
                それなのに、世の中の仕組みの多くは奪い合いを前提にできている。だったら、<strong>感謝が巡って、誰も損をしない仕組み</strong>を自分の手でつくってみよう——それがこの会社の始まりです。
              </p>
              <p style={{ ...lead, color: INK, marginTop: 12 }}>
                AIの力を借りれば、専門家でなくても本気のものづくりができる時代になりました。私たちはその可能性を、感謝の経済圏と、ローカルAIによるデータ分析という2つの事業で形にしていきます。
              </p>
              <div style={{ marginTop: 18, textAlign: 'right', color: MUTED, fontSize: 13 }}>代表　<span style={{ color: INK, fontWeight: 700 }}>（設立準備中）</span></div>
            </div>
          </Reveal>
        </div>
      </div>

      {/* 7. FAQ */}
      <div style={section}>
        <div style={container}>
          <Reveal>
            <h2 style={h2}>よくあるご質問</h2>
            <div style={{ marginTop: 16 }}>
              {[
                { q: 'RSEEDは無料で使えますか？', a: 'はい。メールアドレスの登録だけで、無料でご利用いただけます。スマートフォンにアプリとしてインストールも可能です。' },
                { q: 'RSEEDは投資商品ですか？', a: 'いいえ。RSEEDは現在テスト段階のアプリ内トークンで、金銭的価値を保証するものではなく、投資をおすすめするものでもありません。トークンの本格的な発行の前には、専門家（弁護士等）に確認しながら慎重に進めます。' },
                { q: 'データ分析はどうやって依頼できますか？', a: 'メール（rita.sunada@rseed.xyz）でご相談ください。データの内容・目的をうかがい、お預かり方法から分析・レポートまでご案内します。' },
                { q: '会社の正式名称はいつ決まりますか？', a: '現在設立準備中です。決定次第、本ページとお知らせでご案内します。' },
              ].map((f, i) => (
                <details key={i} style={{ borderBottom: '1px solid #edf3e8', padding: '4px 0' }}>
                  <summary style={{ cursor: 'pointer', padding: '14px 4px', fontSize: 15, fontWeight: 600, color: INK, listStyle: 'none' }}>
                    <span style={{ color: FOREST, fontWeight: 800, marginRight: 10 }}>Q.</span>{f.q}
                  </summary>
                  <div style={{ padding: '0 4px 16px 30px', fontSize: 14, color: MUTED, lineHeight: 1.9 }}>{f.a}</div>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </div>

      {/* 8. ロードマップ */}
      <div style={{ ...section, background: CREAM }}>
        <div style={container}>
          <Reveal>
            <h2 style={h2}>ロードマップ</h2>
            <div style={{ marginTop: 20 }}>
              {[
                { when: 'いま', t: 'RSEEDアプリ本番公開・機能拡充', done: true },
                { when: '準備中', t: '法人設立（社名決定・登記）', done: false },
                { when: '今後', t: 'ローカルAIデータ分析事業の拡大', done: false },
                { when: '将来', t: 'RSEED正式版へ（専門家確認のうえ慎重に）', done: false },
              ].map((r, i) => (
                <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'flex-start', padding: '14px 0', borderLeft: `3px solid ${r.done ? FOREST : '#d5e5c8'}`, paddingLeft: 18, marginLeft: 6 }}>
                  <div style={{ minWidth: 64, color: r.done ? FOREST : MOSS, fontSize: 12, fontWeight: 800, paddingTop: 2 }}>{r.when}</div>
                  <div style={{ color: INK, fontSize: 14.5, fontWeight: r.done ? 700 : 500 }}>{r.done ? '✅ ' : ''}{r.t}</div>
                </div>
              ))}
              <div style={{ color: MUTED, fontSize: 11, marginTop: 10 }}>※ 内容・時期は予定であり、変更になることがあります。</div>
            </div>
          </Reveal>
        </div>
      </div>

      {/* 9. 会社概要 */}
      <div style={section}>
        <div style={container}>
          <Reveal>
            <h2 style={h2}>会社概要</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14, marginTop: 16 }}>
              <tbody>
                {[
                  ['法人名', '未定（設立準備中）'],
                  ['事業内容', 'Webアプリ「RSEED」の開発・運営／ローカルAIによるデータ分析の受託／AIを活用したWeb制作・ソリューション事業'],
                  ['お問い合わせ', 'rita.sunada@rseed.xyz'],
                  ['ウェブサイト', 'https://rseed.xyz'],
                ].map(([k, v], i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #edf3e8' }}>
                    <th style={{ textAlign: 'left', padding: '15px 12px', width: 130, color: FOREST, fontWeight: 700, verticalAlign: 'top' }}>{k}</th>
                    <td style={{ padding: '15px 12px', color: INK, lineHeight: 1.8 }}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </div>
      </div>

      {/* 10. フッター */}
      <div style={{ background: DEEP, color: '#fff', padding: '48px 0', textAlign: 'center' }}>
        <div style={container}>
          <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 2, marginBottom: 6 }}>🌱 RSEED</div>
          <p style={{ fontSize: 12, color: MOSS, margin: '0 0 18px' }}>感謝が価値になる世界へ。</p>
          <div style={{ display: 'flex', gap: 18, justifyContent: 'center', marginBottom: 20 }}>
            <a href="/" style={{ color: LIGHTMOSS, fontSize: 12, textDecoration: 'none' }}>アプリ</a>
            <a href="mailto:rita.sunada@rseed.xyz" style={{ color: LIGHTMOSS, fontSize: 12, textDecoration: 'none' }}>お問い合わせ</a>
          </div>
          <p style={{ fontSize: 11, color: '#8aa88a', lineHeight: 1.9, maxWidth: 640, margin: '0 auto' }}>
            ※RSEEDは現在テスト段階のプロジェクトです。投資をすすめるものではありません。
            トークンの取り扱いや関連法令（資金決済法など）については、専門家に確認しながら慎重に対応してまいります。
          </p>
          <p style={{ fontSize: 11, color: '#6e8a6e', marginTop: 18 }}>© RSEED（設立準備中）</p>
        </div>
      </div>
    </main>
  )
}
