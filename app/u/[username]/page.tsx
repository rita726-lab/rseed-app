'use client'
import { use, useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Art } from '../../art'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// page.tsx と同じ称号ロジック（公開ページ用に最小限を再掲）
const TITLE_THRESHOLDS = [
  { name: 'LEGEND', min: 500 },
  { name: 'BLOOM', min: 100 },
  { name: 'SPROUT', min: 10 },
  { name: 'SEED', min: 0 },
]
function getTitle(count: number) {
  for (const t of TITLE_THRESHOLDS) if (count >= t.min) return t.name
  return 'SEED'
}

type PublicUser = { username: string; rseed: number; arigatou_count: number; avatar?: string; garden?: (string | null)[] }

// page.tsx と同じゆれ対象（公開ページ用に再掲）
const SWAY_ITEMS = new Set(['🌱', '🌿', '🌼', '🌷', '🌸', '🌹', '🌻', '💐', '🪴'])

// page.tsx と同じ庭の成長ステージ（公開ページ用に最小限を再掲）
const GARDEN_STAGES = [
  { min: 0, bg: ['#eee4d0', '#dcc9a4'], deco: [] as string[], ja: 'つちの庭' },
  { min: 3, bg: ['#eaeccc', '#cfd9a8'], deco: ['🌱'], ja: 'めばえの庭' },
  { min: 10, bg: ['#e0f0c8', '#b8dda8'], deco: ['🌱', '🌿'], ja: 'くさはらの庭' },
  { min: 30, bg: ['#d8f0c0', '#a8d898'], deco: ['🌿', '🌼'], ja: 'はなさく庭' },
  { min: 80, bg: ['#d0eec0', '#98d0a0'], deco: ['🌼', '🌸', '🌷'], ja: 'はなばたけの庭' },
  { min: 200, bg: ['#c8ecc8', '#88c8a8'], deco: ['🌸', '🦋', '🌷'], ja: 'ちょうの舞う庭' },
  { min: 500, bg: ['#c4ead8', '#80c8b8'], deco: ['🌈', '🦋', '🌸'], ja: 'にじの庭' },
]

export default function PublicProfile({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params)
  const name = decodeURIComponent(username)
  const [user, setUser] = useState<PublicUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('users').select('username, rseed, arigatou_count, avatar, garden').eq('username', name).maybeSingle()
      setUser(data as PublicUser | null)
      setLoading(false)
    })()
  }, [name])

  const card: React.CSSProperties = { background: '#fff', border: '0.5px solid #c8e8bc', borderRadius: 20, padding: 24, width: '100%', maxWidth: 360, textAlign: 'center', boxShadow: '0 2px 16px rgba(58,125,68,0.08)' }
  const wrap: React.CSSProperties = { minHeight: '100vh', background: 'linear-gradient(180deg,#f3faef,#e8f4e0)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20, fontFamily: 'system-ui, sans-serif' }

  if (loading) {
    return <main style={wrap}><div style={{ color: '#8ab88a', fontSize: 14 }}>🌱 読み込み中... / Loading...</div></main>
  }

  if (!user) {
    return (
      <main style={wrap}>
        <div style={card}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🌱</div>
          <div style={{ color: '#3a7d44', fontSize: 15, fontWeight: 500 }}>このユーザーは見つかりませんでした</div>
          <div style={{ color: '#8ab88a', fontSize: 12, marginTop: 4 }}>User not found</div>
          <a href="/" style={{ display: 'inline-block', marginTop: 18, padding: '11px 22px', borderRadius: 30, background: '#3a7d44', color: '#fff', fontWeight: 500, fontSize: 13, textDecoration: 'none' }}>RSEEDを開く →</a>
        </div>
      </main>
    )
  }

  const title = getTitle(user.arigatou_count ?? 0)
  return (
    <main style={wrap}>
      <div style={card}>
        <div style={{ width: 76, height: 76, borderRadius: '50%', background: '#edf7e8', border: '0.5px solid #c8e8bc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: user.avatar ? 38 : 24, color: '#3a7d44', fontWeight: 500, margin: '0 auto 14px' }}>
          {user.avatar || (user.username ?? 'U').slice(0, 2).toUpperCase()}
        </div>
        <div style={{ color: '#2d4a2d', fontSize: 20, fontWeight: 600 }}>{user.username}</div>
        <div style={{ display: 'inline-block', marginTop: 8, padding: '4px 14px', borderRadius: 20, background: '#edf7e8', color: '#3a7d44', fontSize: 12, fontWeight: 500 }}>{title}</div>

        <div style={{ display: 'flex', gap: 12, marginTop: 22 }}>
          <div style={{ flex: 1, background: '#f7fbf4', borderRadius: 14, padding: '14px 8px' }}>
            <div style={{ color: '#3a7d44', fontSize: 22, fontWeight: 600, fontFamily: 'monospace' }}>💚 {user.arigatou_count ?? 0}</div>
            <div style={{ color: '#8ab88a', fontSize: 11, marginTop: 2 }}>もらったありがとう</div>
          </div>
          <div style={{ flex: 1, background: '#f7fbf4', borderRadius: 14, padding: '14px 8px' }}>
            <div style={{ color: '#3a7d44', fontSize: 22, fontWeight: 600, fontFamily: 'monospace' }}>{(user.rseed ?? 0).toFixed(2)}</div>
            <div style={{ color: '#8ab88a', fontSize: 11, marginTop: 2 }}>RSEED</div>
          </div>
        </div>

        {/* 🏡 マイガーデン（背景はありがとう数で自動成長・飾りは本人の配置） */}
        {(() => {
          const ac = user.arigatou_count ?? 0
          const gsIdx = GARDEN_STAGES.reduce((acc, s, i) => (ac >= s.min ? i : acc), 0)
          const gs = GARDEN_STAGES[gsIdx]
          const g = Array.from({ length: 12 }, (_, i) => (user.garden ?? [])[i] ?? null)
          return (
            <div style={{ marginTop: 20, textAlign: 'left' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div style={{ color: '#3a7d44', fontSize: 13, fontWeight: 600 }}>🏡 マイガーデン</div>
                <div style={{ color: '#8ab88a', fontSize: 11 }}>{gs.ja}</div>
              </div>
              <div style={{ borderRadius: 16, overflow: 'hidden', border: '0.5px solid #d4eacc', position: 'relative', background: 'linear-gradient(180deg, #cfe9f7 0%, #eaf7fd 46%, transparent 46%)' }}>
                <div style={{ position: 'absolute', top: 6, left: -40, fontSize: 18, opacity: 0.8, animation: 'drift 34s linear infinite', pointerEvents: 'none' }}>☁️</div>
                <div style={{ position: 'absolute', top: 20, left: -40, fontSize: 12, opacity: 0.5, animation: 'drift 50s linear infinite', animationDelay: '-22s', pointerEvents: 'none' }}>☁️</div>
                <div style={{ perspective: 700, paddingTop: 44, paddingBottom: 10 }}>
                  <div style={{ transform: 'rotateX(52deg)', transformStyle: 'preserve-3d', transformOrigin: 'center bottom', margin: '0 12px', borderRadius: 14, background: `linear-gradient(180deg, ${gs.bg[0]}, ${gs.bg[1]})`, boxShadow: 'inset 0 0 22px rgba(58,125,68,0.28), 0 14px 20px rgba(45,74,45,0.22)', padding: 8 }}>
                    {gs.deco.map((d, i) => [0, 1, 2].map(j => (
                      <div key={`${i}-${j}`} style={{ position: 'absolute', left: `${(i * 29 + j * 37 + 6) % 92}%`, top: `${(i * 41 + j * 27 + 15) % 80}%`, opacity: 0.6, pointerEvents: 'none', transform: 'rotateX(-52deg)', transformOrigin: 'center bottom', animation: `sway ${3.5 + ((i + j) % 3)}s ease-in-out infinite` }}><Art k={d} size={13} /></div>
                    )))}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5, position: 'relative' }}>
                      {g.map((item, i) => (
                        <div key={i} style={{ aspectRatio: '4/3', position: 'relative', transformStyle: 'preserve-3d' }}>
                          {item && (
                            <>
                              <div style={{ position: 'absolute', left: '50%', top: '52%', width: '68%', height: '38%', transform: 'translateX(-50%)', background: 'radial-gradient(ellipse at center, rgba(25,55,25,0.30), transparent 68%)', borderRadius: '50%' }} />
                              <div style={{ position: 'absolute', left: 0, right: 0, bottom: '24%', textAlign: 'center', transform: 'rotateX(-52deg)', transformOrigin: 'center bottom', filter: 'drop-shadow(0 3px 3px rgba(0,0,0,0.2))', animation: SWAY_ITEMS.has(item) ? `sway ${3.6 + (i % 3) * 0.7}s ease-in-out infinite` : 'none' }}><Art k={item} size={24} /></div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })()}

        <div style={{ color: '#a0c4a0', fontSize: 11, marginTop: 20 }}>🌱 感謝が価値になる世界、RSEED</div>
        <a href="/" style={{ display: 'inline-block', marginTop: 14, padding: '11px 24px', borderRadius: 30, background: '#3a7d44', color: '#fff', fontWeight: 500, fontSize: 13, textDecoration: 'none' }}>RSEEDを始める →</a>
      </div>
    </main>
  )
}
