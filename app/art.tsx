'use client'
// ============================================================
// RSEED アート辞書 v2（リアル版）：絵文字キー → 自作SVGイラスト
// グラデーション・光沢・多層ディテールで質感を出したセミリアル調。
// 辞書に無いキーは絵文字のまま表示（フォールバック）。
// ※SVGのgradient idはページ内で衝突しないよう、各アイテム固有の接頭辞を付ける
// ============================================================
import type { ReactNode, CSSProperties } from 'react'

const INK = '#1f2d1f'

const V = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">{children}</svg>
)

// 縦グラデ（上→下）
const LG = ({ id, a, b }: { id: string; a: string; b: string }) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} />
  </linearGradient>
)
// 球面グラデ（左上ハイライト）
const RG = ({ id, a, b }: { id: string; a: string; b: string }) => (
  <radialGradient id={id} cx="0.35" cy="0.3" r="0.85">
    <stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} />
  </radialGradient>
)
// 目（白目＋黒目＋光）
const Eye = ({ x, y, r = 3 }: { x: number; y: number; r?: number }) => (
  <g>
    <circle cx={x} cy={y} r={r + 1.2} fill="#fff" opacity="0.9" />
    <circle cx={x} cy={y} r={r} fill={INK} />
    <circle cx={x + r * 0.4} cy={y - r * 0.4} r={r * 0.38} fill="#fff" />
  </g>
)

// リアル調の魚ヘルパー：体グラデ・腹の光・エラ・ヒレ・ウロコ
const fish = (id: string, hi: string, mid: string, lo: string, extra?: ReactNode) => (
  <V>
    <defs>
      <LG id={`${id}b`} a={hi} b={lo} />
      <LG id={`${id}f`} a={mid} b={lo} />
    </defs>
    <path d="M44 32 L59 21 C57 26 56 29 56 32 C56 35 57 38 59 43 L44 32Z" fill={`url(#${id}f)`} />
    <path d="M23 21 L29 11.5 C32 14 33 17.5 32.5 21Z" fill={`url(#${id}f)`} />
    <path d="M26 43 L30 51 C33 49 34 46 33.5 43Z" fill={`url(#${id}f)`} opacity="0.9" />
    <ellipse cx="28" cy="32" rx="19.5" ry="12.5" fill={`url(#${id}b)`} />
    <path d="M12 27 C18 22 30 21 38 24 C32 22 20 23 12 27Z" fill="#fff" opacity="0.45" />
    <ellipse cx="26" cy="38.5" rx="12" ry="4.4" fill="#fff" opacity="0.28" />
    {[0, 1, 2].map(i => (
      <path key={i} d={`M${30 + i * 4.6} 25 C${33 + i * 4.6} 29 ${33 + i * 4.6} 35 ${30 + i * 4.6} 39`} stroke={lo} strokeWidth="1.1" fill="none" opacity="0.5" />
    ))}
    <path d="M40 25 C43 29 43 35 40 39" stroke={lo} strokeWidth="1.6" fill="none" opacity="0.7" />
    <Eye x={17} y={29} />
    {extra}
  </V>
)

// リアル調の花ヘルパー：花びら2層＋グラデ＋茎と葉
const flower = (id: string, pOuter: string, pInner: string, center1: string, center2: string) => (
  <V>
    <defs>
      <RG id={`${id}p`} a={pInner} b={pOuter} />
      <RG id={`${id}c`} a={center1} b={center2} />
      <LG id={`${id}s`} a="#69a55c" b="#3f7a3f" />
    </defs>
    <path d="M32 34 C31 42 31 50 32 58" stroke={`url(#${id}s)`} strokeWidth="4" strokeLinecap="round" fill="none" />
    <path d="M31.5 47 C26 43 20 43 16 46 C19 51 26 52 31.5 49Z" fill="#5f9e52" />
    <path d="M17 46.5 C22 45 27 46 31 48.5" stroke="#487d3f" strokeWidth="1" fill="none" opacity="0.7" />
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2
      return <ellipse key={i} cx={32 + Math.cos(a) * 11} cy={21 + Math.sin(a) * 11} rx="7.6" ry="5.8" fill={`url(#${id}p)`} transform={`rotate(${(a * 180) / Math.PI + 90} ${32 + Math.cos(a) * 11} ${21 + Math.sin(a) * 11})`} />
    })}
    <circle cx="32" cy="21" r="6.6" fill={`url(#${id}c)`} />
    <circle cx="30.5" cy="19.5" r="2" fill="#fff" opacity="0.5" />
  </V>
)

export const ART: Record<string, ReactNode> = {
  // ══ 木の成長 ══
  '🌰': (
    <V>
      <defs><RG id="acB" a="#b07a4b" b="#6e4526" /><LG id="acC" a="#7a5230" b="#4a2f18" /></defs>
      <path d="M32 20 C45 20 51 31 51 41 C51 53 41 59 32 59 C23 59 13 53 13 41 C13 31 19 20 32 20Z" fill="url(#acB)" />
      <path d="M20 30 C24 26 30 24 36 25" stroke="#d3a06e" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.7" />
      <path d="M32 11 C41 11 49 15 50 24 L14 24 C15 15 23 11 32 11Z" fill="url(#acC)" />
      <path d="M18 20 C22 16 28 14 34 14.5" stroke="#8f6238" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6" />
      {[0, 1, 2, 3, 4].map(i => <circle key={i} cx={19 + i * 6.5} cy={i % 2 ? 18 : 21} r="1.1" fill="#3d2712" opacity="0.7" />)}
      <rect x="30" y="5" width="4" height="7" rx="2" fill="#4a2f18" />
    </V>
  ),
  '🌱': (
    <V>
      <defs><LG id="spL" a="#8fd97a" b="#4d9147" /><LG id="spR" a="#a9e58f" b="#5fae57" /></defs>
      <path d="M32 58 C31.5 50 31.5 43 32 36" stroke="#4e8f4e" strokeWidth="4.6" strokeLinecap="round" fill="none" />
      <path d="M32 38 C29 26 19 21 10.5 23.5 C12.5 34 23 40.5 32 38Z" fill="url(#spL)" />
      <path d="M14 25.5 C19 28 26 32 31 36.5" stroke="#3f7a3f" strokeWidth="1.2" fill="none" opacity="0.6" />
      <path d="M32 34 C34.5 23 45 18.5 53.5 21 C51.5 31.5 41 38 32 34Z" fill="url(#spR)" />
      <path d="M50 23 C45 26 38 30 33 33.5" stroke="#4e8f4e" strokeWidth="1.2" fill="none" opacity="0.6" />
      <ellipse cx="32" cy="59" rx="13" ry="3" fill="#7a5230" opacity="0.4" />
    </V>
  ),
  '🌿': (
    <V>
      <defs><LG id="hbA" a="#8fd97a" b="#4d9147" /><LG id="hbB" a="#a9e58f" b="#5fae57" /></defs>
      <path d="M19 58 C25 45 30 32 45 13" stroke="#4d8a44" strokeWidth="3.6" strokeLinecap="round" fill="none" />
      {[0, 1, 2, 3, 4].map(i => (
        <g key={i}>
          <ellipse cx={25 + i * 4.8} cy={49 - i * 8.6} rx="9.2" ry="4.6" fill={i % 2 ? 'url(#hbA)' : 'url(#hbB)'} transform={`rotate(${i % 2 ? -36 : 30} ${25 + i * 4.8} ${49 - i * 8.6})`} />
          <path d={`M${25 + i * 4.8 - 7} ${49 - i * 8.6} L${25 + i * 4.8 + 7} ${49 - i * 8.6}`} stroke="#3f7a3f" strokeWidth="0.9" opacity="0.55" transform={`rotate(${i % 2 ? -36 : 30} ${25 + i * 4.8} ${49 - i * 8.6})`} />
        </g>
      ))}
    </V>
  ),
  '🪴': (
    <V>
      <defs><LG id="ppP" a="#d98156" b="#a04f2e" /><RG id="ppF" a="#7cc46a" b="#3f7a3f" /></defs>
      <path d="M20 42 L44 42 L40.5 58 L23.5 58 Z" fill="url(#ppP)" />
      <path d="M23 45 C27 46.5 37 46.5 41 45" stroke="#7a3b20" strokeWidth="1.2" fill="none" opacity="0.6" />
      <rect x="18" y="37.5" width="28" height="6.5" rx="3" fill="#b25b39" />
      <path d="M19 39.5 L45 39.5" stroke="#d98156" strokeWidth="1.4" opacity="0.7" />
      <path d="M32 38 C31.5 32 31.5 28 32 23" stroke="#4d8a44" strokeWidth="3.6" strokeLinecap="round" fill="none" />
      <circle cx="32" cy="16.5" r="9.4" fill="url(#ppF)" />
      <circle cx="23" cy="25" r="7.2" fill="url(#ppF)" /><circle cx="41" cy="25" r="7.2" fill="url(#ppF)" />
      <circle cx="29" cy="13.5" r="2.6" fill="#a9e58f" opacity="0.85" /><circle cx="20.5" cy="22" r="2" fill="#a9e58f" opacity="0.7" />
    </V>
  ),
  '🌳': (
    <V>
      <defs>
        <RG id="okC" a="#63b055" b="#356e38" /><RG id="okD" a="#7cc46a" b="#417c41" />
        <LG id="okT" a="#9a7148" b="#6b4a2c" />
      </defs>
      <path d="M28.5 58 L29 38 C30.5 39 33.5 39 35 38 L35.5 58 Z" fill="url(#okT)" />
      <path d="M31 44 C31.5 48 31.5 52 31.5 56" stroke="#553a20" strokeWidth="1.2" fill="none" opacity="0.6" />
      <path d="M29 42 C26 40 24 38 23 35" stroke="#6b4a2c" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <circle cx="32" cy="22" r="15.5" fill="url(#okC)" />
      <circle cx="19" cy="31" r="10.5" fill="url(#okD)" /><circle cx="45" cy="31" r="10.5" fill="url(#okD)" />
      <circle cx="25" cy="15" r="4.4" fill="#a9e58f" opacity="0.75" /><circle cx="38" cy="19" r="3" fill="#a9e58f" opacity="0.55" />
      <circle cx="15.5" cy="28" r="2.4" fill="#a9e58f" opacity="0.6" />
      <ellipse cx="32" cy="59" rx="15" ry="3" fill="#3f7a3f" opacity="0.3" />
    </V>
  ),
  '🌲': (
    <V>
      <defs><LG id="pnA" a="#4e9350" b="#2c5f36" /><LG id="pnT" a="#8a6240" b="#5d4026" /></defs>
      <path d="M29.5 58 L30 47 L34 47 L34.5 58 Z" fill="url(#pnT)" />
      <path d="M32 5 L47 27 L38.5 27 L51 43 L40.5 43 L53 53 L11 53 L23.5 43 L13 43 L25.5 27 L17 27 Z" fill="url(#pnA)" />
      <path d="M32 5 L47 27 L38.5 27 L44 34 L20 34 L25.5 27 L17 27 Z" fill="#5fa858" opacity="0.75" />
      <path d="M32 10 L40 22 M32 22 L42 36 M32 36 L44 49" stroke="#24522c" strokeWidth="1.2" opacity="0.4" />
      <path d="M32 5 L24 17 C27 15 30 14 32 14.5Z" fill="#7cc46a" opacity="0.6" />
    </V>
  ),
  '🎄': (
    <V>
      <defs><LG id="xmA" a="#4e9350" b="#2c5f36" /><RG id="xmS" a="#ffe9a8" b="#e2a33a" /></defs>
      <path d="M30 58 L30 50 L34 50 L34 58 Z" fill="#6b4a2c" />
      <path d="M32 6 L46 25 L38 25 L50 40 L40 40 L52 52 L12 52 L24 40 L14 40 L26 25 L18 25 Z" fill="url(#xmA)" />
      <path d="M32 6 L46 25 L38 25 L43 32 L21 32 L26 25 L18 25 Z" fill="#5fa858" opacity="0.7" />
      <path d="M32 4 L33.8 8.4 L38.5 8.8 L35 11.8 L36 16.4 L32 14 L28 16.4 L29 11.8 L25.5 8.8 L30.2 8.4 Z" fill="url(#xmS)" />
      {[[26, 29, '#e2657a'], [39, 37, '#5fa8dd'], [29, 46, '#f0c04a'], [42, 48, '#e2657a'], [23, 44, '#c98ac8']].map(([x, y, c], i) => (
        <g key={i}><circle cx={Number(x)} cy={Number(y)} r="2.6" fill={String(c)} /><circle cx={Number(x) - 0.8} cy={Number(y) - 0.8} r="0.9" fill="#fff" opacity="0.8" /></g>
      ))}
      <path d="M20 34 C26 37 38 37 44 34" stroke="#f6d885" strokeWidth="1.6" fill="none" opacity="0.8" />
    </V>
  ),

  // ══ 庭の飾り ══
  '🪨': (
    <V>
      <defs><RG id="rkA" a="#c3cacd" b="#7d888e" /><LG id="rkB" a="#aeb6ba" b="#6e7a80" /></defs>
      <path d="M13 52 C9 44 15 33 26 31 C30 23 45 23 49 31 C57 33 59 46 53 52 Z" fill="url(#rkA)" />
      <path d="M26 31 C30 23 45 23 49 31 C48 36 44 39 38 39 C31 39 27 36 26 31Z" fill="url(#rkB)" opacity="0.7" />
      <path d="M20 37 C26 33 38 33 45 39 M28 45 C33 43 40 43 45 46" stroke="#5d686e" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.6" />
      <path d="M17 40 C21 36 27 34 33 34" stroke="#e4e9eb" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.85" />
    </V>
  ),
  '🪵': (
    <V>
      <defs><LG id="lgA" a="#b98457" b="#8a5c34" /></defs>
      <rect x="7" y="29" width="43" height="19" rx="9.5" fill="url(#lgA)" />
      <path d="M12 34 L34 34 M10 40 L30 40 M14 45 L36 45" stroke="#6e4526" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
      <ellipse cx="51" cy="38.5" rx="7.5" ry="9.5" fill="#ecd0a8" />
      <ellipse cx="51" cy="38.5" rx="5" ry="6.6" fill="none" stroke="#c99a68" strokeWidth="1.4" opacity="0.8" />
      <ellipse cx="51" cy="38.5" rx="2.4" ry="3.2" fill="#b0824e" />
      <path d="M10 32 C16 30 26 30 34 31" stroke="#d3a06e" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.7" />
    </V>
  ),
  '🌼': flower('mg', '#f2c14e', '#fdeeb0', '#e8a020', '#b87914'),
  '🌸': flower('sk', '#eb9dbb', '#fad7e4', '#f2b23e', '#d18a1f'),
  '🌷': (
    <V>
      <defs><LG id="tlA" a="#f286a0" b="#c93a58" /><LG id="tlS" a="#69a55c" b="#3f7a3f" /></defs>
      <path d="M32 34 C31.5 42 31.5 50 32 58" stroke="url(#tlS)" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M31.5 50 C26 45 19 45 15 48 C18.5 53.5 26.5 54 31.5 51.5Z" fill="#5f9e52" />
      <path d="M20 15 C20 9 26.5 9 26.5 15.5 L26.5 12 C26.5 6.5 37.5 6.5 37.5 12 L37.5 15.5 C37.5 9 44 9 44 15 L44 24 C44 33 38 37 32 37 C26 37 20 33 20 24 Z" fill="url(#tlA)" />
      <path d="M26.5 12 L26.5 26 M37.5 12 L37.5 26" stroke="#b02c48" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
      <path d="M22 15 C22.5 20 24 26 27 30" stroke="#fbb8c8" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.8" />
    </V>
  ),
  '🌹': (
    <V>
      <defs><RG id="rsA" a="#f06078" b="#a81f38" /><LG id="rsS" a="#69a55c" b="#3f7a3f" /></defs>
      <path d="M32 36 C31.5 44 31.5 51 32 58" stroke="url(#rsS)" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M32.5 48 C38 44 44 44 48 47 C44.5 52 37 52.5 32.5 50Z" fill="#5f9e52" />
      <path d="M27 40 L29 44 M37 40 L35 44" stroke="#3f7a3f" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="32" cy="21.5" r="13.5" fill="url(#rsA)" />
      <path d="M32 9.5 C39.5 11 43 18 40 24.5 C37 30 27 30 24.5 24 C22 18.5 25.5 11.5 32 9.5Z" fill="#e04a63" opacity="0.85" />
      <path d="M32 13.5 C36.5 14.5 38.5 19 36.5 23 C34.5 26.5 28.5 26 27 22.5 C25.5 19 28 14.5 32 13.5Z" fill="#f27d90" />
      <path d="M32 17.5 C34.5 18 35.5 20.5 34.3 22.6 C33 24.5 29.8 24 29.1 22 C28.4 20 30 17.8 32 17.5Z" fill="#fba7b5" />
      <path d="M23 15 C21 18 20.5 22 22 26" stroke="#fba7b5" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.7" />
    </V>
  ),
  '🌻': (
    <V>
      <defs><RG id="sfC" a="#9a6a38" b="#5d3a1a" /><LG id="sfP" a="#ffd75e" b="#e8a020" /><LG id="sfS" a="#69a55c" b="#3f7a3f" /></defs>
      <path d="M32 38 C31.5 45 31.5 52 32 58" stroke="url(#sfS)" strokeWidth="4.8" strokeLinecap="round" fill="none" />
      <path d="M31.5 50 C25 45 18 45.5 14 49 C18 54 26.5 54 31.5 51.5Z" fill="#5f9e52" />
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2
        return <ellipse key={i} cx={32 + Math.cos(a) * 13} cy={21 + Math.sin(a) * 13} rx="6" ry="3.4" fill="url(#sfP)" transform={`rotate(${(a * 180) / Math.PI} ${32 + Math.cos(a) * 13} ${21 + Math.sin(a) * 13})`} />
      })}
      <circle cx="32" cy="21" r="8.4" fill="url(#sfC)" />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2
        return <circle key={i} cx={32 + Math.cos(a) * 4} cy={21 + Math.sin(a) * 4} r="0.9" fill="#3d2712" opacity="0.8" />
      })}
      <circle cx="29" cy="18" r="2.2" fill="#c89058" opacity="0.6" />
    </V>
  ),
  '💐': (
    <V>
      <defs><LG id="bqW" a="#e8c2e6" b="#b678b4" /></defs>
      <path d="M23.5 40 L40.5 40 L36.5 58 L27.5 58 Z" fill="url(#bqW)" />
      <path d="M23.5 40 L40.5 40 L39.5 45.5 L24.5 45.5 Z" fill="#a561a3" opacity="0.75" />
      <path d="M27 47 C30 48.5 34 48.5 37 47" stroke="#8f4b8d" strokeWidth="1.4" fill="none" opacity="0.6" />
      {[[21, 21, '#e04a63'], [32, 14, '#f2c14e'], [43, 21, '#eb9dbb'], [26, 29, '#6aa8d8'], [38, 29, '#e04a63']].map(([x, y, c], i) => (
        <g key={i}>
          <path d={`M${x} ${Number(y) + 6} C${(Number(x) + 32) / 2} ${Number(y) + 14} ${(Number(x) + 32) / 2} 36 32 42`} stroke="#4d8a44" strokeWidth="2.2" fill="none" />
          {Array.from({ length: 6 }, (_, j) => {
            const a = (j / 6) * Math.PI * 2
            return <circle key={j} cx={Number(x) + Math.cos(a) * 4.6} cy={Number(y) + Math.sin(a) * 4.6} r="3.4" fill={String(c)} />
          })}
          <circle cx={Number(x)} cy={Number(y)} r="2.8" fill="#fff3bf" />
        </g>
      ))}
    </V>
  ),
  '⛲': (
    <V>
      <defs><LG id="ftS" a="#cdd6da" b="#8d989e" /><RG id="ftW" a="#d8f0fb" b="#7fc0e4" /></defs>
      <path d="M11 50 L53 50 L48.5 58 L15.5 58 Z" fill="url(#ftS)" />
      <ellipse cx="32" cy="50" rx="21" ry="5.4" fill="url(#ftW)" />
      <ellipse cx="32" cy="50" rx="21" ry="5.4" fill="none" stroke="#a9b6bc" strokeWidth="1.4" />
      <path d="M28.5 33 L35.5 33 L34.5 48 L29.5 48 Z" fill="#a9b3b8" />
      <ellipse cx="32" cy="33" rx="9.4" ry="3" fill="url(#ftS)" />
      <path d="M32 29.5 C31.7 24 31.7 19 32 13.5" stroke="#a5dcf2" strokeWidth="3.2" strokeLinecap="round" fill="none" />
      <path d="M32 13.5 C26.5 17.5 24 24 25 30.5 M32 13.5 C37.5 17.5 40 24 39 30.5" stroke="#a5dcf2" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.9" />
      <path d="M32 13.5 C22 16 18 24 18.5 31 M32 13.5 C42 16 46 24 45.5 31" stroke="#c8ebf8" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.7" />
      <circle cx="32" cy="11.5" r="2.8" fill="#d8f0fb" />
      <circle cx="24" cy="47" r="1.2" fill="#fff" opacity="0.85" /><circle cx="40" cy="48" r="1" fill="#fff" opacity="0.8" />
    </V>
  ),
  '🏰': (
    <V>
      <defs><LG id="csA" a="#e6eaee" b="#adb8c2" /><LG id="csB" a="#cdd5dc" b="#93a0ac" /><LG id="csR" a="#e8637a" b="#b02c48" /></defs>
      <rect x="13" y="27" width="11" height="29" fill="url(#csB)" />
      <rect x="40" y="27" width="11" height="29" fill="url(#csB)" />
      <rect x="22" y="33" width="20" height="23" fill="url(#csA)" />
      <path d="M13 27 L13 21 L16.3 21 L16.3 24 L20.7 24 L20.7 21 L24 21 L24 27 Z" fill="#8d99a5" />
      <path d="M40 27 L40 21 L43.3 21 L43.3 24 L47.7 24 L47.7 21 L51 21 L51 27 Z" fill="#8d99a5" />
      <path d="M22 33 L22 29 L25 29 L25 31 L29 31 L29 29 L35 29 L35 31 L39 31 L39 29 L42 29 L42 33 Z" fill="#9daab6" />
      <path d="M18.5 21 L18.5 10 L27.5 13.5 L18.5 17 Z" fill="url(#csR)" />
      <path d="M45.5 21 L45.5 10 L54.5 13.5 L45.5 17 Z" fill="#3a7d44" />
      <path d="M28 56 L28 44 C28 38.5 36 38.5 36 44 L36 56 Z" fill="#5d4a34" />
      <path d="M30 44 C30 47 30 51 30 54" stroke="#3d3020" strokeWidth="1" opacity="0.6" />
      <circle cx="34" cy="49" r="0.9" fill="#c9a86a" />
      {[[17, 33], [17, 42], [46, 33], [46, 42]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y} L${Number(x) + 3.4} ${y} L${Number(x) + 3.4} ${Number(y) + 4} C${Number(x) + 3.4} ${Number(y) + 5.6} ${x} ${Number(y) + 5.6} ${x} ${Number(y) + 4}Z`} fill="#6e7f8f" />
      ))}
      <rect x="25.5" y="36" width="4" height="5.4" rx="2" fill="#7fa8c8" /><rect x="34.5" y="36" width="4" height="5.4" rx="2" fill="#7fa8c8" />
      <path d="M13 27 L24 27 M40 27 L51 27" stroke="#7d8b98" strokeWidth="1.2" />
    </V>
  ),

  // ══ 魚図鑑 ══
  '🐟': fish('iw', '#a8cfe8', '#7fb3d3', '#4e7fa5', (
    <path d="M17 24 C24 21 34 21 40 25" stroke="#d5e8f4" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.8" />
  )),
  '🐠': fish('tp', '#ffc372', '#f0a35e', '#c97a2e', (
    <g>
      <path d="M25 21 C27 28 27 36 25 43" stroke="#fff" strokeWidth="4" opacity="0.75" fill="none" />
      <path d="M34 20.5 C36.5 28 36.5 36 34 43.5" stroke="#5f88c4" strokeWidth="4.4" opacity="0.85" fill="none" />
    </g>
  )),
  '🦐': (
    <V>
      <defs><LG id="ebA" a="#f8a888" b="#d9603e" /></defs>
      <path d="M18 24 C34 13 53 24 53 36 C53 48 40 55 29 52.5 C35.5 48 39.5 42 37.5 35.5 C29.5 40 19.5 36 18 24Z" fill="url(#ebA)" />
      <path d="M22 27 C28 25 34 26 38 30 M26 33 C31 32 35 33.5 38 36.5" stroke="#c14f30" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.6" />
      <path d="M24 45.5 C27.5 43.5 31.5 43.5 33.5 45.5 M27.5 50.5 C30.5 48.5 33.5 48.5 35.5 50.5" stroke="#e8795a" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M18 24 C12 20 10 13 12 8.5 M18 24 C13.5 17.5 15.5 11 20 8" stroke="#d9603e" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M22 21 C25 15 30 12 35 12" stroke="#f8c0aa" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.8" />
      <Eye x={24} y={26} r={2.4} />
    </V>
  ),
  '🐡': (
    <V>
      <defs><RG id="fgA" a="#f8e0a0" b="#d9ab50" /></defs>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2
        return <path key={i} d={`M${32 + Math.cos(a) * 14.5} ${32 + Math.sin(a) * 14.5} L${32 + Math.cos(a) * 22.5} ${32 + Math.sin(a) * 22.5}`} stroke="#c19540" strokeWidth="2.4" strokeLinecap="round" />
      })}
      <circle cx="32" cy="32" r="16.5" fill="url(#fgA)" />
      <path d="M20 26 C26 21 38 21 44 26" stroke="#fdf2cc" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.9" />
      {[[38, 36], [42, 30], [35, 42]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill="#b58e3e" opacity="0.7" />)}
      <Eye x={25} y={28} />
      <path d="M27 39 C30.5 41.5 35 41.5 38.5 39" stroke="#9a7530" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </V>
  ),
  '🦑': (
    <V>
      <defs><LG id="ikA" a="#f5c8d3" b="#d489a0" /><LG id="ikB" a="#fadce3" b="#e8a8bc" /></defs>
      <path d="M32 5 L43 26 L21 26 Z" fill="url(#ikA)" />
      <path d="M32 9 L38 22 L26 22 Z" fill="#fadce3" opacity="0.6" />
      <ellipse cx="32" cy="30" rx="10.5" ry="9.4" fill="url(#ikB)" />
      {[-8, -4, 0, 4, 8].map((dx, i) => (
        <path key={i} d={`M${32 + dx} 37.5 C${32 + dx * 1.6} 46 ${32 + dx * 1.3} 52 ${32 + dx * 1.9} 57.5`} stroke="url(#ikA)" strokeWidth="3.6" strokeLinecap="round" fill="none" />
      ))}
      <Eye x={27} y={29} r={2.6} /><Eye x={37} y={29} r={2.6} />
    </V>
  ),
  '🦀': (
    <V>
      <defs><RG id="knA" a="#f28063" b="#c43e28" /></defs>
      <path d="M18 33 C10 31 7.5 23 9.5 16.5 C16 18.5 20 25 20 31.5 M46 33 C54 31 56.5 23 54.5 16.5 C48 18.5 44 25 44 31.5" stroke="#d95540" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M8 13 C11 11 15.5 11.5 17.5 15 C15.5 18.5 10.5 19 8 16 C7 15 7 14 8 13Z" fill="#e86a50" />
      <path d="M56 13 C53 11 48.5 11.5 46.5 15 C48.5 18.5 53.5 19 56 16 C57 15 57 14 56 13Z" fill="#e86a50" />
      <path d="M9 12.5 L14 17 M55 12.5 L50 17" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
      {[-11, -5, 5, 11].map((dx, i) => <path key={i} d={`M${32 + dx * 1.3} 47 C${32 + dx * 1.6} 51 ${32 + dx * 1.8} 54 ${32 + dx * 2} 56.5`} stroke="#b23820" strokeWidth="2.8" strokeLinecap="round" fill="none" />)}
      <ellipse cx="32" cy="38" rx="16.5" ry="11.5" fill="url(#knA)" />
      <path d="M20 33 C26 29 38 29 44 33" stroke="#fba088" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.8" />
      <path d="M26 45 C30 47 34 47 38 45" stroke="#a83218" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.7" />
      <Eye x={26} y={35} r={2.6} /><Eye x={38} y={35} r={2.6} />
    </V>
  ),
  '🐢': (
    <V>
      <defs><RG id="kmA" a="#79b866" b="#41793c" /><RG id="kmS" a="#b3dc8e" b="#6fa054" /></defs>
      <path d="M17 43 L13 50.5 M28 46 L26 53 M38 46 L40 53" stroke="#6fae5c" strokeWidth="4.4" strokeLinecap="round" />
      <circle cx="51" cy="27" r="6.8" fill="#7cbe68" />
      <path d="M48 23 C50 21.5 53 21.5 55 23.5" stroke="#a9d88e" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.8" />
      <Eye x={53} y={25.5} r={1.8} />
      <ellipse cx="31" cy="34" rx="18" ry="13.5" fill="url(#kmA)" />
      <path d="M21 25.5 L31 21 L41 25.5 L43.5 35.5 L36 43.5 L26 43.5 L18.5 35.5 Z" fill="url(#kmS)" />
      <path d="M31 21 L31 43.5 M21 25.5 L43.5 35.5 M41 25.5 L18.5 35.5" stroke="#578a46" strokeWidth="1.6" opacity="0.65" />
      <path d="M23 27 L39 27" stroke="#cfe8b4" strokeWidth="1.2" opacity="0.6" />
    </V>
  ),
  '🦞': (
    <V>
      <defs><LG id="lbA" a="#ef6a5a" b="#b1281e" /></defs>
      <path d="M24 31 C15.5 27 11.5 19 13.5 11 C20 13 24.5 20 25.5 27.5 M24 41 C15.5 45 11.5 53 13.5 59 C20 57 24.5 51 25.5 43.5" stroke="#d94838" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M12.5 10 C15.5 7.5 20 8 22 12 C20 15.5 15 16 12.5 13.5 C11.5 12.5 11.5 11 12.5 10Z" fill="#e85c4c" />
      <path d="M12.5 58 C15.5 60.5 20 60 22 56 C20 52.5 15 52 12.5 54.5 C11.5 55.5 11.5 57 12.5 58Z" fill="#e85c4c" />
      <ellipse cx="35" cy="35" rx="13" ry="8.6" fill="url(#lbA)" />
      <path d="M27 30 C32 27.5 39 27.5 43 30.5" stroke="#f89888" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.8" />
      <path d="M30 35 L42 35 M31 39 L41 39" stroke="#8f1c12" strokeWidth="1.2" opacity="0.55" />
      <path d="M47 35 L59 29 C57 32 56.5 34 56.5 35 C56.5 36 57 38 59 41 L47 35Z" fill="#d94838" />
      <path d="M28 27 C27 23 28 19 31 17 M34 27 C34 23.5 35.5 20.5 38 19" stroke="#b1281e" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <Eye x={30} y={32} r={2.2} />
    </V>
  ),
  '🐙': (
    <V>
      <defs><RG id="tkA" a="#eba0c4" b="#b95588" /></defs>
      {[-13, -6.5, 0, 6.5, 13].map((dx, i) => (
        <path key={i} d={`M${32 + dx} 37 C${32 + dx * 1.55} 45.5 ${32 + dx * 1.15} 52 ${32 + dx * 1.75} 56.5`} stroke="url(#tkA)" strokeWidth="4.6" strokeLinecap="round" fill="none" />
      ))}
      {[-13, 0, 13].map((dx, i) => <circle key={i} cx={32 + dx * 1.5} cy={52} r="1.2" fill="#8f3a66" opacity="0.6" />)}
      <circle cx="32" cy="25" r="15.5" fill="url(#tkA)" />
      <path d="M20 18 C25 13 39 13 44 18" stroke="#f8cade" strokeWidth="2.8" strokeLinecap="round" fill="none" opacity="0.85" />
      <Eye x={26} y={25} r={3} /><Eye x={38} y={25} r={3} />
      <path d="M28 33 C30.5 35.5 33.5 35.5 36 33" stroke="#8f3a66" strokeWidth="2" strokeLinecap="round" fill="none" />
      <circle cx="22" cy="31" r="2.2" fill="#f2a8cc" opacity="0.8" /><circle cx="42" cy="31" r="2.2" fill="#f2a8cc" opacity="0.8" />
    </V>
  ),
  '🦭': (
    <V>
      <defs><RG id="azA" a="#ccd5dc" b="#8e9aa5" /></defs>
      <path d="M13 46 C13 29 22 17 34 17 C46.5 17 52.5 30 50.5 42 C56.5 42 58.5 48 56.5 52.5 L44 52.5 C37 55 19.5 54.5 13 46Z" fill="url(#azA)" />
      <path d="M11.5 52.5 C7.5 48.5 7.5 42 11.5 39.5 C15.5 42 15.5 48.5 11.5 52.5Z" fill="#a3aeb8" />
      <path d="M20 26 C25 21 32 19 38 20.5" stroke="#eef2f5" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.9" />
      <Eye x={39} y={27} r={2.6} />
      <ellipse cx="46.5" cy="33.5" rx="2.4" ry="1.8" fill="#6e7a84" />
      <path d="M43 37 C45.5 38.5 49 38.5 51.5 37 M46.5 35 L46.5 38.5" stroke="#7d8992" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <path d="M49 30 L54 28.5 M49.5 32 L55 32" stroke="#b8c2ca" strokeWidth="1.1" strokeLinecap="round" />
    </V>
  ),
  '🐬': (
    <V>
      <defs><LG id="irA" a="#8fc4ea" b="#4a7fc0" /></defs>
      <path d="M9 40 C13.5 25.5 28 15.5 44.5 19.5 C53 21.5 57.5 28 55.5 34 C51 44.5 36.5 50.5 24 48.5 C17.5 47.5 11 44.5 9 40Z" fill="url(#irA)" />
      <path d="M33.5 17.5 C35.5 11 40 8.5 44.5 8.5 C43.5 14.5 40.5 19 36 20.5Z" fill="#5f94cc" />
      <path d="M9 40 C5.5 42 3.5 46.5 3.5 51 C9 49.5 13 46.5 14 42Z" fill="#5f94cc" />
      <path d="M13 37 C22 30 37 27.5 50 30.5" stroke="#c8e2f5" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.85" />
      <path d="M30 46 C33 43.5 36 42.5 40 43" stroke="#3d6ba8" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6" />
      <Eye x={46} y={25} r={2.4} />
      <path d="M52 30 L57 29" stroke="#3d6ba8" strokeWidth="1.8" strokeLinecap="round" />
    </V>
  ),
  '🦈': (
    <V>
      <defs><LG id="smA" a="#9fb2c0" b="#5d7181" /></defs>
      <path d="M7 38 C13.5 26 30 19.5 48.5 23.5 C55 25.5 59 31.5 57 35.5 C51 44 33 48.5 18 44.5 C12.5 42.5 8.5 40.5 7 38Z" fill="url(#smA)" />
      <path d="M29 21.5 C29 12.5 33.5 8.5 38 6.5 C39.5 13 37.5 19.5 33.5 22.5Z" fill="#74879a" />
      <path d="M7 38 C4 40 2 44.5 2 48.5 C7.5 46.5 10.5 43.5 11.5 40Z" fill="#74879a" />
      <path d="M40 45 C41 48 43 50 46 51 C46.5 47.5 45 44.5 42.5 43Z" fill="#74879a" />
      <path d="M15 40 C26 44.5 41 42.5 51 36 C53 40 49 44.5 42.5 45.5 C31.5 47.5 19 45.5 15 40Z" fill="#eef2f5" />
      <Eye x={47} y={28} r={2.4} />
      <path d="M50.5 34 C52.5 33.6 54 33.4 55.5 33.4" stroke="#42525f" strokeWidth="2" strokeLinecap="round" />
      <path d="M44 36 L46 38 M47.5 35.5 L49.5 37.5" stroke="#eef2f5" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M22 30 L24 34 M28 28.5 L30 33 M34 28 L35.5 32.5" stroke="#4d5f6d" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
    </V>
  ),
  '🐉': (
    <V>
      <defs><LG id="tzA" a="#7fd4c0" b="#3d8a78" /><RG id="tzH" a="#96e2cf" b="#4e9e8c" /></defs>
      <path d="M36 12 C46.5 14 49 24.5 43 30.5 C39 34.5 34.5 38 34.5 44 C34.5 50 38.5 52 42.5 52 C38.5 58.5 27.5 58.5 25.5 50 C23.5 41.5 30 35.5 34 31.5 C38 27.5 40 22 36 20 C32 18 28 22 28 26.5 L21.5 24.5 C21.5 14.5 28 9.5 36 12Z" fill="url(#tzA)" />
      <path d="M34 32 C31 35.5 27 40 26.5 46 M36 22 C37.5 25 36.5 28 34.5 30.5" stroke="#2f6e5e" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.6" />
      {[0, 1, 2, 3].map(i => <circle key={i} cx={33 - i * 1.5} cy={36 + i * 5} r="1.3" fill="#bff0e2" opacity="0.8" />)}
      <circle cx="36" cy="15.5" r="7.4" fill="url(#tzH)" />
      <path d="M30 9.5 L25.5 4 M35 7.5 L34 2.5 M40 8.5 L42.5 4" stroke="#3d8a78" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M43 17.5 C46.5 17.5 49 20 49 23.5" stroke="#3d8a78" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <Eye x={38.5} y={14} r={2.2} />
    </V>
  ),
  '🐋': (
    <V>
      <defs><LG id="kjA" a="#7fa8dd" b="#42679f" /></defs>
      <path d="M5 40 C7.5 27.5 20 19.5 36.5 21.5 C51 23.5 59 32 57 40 C55 46.5 44.5 51 30 51 C17.5 51 7 46.5 5 40Z" fill="url(#kjA)" />
      <path d="M49.5 44.5 C53.5 47 58 47 60.5 44.5 C58.5 51 51.5 53 47.5 50.5Z" fill="#5580ba" />
      <path d="M9 40 C18 35 34 33 49 35.5" stroke="#adc8ea" strokeWidth="4.4" strokeLinecap="round" fill="none" opacity="0.9" />
      <path d="M10 44 C14 47 21 49 28 49.5" stroke="#38598c" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.5" />
      <Eye x={17} y={33} r={2.6} />
      <path d="M21.5 15.5 C19.5 11 19.5 7 21.5 3.5 M26 15.5 C26 11 27.5 7.5 30.5 5 M17.5 14.5 C14.5 11.5 13.5 8 14.5 4.5" stroke="#a5dcf2" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <circle cx="22" cy="2.5" r="1.4" fill="#c8ebf8" /><circle cx="30" cy="4" r="1.1" fill="#c8ebf8" /><circle cx="14.5" cy="3.5" r="1" fill="#c8ebf8" />
    </V>
  ),
  '🧜‍♀️': (
    <V>
      <defs><LG id="mmT" a="#7fd4c0" b="#3d8a78" /><RG id="mmS" a="#fbd9b8" b="#e8b088" /><LG id="mmH" a="#e08a56" b="#a8542c" /></defs>
      <path d="M26 34 C24 44 26 50 30 54.5 C26 56.5 20 56.5 17.5 52.5 C23.5 52.5 26 48 24 44Z" fill="url(#mmT)" />
      <path d="M38 34 C40 44 38 50 34 54.5 C38 56.5 44 56.5 46.5 52.5 C40.5 52.5 38 48 40 44Z" fill="url(#mmT)" />
      <path d="M26 33 C26 42 30 48.5 32 50.5 C34 48.5 38 42 38 33 C34 37 30 37 26 33Z" fill="#6ec4b2" />
      <path d="M29 38 L35 38 M28.5 43 L35.5 43 M30 48 L34 48" stroke="#4e9e8c" strokeWidth="1.1" opacity="0.65" />
      <path d="M27.5 52.5 C24 58 19.5 59.5 15.5 58.5 M36.5 52.5 C40 58 44.5 59.5 48.5 58.5" stroke="#5fb4a2" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M26 21 C27.5 27.5 36.5 27.5 38 21 L38 33 C38 39 26 39 26 33 Z" fill="url(#mmS)" />
      <path d="M25 26 C21 27 19 30 19.5 33 M39 26 C43 27 45 30 44.5 33" stroke="#e8b088" strokeWidth="3.2" strokeLinecap="round" fill="none" />
      <circle cx="32" cy="14" r="8.4" fill="url(#mmS)" />
      <path d="M21.5 12 C21.5 4.5 42.5 4.5 42.5 12 C42.5 17 40.5 19.5 38 20.5 C36.5 15 27.5 15 26 20.5 C23.5 19.5 21.5 17 21.5 12Z" fill="url(#mmH)" />
      <path d="M42.5 12 C44 17 44 22 42 26 C40.5 22.5 40 18 40.5 14.5Z" fill="url(#mmH)" />
      <path d="M24 8.5 C27 6 32 5.5 36 6.5" stroke="#f2b988" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.7" />
      <circle cx="29" cy="13.5" r="1.5" fill={INK} /><circle cx="35" cy="13.5" r="1.5" fill={INK} />
      <path d="M30.5 17.5 C31.5 18.3 32.5 18.3 33.5 17.5" stroke="#c07a52" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <circle cx="26.5" cy="15.5" r="1.4" fill="#f2a0a0" opacity="0.5" /><circle cx="37.5" cy="15.5" r="1.4" fill="#f2a0a0" opacity="0.5" />
    </V>
  ),
  '🥾': (
    <V>
      <defs><LG id="btA" a="#c08a5a" b="#8a5a30" /><LG id="btS" a="#6e5030" b="#42301a" /></defs>
      <path d="M20 10 L36 10 L36 34 C42.5 36 50.5 40 52.5 46 C53.5 51 50 54 44 54 L20 54 Z" fill="url(#btA)" />
      <path d="M20 10 L36 10 L36 16.5 L20 16.5 Z" fill="#754b28" />
      <path d="M18 50 L52.5 50 C53.5 52.5 52 56.5 46 56.5 L20 56.5 C17.5 55.5 16.5 52.5 18 50Z" fill="url(#btS)" />
      <path d="M20 52.5 L50 52.5" stroke="#8a6a44" strokeWidth="1" opacity="0.6" />
      {[22, 28].map((y, i) => (
        <g key={i}>
          <circle cx="24" cy={y} r="1.6" fill="#54381e" /><circle cx="32" cy={y} r="1.6" fill="#54381e" />
          <path d={`M24 ${y} L32 ${y + (i ? -6 : 6)}`} stroke="#54381e" strokeWidth="1.4" />
        </g>
      ))}
      <path d="M38 38 C43 40 47 43 48.5 46.5" stroke="#d3a06e" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.7" />
      <path d="M22 12 C26 11 31 11 34 12" stroke="#a8784a" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.8" />
    </V>
  ),
  '🗑️': (
    <V>
      <defs><LG id="gmA" a="#b8c2c8" b="#828f96" /></defs>
      <path d="M18 20 L46 20 L42.5 56 L21.5 56 Z" fill="url(#gmA)" />
      <rect x="13.5" y="13.5" width="37" height="6.5" rx="3.2" fill="#c8d2d8" />
      <rect x="26" y="8.5" width="12" height="6" rx="3" fill="#c8d2d8" />
      <path d="M25 26 L27 50 M32 26 L32 50 M39 26 L37 50" stroke="#68757d" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M20 22 L44 22" stroke="#9aa8b0" strokeWidth="1.2" opacity="0.7" />
      <path d="M16 15.5 L48 15.5" stroke="#e4eaed" strokeWidth="1.4" opacity="0.8" />
    </V>
  ),
  '🌟': (
    <V>
      <defs><RG id="gsA" a="#ffe9a8" b="#e8a818" /></defs>
      <path d="M32 3 L39.2 21.5 L59 23 L43.8 36 L48.5 55.5 L32 44.8 L15.5 55.5 L20.2 36 L5 23 L24.8 21.5 Z" fill="url(#gsA)" />
      <path d="M32 10 L36.8 23 L50 24 L40 32.8 L43 46 L32 38.6 L21 46 L24 32.8 L14 24 L27.2 23 Z" fill="#ffd75e" opacity="0.8" />
      <path d="M26 20 L32 8 L34.5 20" stroke="#fff3c8" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.9" />
      <circle cx="53" cy="9" r="2.2" fill="#ffe9a8" /><circle cx="9" cy="45" r="1.8" fill="#ffe9a8" /><circle cx="56" cy="50" r="1.4" fill="#ffe9a8" />
    </V>
  ),

  // ══ スタンプ ══
  '🍀': (
    <V>
      <defs><RG id="clA" a="#8fd97a" b="#4d9147" /><RG id="clB" a="#a9e58f" b="#5fae57" /></defs>
      {[[0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy], i) => (
        <g key={i} transform={`rotate(${i * 90} 32 30)`}>
          <path d="M32 30 C26 18 34 12 38 18 C44 14 50 22 42 28 C38 31 34 31 32 30Z" fill={i % 2 ? 'url(#clA)' : 'url(#clB)'} />
        </g>
      ))}
      <path d="M32 32 C33.5 40 35.5 47 39.5 53.5" stroke="#4d8a44" strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="28" cy="24" r="2" fill="#d4f2c2" opacity="0.85" />
    </V>
  ),
  '🌈': (
    <V>
      {[['#e2506a', 27], ['#f0a428', 22.5], ['#f2d44e', 18], ['#6bbf5e', 13.5], ['#5f9ed8', 9]].map(([c, r], i) => (
        <path key={i} d={`M${32 - Number(r)} 45 A${r} ${r} 0 0 1 ${32 + Number(r)} 45`} stroke={String(c)} strokeWidth="4.6" fill="none" strokeLinecap="round" />
      ))}
      <g>
        <ellipse cx="8" cy="46" rx="6.4" ry="4.8" fill="#fff" /><ellipse cx="13.5" cy="48" rx="5.2" ry="4" fill="#eef4f7" /><ellipse cx="4.5" cy="48.5" rx="4" ry="3.2" fill="#f7fafc" />
      </g>
      <g>
        <ellipse cx="56" cy="46" rx="6.4" ry="4.8" fill="#fff" /><ellipse cx="50.5" cy="48" rx="5.2" ry="4" fill="#eef4f7" /><ellipse cx="59.5" cy="48.5" rx="4" ry="3.2" fill="#f7fafc" />
      </g>
    </V>
  ),
  '💎': (
    <V>
      <defs><LG id="dmA" a="#a8ecf8" b="#4fb2d8" /><LG id="dmB" a="#d8f6fc" b="#7fd4e8" /></defs>
      <path d="M18 15 L46 15 L56.5 30 L32 57 L7.5 30 Z" fill="url(#dmA)" />
      <path d="M18 15 L26 30 L7.5 30 Z M46 15 L38 30 L56.5 30 Z" fill="url(#dmB)" />
      <path d="M26 30 L32 57 L38 30 Z" fill="#8fdcf0" />
      <path d="M18 15 L32 19.5 L46 15 L38 30 L26 30 Z" fill="#bff0f8" />
      <path d="M26 30 L32 19.5 L38 30" stroke="#fff" strokeWidth="1" opacity="0.7" fill="none" />
      <path d="M21 19 L28 23.5" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.9" />
      <circle cx="44" cy="21" r="1.4" fill="#fff" opacity="0.9" />
    </V>
  ),
  '🔥': (
    <V>
      <defs><LG id="fmA" a="#f8a03c" b="#d85a18" /><LG id="fmB" a="#fcd35c" b="#f09028" /></defs>
      <path d="M32 5 C36.5 15.5 47 20 47 34.5 C47 47 40.5 55 32 55 C23.5 55 17 47 17 34.5 C17 26 23.5 21.5 25.5 15 C27.5 19.5 30 21.5 32 19.5 C33.5 15.5 32.5 9.5 32 5Z" fill="url(#fmA)" />
      <path d="M32 25 C35.5 31.5 41 34 41 42.5 C41 49 37 53 32 53 C27 53 23 49 23 42.5 C23 36 29 31.5 32 25Z" fill="url(#fmB)" />
      <path d="M32 37.5 C34.2 41.5 35.5 44 34.5 48.5 C33.5 51 30.5 51 29.5 48.5 C28.3 44.5 29.8 41 32 37.5Z" fill="#fdf3d0" />
      <path d="M22 20 C20.5 24 19.5 28 20 33" stroke="#f8bc70" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.7" />
    </V>
  ),
  '🎐': (
    <V>
      <defs><RG id="fzA" a="#d8f2fa" b="#8fcbe0" /></defs>
      <path d="M32 4 L32 9" stroke="#8b959e" strokeWidth="1.6" />
      <path d="M21.5 15 C21.5 6.5 42.5 6.5 42.5 15 C42.5 23 40 28.5 32 28.5 C24 28.5 21.5 23 21.5 15Z" fill="url(#fzA)" opacity="0.92" />
      <path d="M24 12 C26 8.5 30.5 7.5 34 8.5" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.95" />
      <path d="M25 21 C28 23.5 36 23.5 39 21" stroke="#6aaac4" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.7" />
      <circle cx="36" cy="17" r="2" fill="#f2a0b8" opacity="0.7" />
      <path d="M32 28.5 L32 38" stroke="#8b959e" strokeWidth="1.6" />
      <circle cx="32" cy="30.5" r="1.8" fill="#e2657a" />
      <path d="M27.5 38 L36.5 38 L34.5 57 L29.5 57 Z" fill="#fdfefe" opacity="0.95" />
      <path d="M30 42 C32.5 44.5 33.5 48 32 52" stroke="#e2657a" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M34 41 C34.8 43 35 45 34.6 47" stroke="#6aaac4" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.7" />
    </V>
  ),
  '🎣': (
    <V>
      <defs><LG id="rdA" a="#c08a5a" b="#7a4e28" /></defs>
      <path d="M9 51 C22 41 31 28 35 11" stroke="url(#rdA)" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M12 48 C22 40 29 30 33 18" stroke="#d8a878" strokeWidth="1.2" fill="none" opacity="0.7" />
      <path d="M35 11 C41.5 13.5 47.5 20 49.5 28" stroke="#9aa5ae" strokeWidth="1.6" fill="none" />
      <path d="M49.5 28 L49.5 40" stroke="#9aa5ae" strokeWidth="1.6" />
      <path d="M49.5 40 C45 40 43 44.5 46.5 47.5 C50 50.5 54.5 47 53 43" stroke="#5f88c4" strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="13.5" cy="48" r="4.4" fill="#8a5c34" /><circle cx="13.5" cy="48" r="2" fill="#b98457" />
      <circle cx="49.5" cy="33" r="1.6" fill="#e2506a" />
    </V>
  ),
  '🌊': (
    <V>
      <defs><LG id="nmA" a="#8fc4ea" b="#4a7fc0" /></defs>
      <path d="M5 41 C9.5 30 18 25.5 24.5 28 C20 32 18 36.5 20 41 C26.5 30.5 37 24 47 28 C41 30 36.5 36.5 38.5 43 C45 34.5 55.5 32.5 59 39 C54.5 39 50.5 43 50.5 49.5 L7.5 49.5 C5.5 47 4.5 44 5 41Z" fill="url(#nmA)" />
      <path d="M11 39 C15.5 33.5 20 31.5 24 32.5 M29.5 37 C34 30.5 40.5 28.5 45 30.5" stroke="#c8e2f5" strokeWidth="2.8" strokeLinecap="round" fill="none" opacity="0.9" />
      <path d="M14 46 C22 44 34 43.5 44 45" stroke="#38598c" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.4" />
      <circle cx="25" cy="24" r="2.2" fill="#c8e2f5" /><circle cx="48.5" cy="25" r="1.8" fill="#c8e2f5" /><circle cx="15" cy="28" r="1.4" fill="#c8e2f5" opacity="0.8" />
    </V>
  ),
  '🐚': (
    <V>
      <defs><RG id="kgA" a="#fbdce8" b="#dd9cbc" /></defs>
      <path d="M32 9 C48.5 9 57 24 55 38.5 C53 51 42.5 57 32 57 C21.5 57 11 51 9 38.5 C7 24 15.5 9 32 9Z" fill="url(#kgA)" />
      <path d="M32 11 L32 55 M19.5 15 C23.5 30 25.5 44.5 28 54 M44.5 15 C40.5 30 38.5 44.5 36 54 M12 27.5 C19.5 36 25.5 46.5 29 54 M52 27.5 C44.5 36 38.5 46.5 35 54" stroke="#c8809f" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.85" />
      <path d="M25.5 7.5 C27.5 11.5 36.5 11.5 38.5 7.5" stroke="#c8809f" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M20 18 C24 15 29 13.5 34 14" stroke="#fdeef4" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.9" />
    </V>
  ),
}

// ---------- 表示コンポーネント ----------
// 辞書にあれば自作SVG、なければ絵文字をそのまま表示
export function Art({ k, size = 24, style }: { k: string; size?: number; style?: CSSProperties }) {
  const art = ART[k]
  if (!art) return <span style={{ fontSize: size, lineHeight: 1, ...style }}>{k}</span>
  return <span style={{ display: 'inline-block', width: size, height: size, lineHeight: 0, verticalAlign: 'middle', ...style }}>{art}</span>
}
