import type { CSSProperties } from 'react'

// RSEED 法人ホームページ
// ※「（要入力）」の箇所は、正式な法人情報が決まったら差し替えてください。

const FOREST = '#2c5f2d'
const DEEP = '#1a3a1e'
const MOSS = '#97bc62'
const INK = '#243524'
const MUTED = '#6e8a6e'
const CREAM = '#f4f8ef'

const wrap: CSSProperties = { fontFamily: 'system-ui, -apple-system, "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif', color: INK, background: '#fff', margin: 0 }
const container: CSSProperties = { maxWidth: 880, margin: '0 auto', padding: '0 24px' }
const section: CSSProperties = { padding: '64px 0' }
const h2: CSSProperties = { fontSize: 26, fontWeight: 700, color: FOREST, marginBottom: 8 }
const lead: CSSProperties = { fontSize: 15, color: MUTED, lineHeight: 1.9 }

export default function CompanyHome() {
  return (
    <main style={wrap}>
      {/* ヒーロー */}
      <div style={{ background: `linear-gradient(180deg, ${DEEP}, ${FOREST})`, color: '#fff', padding: '84px 0 72px', textAlign: 'center' }}>
        <div style={container}>
          <div style={{ fontSize: 44, marginBottom: 12 }}>🌱</div>
          <h1 style={{ fontSize: 40, fontWeight: 700, letterSpacing: 2, margin: '0 0 14px' }}>RSEED</h1>
          <p style={{ fontSize: 18, color: '#ddebcb', margin: '0 0 8px' }}>感謝が価値になる世界をつくる</p>
          <p style={{ fontSize: 13, color: MOSS, letterSpacing: 1 }}>A world where gratitude becomes value.</p>
        </div>
      </div>

      {/* ビジョン */}
      <div style={{ ...section, background: CREAM }}>
        <div style={container}>
          <h2 style={h2}>私たちのビジョン</h2>
          <p style={lead}>
            RSEEDは、「ありがとう」という感謝の気持ちそのものに価値を持たせる<strong>“感謝の経済圏”</strong>をつくる事業です。
            感謝は奪い合うものではなく、送り合うほどみんなが豊かになる——そんな<strong>ポジティブサム</strong>の世界を目指しています。
          </p>
          <p style={{ ...lead, marginTop: 14 }}>
            私たちが大切にしているのは、「誰も損せず、みんなで育てる」という考え方。
            お金持ちが偉いのではなく、<strong>一番感謝された人が輝く</strong>。その価値観を、プロダクトとして形にしています。
          </p>
        </div>
      </div>

      {/* 事業内容 */}
      <div style={section}>
        <div style={container}>
          <h2 style={h2}>事業内容</h2>
          <p style={lead}>感謝の経済圏を体験できるWebアプリ「RSEED」の開発・運営。</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 24 }}>
            {[
              { e: '💚', t: 'ありがとうを贈る', d: '感謝を送り合うことで、価値が巡る体験' },
              { e: '🏆', t: '感謝が輝くランキング', d: '残高だけでなく「一番感謝された人」が主役' },
              { e: '🤝', t: 'みんなのプール', d: '使われた分は燃やさず還元し、循環する設計' },
              { e: '🖼️', t: '感謝の履歴（NFT）', d: '投機ではなく、感謝の記録として' },
            ].map((c, i) => (
              <div key={i} style={{ border: '1px solid #dcebcb', borderRadius: 16, padding: 20 }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>{c.e}</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: INK, marginBottom: 4 }}>{c.t}</div>
                <div style={{ fontSize: 13, color: MUTED, lineHeight: 1.7 }}>{c.d}</div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <a href="/" style={{ display: 'inline-block', padding: '13px 30px', borderRadius: 30, background: FOREST, color: '#fff', fontWeight: 600, fontSize: 15, textDecoration: 'none' }}>
              アプリを使ってみる →
            </a>
          </div>
        </div>
      </div>

      {/* もうひとつの取り組み：ローカルAI */}
      <div style={{ ...section, background: DEEP, color: '#fff' }}>
        <div style={container}>
          <h2 style={{ ...h2, color: MOSS }}>もうひとつの取り組み：ローカルAIによるデータ分析</h2>
          <p style={{ ...lead, color: '#cfe0c0' }}>
            RSEEDと並行して、自社サーバー上で動作する<strong style={{ color: '#fff' }}>ローカルAI（オンプレミス型AI）</strong>を活用し、
            企業からお預かりしたデータの分析を行っています。データをクラウドに送らず、<strong style={{ color: '#fff' }}>自社環境の中だけで安全に分析できる</strong>ことが強みです。
            分析用データの受け取りから、専用Webサイトの制作までを一貫してお手伝いしています。
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginTop: 24 }}>
            {[
              { e: '📊', t: 'データ分析の受託', d: '企業から預かったデータをローカルAIで分析' },
              { e: '🔒', t: '安全なデータ環境', d: 'クラウドに出さず、自社サーバー内で完結' },
              { e: '🌐', t: '分析サイトの制作', d: 'データ受け取り・分析用のWebを制作' },
            ].map((c, i) => (
              <div key={i} style={{ border: '1px solid rgba(255,255,255,0.18)', borderRadius: 16, padding: 20 }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>{c.e}</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#fff', marginBottom: 4 }}>{c.t}</div>
                <div style={{ fontSize: 12.5, color: '#cfe0c0', lineHeight: 1.7 }}>{c.d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 会社概要 */}
      <div style={{ ...section, background: CREAM }}>
        <div style={container}>
          <h2 style={h2}>会社概要</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14, marginTop: 16 }}>
            <tbody>
              {[
                ['法人名', '（要入力：正式名称。例 合同会社RSEED）'],
                ['設立', '（要入力：設立年月）'],
                ['代表者', '（要入力：代表者名）'],
                ['所在地', '（要入力：所在地）'],
                ['事業内容', 'Webアプリ「RSEED」の開発・運営／ローカルAIによるデータ分析の受託／AIを活用したWeb制作・ソリューション事業'],
                ['お問い合わせ', 'rita.sunada@rseed.xyz'],
                ['ウェブサイト', 'https://rseed.xyz'],
              ].map(([k, v], i) => (
                <tr key={i} style={{ borderBottom: '1px solid #dcebcb' }}>
                  <th style={{ textAlign: 'left', padding: '14px 12px', width: 140, color: FOREST, fontWeight: 700, verticalAlign: 'top' }}>{k}</th>
                  <td style={{ padding: '14px 12px', color: INK, lineHeight: 1.7 }}>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* フッター */}
      <div style={{ background: DEEP, color: '#fff', padding: '40px 0', textAlign: 'center' }}>
        <div style={container}>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: 2, marginBottom: 6 }}>🌱 RSEED</div>
          <p style={{ fontSize: 12, color: MOSS, margin: '0 0 16px' }}>感謝が価値になる世界へ。</p>
          <p style={{ fontSize: 11, color: '#8aa88a', lineHeight: 1.8, maxWidth: 620, margin: '0 auto' }}>
            ※RSEEDは現在テスト段階のプロジェクトです。投資をすすめるものではありません。
            トークンの取り扱いや関連法令（資金決済法など）については、専門家に確認しながら慎重に対応してまいります。
          </p>
          <p style={{ fontSize: 11, color: '#6e8a6e', marginTop: 16 }}>© RSEED</p>
        </div>
      </div>
    </main>
  )
}
