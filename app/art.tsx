'use client'
// ============================================================
// RSEED アート辞書：絵文字キー → 自作SVGイラスト
// 辞書に無いキーは絵文字のまま表示（フォールバック）。
// 後で画像（PNG等）に差し替えるときも、このファイルだけ入れ替えればOK。
// ============================================================
import type { ReactNode, CSSProperties } from 'react'

const INK = '#243524'

// ---------- 部品ヘルパー ----------
const V = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">{children}</svg>
)

// 花（花びらを円形に並べる）
const flower = (petal: string, center: string, leaf = true) => (
  <V>
    <path d="M32 36 L32 58" stroke="#4e8f4e" strokeWidth="4" strokeLinecap="round" fill="none" />
    {leaf && <ellipse cx="26" cy="48" rx="6" ry="3.4" fill="#6aa85e" transform="rotate(-28 26 48)" />}
    {Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2
      return <circle key={i} cx={32 + Math.cos(a) * 10.5} cy={22 + Math.sin(a) * 10.5} r="7.5" fill={petal} />
    })}
    <circle cx="32" cy="22" r="6.5" fill={center} />
  </V>
)

// 魚（体・尾・目）
const fish = (body: string, extra?: ReactNode, eyeX = 17, eyeY = 29) => (
  <V>
    <ellipse cx="28" cy="32" rx="19" ry="12.5" fill={body} />
    <path d="M45 32 L59 22 L55 32 L59 42 Z" fill={body} />
    <path d="M24 20.5 L30 13 L33 20.5 Z" fill={body} opacity="0.85" />
    <circle cx={eyeX} cy={eyeY} r="3.2" fill={INK} />
    <circle cx={eyeX + 1.2} cy={eyeY - 1.2} r="1.1" fill="#fff" />
    {extra}
  </V>
)

// ---------- 辞書 ----------
export const ART: Record<string, ReactNode> = {
  // ══ 木の成長（みんなの木） ══
  '🌰': (
    <V>
      <path d="M32 20 C44 20 50 30 50 40 C50 52 40 58 32 58 C24 58 14 52 14 40 C14 30 20 20 32 20Z" fill="#8b5a33" />
      <path d="M32 12 C40 12 48 16 49 24 L15 24 C16 16 24 12 32 12Z" fill="#5f3c22" />
      <circle cx="32" cy="10" r="2.6" fill="#5f3c22" />
      <circle cx="26" cy="42" r="2.2" fill="#a8734a" /><circle cx="38" cy="38" r="2.2" fill="#a8734a" />
    </V>
  ),
  '🌱': (
    <V>
      <path d="M32 58 L32 36" stroke="#4e8f4e" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M32 38 C30 26 20 22 12 24 C14 34 24 40 32 38Z" fill="#5fae57" />
      <path d="M32 34 C34 24 44 20 52 22 C50 32 40 38 32 34Z" fill="#7cc46a" />
      <ellipse cx="32" cy="59" rx="12" ry="3" fill="#8b6f47" opacity="0.5" />
    </V>
  ),
  '🌿': (
    <V>
      <path d="M20 58 C26 44 30 32 44 14" stroke="#4e8f4e" strokeWidth="4" strokeLinecap="round" fill="none" />
      {[0, 1, 2, 3].map(i => (
        <ellipse key={i} cx={26 + i * 5.5} cy={48 - i * 9} rx="8.5" ry="4.4" fill={i % 2 ? '#7cc46a' : '#5fae57'} transform={`rotate(${i % 2 ? -34 : 30} ${26 + i * 5.5} ${48 - i * 9})`} />
      ))}
    </V>
  ),
  '🪴': (
    <V>
      <path d="M20 42 L44 42 L40 58 L24 58 Z" fill="#c96f4a" />
      <rect x="18" y="38" width="28" height="6" rx="3" fill="#b25b39" />
      <path d="M32 38 L32 24" stroke="#4e8f4e" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="32" cy="18" r="9" fill="#5fae57" />
      <circle cx="24" cy="26" r="7" fill="#7cc46a" /><circle cx="40" cy="26" r="7" fill="#7cc46a" />
    </V>
  ),
  '🌳': (
    <V>
      <path d="M29 58 L29 40 L35 40 L35 58 Z" fill="#8b6f47" />
      <circle cx="32" cy="24" r="15" fill="#4e9350" />
      <circle cx="20" cy="32" r="10" fill="#5fae57" /><circle cx="44" cy="32" r="10" fill="#5fae57" />
      <circle cx="26" cy="18" r="3" fill="#7cc46a" opacity="0.8" /><circle cx="40" cy="26" r="2.6" fill="#7cc46a" opacity="0.8" />
      <ellipse cx="32" cy="59" rx="14" ry="3" fill="#4e8f4e" opacity="0.35" />
    </V>
  ),
  '🌲': (
    <V>
      <path d="M30 58 L30 48 L34 48 L34 58 Z" fill="#7a5c3d" />
      <path d="M32 6 L46 26 L38 26 L50 42 L40 42 L52 52 L12 52 L24 42 L14 42 L26 26 L18 26 Z" fill="#3c7d46" />
      <path d="M32 6 L46 26 L38 26 L44 34 L20 34 L26 26 L18 26 Z" fill="#4e9350" />
    </V>
  ),
  '🎄': (
    <V>
      <path d="M30 58 L30 50 L34 50 L34 58 Z" fill="#7a5c3d" />
      <path d="M32 4 L46 24 L38 24 L50 40 L40 40 L52 52 L12 52 L24 40 L14 40 L26 24 L18 24 Z" fill="#3c7d46" />
      <circle cx="32" cy="4" r="3.4" fill="#f0c04a" />
      <circle cx="27" cy="28" r="2.4" fill="#e2657a" /><circle cx="38" cy="36" r="2.4" fill="#5fa8dd" /><circle cx="30" cy="46" r="2.4" fill="#f0c04a" /><circle cx="42" cy="48" r="2.4" fill="#e2657a" />
    </V>
  ),

  // ══ 庭の飾り ══
  '🪨': (
    <V>
      <path d="M14 52 C10 44 16 34 26 32 C30 24 44 24 48 32 C56 34 58 46 52 52 Z" fill="#9aa3a8" />
      <path d="M22 38 C28 34 40 34 46 40" stroke="#c3cacd" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.8" />
      <ellipse cx="33" cy="54" rx="18" ry="3" fill="#6e7a70" opacity="0.3" />
    </V>
  ),
  '🪵': (
    <V>
      <rect x="8" y="30" width="42" height="18" rx="9" fill="#a8734a" />
      <ellipse cx="52" cy="39" rx="7" ry="9" fill="#e0b98a" />
      <ellipse cx="52" cy="39" rx="3.6" ry="4.8" fill="#c99a68" />
      <path d="M14 36 L30 36 M18 43 L34 43" stroke="#8b5a33" strokeWidth="2.4" strokeLinecap="round" />
    </V>
  ),
  '🌼': flower('#fff3bf', '#f0b429'),
  '🌷': (
    <V>
      <path d="M32 34 L32 58" stroke="#4e8f4e" strokeWidth="4" strokeLinecap="round" fill="none" />
      <ellipse cx="25" cy="49" rx="7" ry="3.6" fill="#6aa85e" transform="rotate(-30 25 49)" />
      <path d="M20 16 C20 10 26 10 26 16 L26 12 C26 7 38 7 38 12 L38 16 C38 10 44 10 44 16 L44 24 C44 32 38 36 32 36 C26 36 20 32 20 24 Z" fill="#e2657a" />
      <path d="M26 12 L26 24 M38 12 L38 24" stroke="#c94b62" strokeWidth="2" strokeLinecap="round" />
    </V>
  ),
  '🌸': flower('#f6c6d8', '#e88aab'),
  '🌹': (
    <V>
      <path d="M32 36 L32 58" stroke="#4e8f4e" strokeWidth="4" strokeLinecap="round" fill="none" />
      <ellipse cx="39" cy="48" rx="7" ry="3.4" fill="#6aa85e" transform="rotate(26 39 48)" />
      <circle cx="32" cy="22" r="13" fill="#d33d55" />
      <path d="M32 12 C38 14 40 20 37 25 C34 29 26 29 24 24 C22 19 26 13 32 12Z" fill="#e8637a" />
      <path d="M32 17 C35 18 36 21 34 24 C32 26 28 25 27.5 22.5 C27 20 29 17.5 32 17Z" fill="#f2919f" />
    </V>
  ),
  '🌻': (
    <V>
      <path d="M32 38 L32 58" stroke="#4e8f4e" strokeWidth="4.6" strokeLinecap="round" fill="none" />
      <ellipse cx="24" cy="50" rx="7.4" ry="3.8" fill="#6aa85e" transform="rotate(-28 24 50)" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2
        return <ellipse key={i} cx={32 + Math.cos(a) * 12.4} cy={22 + Math.sin(a) * 12.4} rx="5.4" ry="3.4" fill="#f0b429" transform={`rotate(${(a * 180) / Math.PI} ${32 + Math.cos(a) * 12.4} ${22 + Math.sin(a) * 12.4})`} />
      })}
      <circle cx="32" cy="22" r="8" fill="#7a5230" />
      <circle cx="32" cy="22" r="5" fill="#8f6238" />
    </V>
  ),
  '💐': (
    <V>
      <path d="M24 40 L40 40 L36 58 L28 58 Z" fill="#d9a8d8" />
      <path d="M24 40 L40 40 L39 45 L25 45 Z" fill="#c98ac8" />
      {[[22, 22, '#e2657a'], [32, 16, '#f0b429'], [42, 22, '#e88aab'], [27, 30, '#5fa8dd'], [37, 30, '#e2657a']].map(([x, y, c], i) => (
        <g key={i}>
          <path d={`M${x} ${Number(y) + 6} L${(Number(x) + 32) / 2} 42`} stroke="#4e8f4e" strokeWidth="2.4" fill="none" />
          <circle cx={Number(x)} cy={Number(y)} r="5.4" fill={String(c)} />
          <circle cx={Number(x)} cy={Number(y)} r="2.2" fill="#fff" opacity="0.75" />
        </g>
      ))}
    </V>
  ),
  '⛲': (
    <V>
      <path d="M12 50 L52 50 L48 58 L16 58 Z" fill="#9aa3a8" />
      <ellipse cx="32" cy="50" rx="20" ry="5" fill="#bfe3f5" />
      <rect x="29" y="34" width="6" height="14" rx="2" fill="#b3bcc0" />
      <ellipse cx="32" cy="34" rx="9" ry="2.8" fill="#9aa3a8" />
      <path d="M32 30 C32 22 32 18 32 14" stroke="#8fd0ee" strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <path d="M32 14 C27 18 25 24 26 30 M32 14 C37 18 39 24 38 30" stroke="#8fd0ee" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <circle cx="32" cy="12" r="2.6" fill="#bfe3f5" />
    </V>
  ),
  '🏰': (
    <V>
      <rect x="14" y="28" width="10" height="28" fill="#c8cdd4" />
      <rect x="40" y="28" width="10" height="28" fill="#c8cdd4" />
      <rect x="22" y="34" width="20" height="22" fill="#dde1e6" />
      <path d="M14 28 L14 22 L17 22 L17 25 L21 25 L21 22 L24 22 L24 28 Z" fill="#aeb6bf" />
      <path d="M40 28 L40 22 L43 22 L43 25 L47 25 L47 22 L50 22 L50 28 Z" fill="#aeb6bf" />
      <path d="M19 22 L19 12 L28 15 L19 18 Z" fill="#d33d55" />
      <path d="M45 22 L45 12 L54 15 L45 18 Z" fill="#3a7d44" />
      <path d="M28 56 L28 44 C28 39 36 39 36 44 L36 56 Z" fill="#6e5a44" />
      <rect x="26" y="30" width="4" height="5" rx="2" fill="#8fa3b8" /><rect x="34" y="30" width="4" height="5" rx="2" fill="#8fa3b8" />
    </V>
  ),

  // ══ 魚図鑑 ══
  '🐟': fish('#7fb3d3', <path d="M22 32 C26 28 34 28 38 32 C34 36 26 36 22 32Z" fill="#a8cfe6" />),
  '🐠': fish('#f0a35e', (
    <g>
      <path d="M26 20 L26 44" stroke="#fff" strokeWidth="4" opacity="0.7" />
      <path d="M35 21 L35 43" stroke="#5fa8dd" strokeWidth="4" opacity="0.8" />
    </g>
  )),
  '🦐': (
    <V>
      <path d="M18 24 C34 14 52 24 52 36 C52 48 40 54 30 52 C36 48 40 42 38 36 C30 40 20 36 18 24Z" fill="#f08a6a" />
      <path d="M24 46 C28 44 32 44 34 46 M28 51 C31 49 34 49 36 51" stroke="#f08a6a" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M18 24 C12 20 10 14 12 10 M18 24 C14 18 16 12 20 9" stroke="#e0704e" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <circle cx="24" cy="26" r="2.6" fill={INK} />
    </V>
  ),
  '🐡': (
    <V>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2
        return <path key={i} d={`M${32 + Math.cos(a) * 15} ${32 + Math.sin(a) * 15} L${32 + Math.cos(a) * 22} ${32 + Math.sin(a) * 22}`} stroke="#d9b25e" strokeWidth="2.6" strokeLinecap="round" />
      })}
      <circle cx="32" cy="32" r="16" fill="#f0d08a" />
      <circle cx="26" cy="28" r="3" fill={INK} /><circle cx="27" cy="27" r="1" fill="#fff" />
      <path d="M28 38 C31 40 35 40 38 38" stroke="#b58e3e" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </V>
  ),
  '🦑': (
    <V>
      <path d="M32 6 L42 26 L22 26 Z" fill="#e8a8b8" />
      <ellipse cx="32" cy="30" rx="10" ry="9" fill="#f2c2cd" />
      {[-8, -4, 0, 4, 8].map((dx, i) => (
        <path key={i} d={`M${32 + dx} 37 C${32 + dx * 1.6} 46 ${32 + dx * 1.3} 52 ${32 + dx * 1.8} 57`} stroke="#e8a8b8" strokeWidth="3.4" strokeLinecap="round" fill="none" />
      ))}
      <circle cx="27" cy="29" r="2.6" fill={INK} /><circle cx="37" cy="29" r="2.6" fill={INK} />
    </V>
  ),
  '🦀': (
    <V>
      <ellipse cx="32" cy="38" rx="16" ry="11" fill="#e2654e" />
      <path d="M18 34 C10 32 8 24 10 18 C16 20 20 26 20 32 M46 34 C54 32 56 24 54 18 C48 20 44 26 44 32" stroke="#e2654e" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="12" cy="17" r="5" fill="#e2654e" /><circle cx="52" cy="17" r="5" fill="#e2654e" />
      <path d="M9 14 L15 20 M55 14 L49 20" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      {[-10, -4, 4, 10].map((dx, i) => <path key={i} d={`M${32 + dx * 1.4} 48 L${32 + dx * 1.9} 56`} stroke="#c94e3a" strokeWidth="3" strokeLinecap="round" />)}
      <circle cx="26" cy="34" r="2.8" fill={INK} /><circle cx="38" cy="34" r="2.8" fill={INK} />
    </V>
  ),
  '🐢': (
    <V>
      <ellipse cx="32" cy="34" rx="17" ry="13" fill="#5f9e57" />
      <path d="M22 26 L32 22 L42 26 L44 36 L36 43 L28 43 L20 36 Z" fill="#8fc46a" />
      <path d="M32 22 L32 43 M22 26 L44 36 M42 26 L20 36" stroke="#5f9e57" strokeWidth="1.6" opacity="0.6" />
      <circle cx="51" cy="28" r="6.4" fill="#7cc46a" />
      <circle cx="53" cy="26" r="2" fill={INK} />
      <path d="M18 44 L14 50 M28 46 L26 52 M38 46 L40 52" stroke="#7cc46a" strokeWidth="4" strokeLinecap="round" />
    </V>
  ),
  '🦞': (
    <V>
      <ellipse cx="34" cy="36" rx="12" ry="8" fill="#d33d3d" />
      <path d="M46 36 L58 30 L54 36 L58 42 Z" fill="#d33d3d" />
      <path d="M24 32 C16 28 12 20 14 12 C20 14 24 20 25 27 M24 40 C16 44 12 52 14 58 C20 56 24 50 25 44" stroke="#d33d3d" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="13" cy="11" r="4.6" fill="#e85c5c" /><circle cx="13" cy="57" r="4.6" fill="#e85c5c" />
      <circle cx="29" cy="33" r="2.4" fill={INK} />
    </V>
  ),
  '🐙': (
    <V>
      <circle cx="32" cy="26" r="15" fill="#d97ba8" />
      {[-12, -6, 0, 6, 12].map((dx, i) => (
        <path key={i} d={`M${32 + dx} 38 C${32 + dx * 1.5} 46 ${32 + dx * 1.1} 52 ${32 + dx * 1.7} 56`} stroke="#d97ba8" strokeWidth="4.4" strokeLinecap="round" fill="none" />
      ))}
      <circle cx="26" cy="25" r="3" fill={INK} /><circle cx="38" cy="25" r="3" fill={INK} />
      <circle cx="27" cy="24" r="1" fill="#fff" /><circle cx="39" cy="24" r="1" fill="#fff" />
      <path d="M28 33 C30 35 34 35 36 33" stroke="#b05a86" strokeWidth="2" strokeLinecap="round" fill="none" />
    </V>
  ),
  '🦭': (
    <V>
      <path d="M14 46 C14 30 22 18 34 18 C46 18 52 30 50 42 C56 42 58 48 56 52 L44 52 C38 54 20 54 14 46Z" fill="#b3bcc4" />
      <path d="M12 52 C8 48 8 42 12 40 C16 42 16 48 12 52Z" fill="#9aa5ae" />
      <circle cx="38" cy="28" r="2.8" fill={INK} />
      <circle cx="46" cy="34" r="2" fill="#8b959e" />
      <path d="M48 37 C50 38 52 38 54 37" stroke="#8b959e" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </V>
  ),
  '🐬': (
    <V>
      <path d="M10 40 C14 26 28 16 44 20 C52 22 56 28 54 34 C50 44 36 50 24 48 C18 47 12 44 10 40Z" fill="#6aa8d8" />
      <path d="M34 18 C36 12 40 10 44 10 C43 15 40 19 36 20Z" fill="#6aa8d8" />
      <path d="M10 40 C6 42 4 46 4 50 C9 49 13 46 14 42Z" fill="#6aa8d8" />
      <path d="M14 38 C22 32 36 30 48 32" stroke="#9cc8e8" strokeWidth="3.4" strokeLinecap="round" fill="none" opacity="0.8" />
      <circle cx="46" cy="26" r="2.6" fill={INK} />
    </V>
  ),
  '🦈': (
    <V>
      <path d="M8 38 C14 26 30 20 48 24 C54 26 58 32 56 36 C50 44 32 48 18 44 C13 42 9 40 8 38Z" fill="#7a8b99" />
      <path d="M30 22 C30 14 34 10 38 8 C39 14 37 20 34 23Z" fill="#7a8b99" />
      <path d="M8 38 C5 40 3 44 3 48 C8 46 11 43 12 40Z" fill="#7a8b99" />
      <path d="M16 40 C26 44 40 42 50 36 C52 40 48 44 42 45 C32 47 20 45 16 40Z" fill="#f2f5f7" />
      <circle cx="46" cy="28" r="2.6" fill={INK} />
      <path d="M50 34 L54 33" stroke="#54646f" strokeWidth="2" strokeLinecap="round" />
    </V>
  ),
  '🐉': (
    <V>
      <path d="M36 12 C46 14 48 24 42 30 C38 34 34 38 34 44 C34 50 38 52 42 52 C38 58 28 58 26 50 C24 42 30 36 34 32 C38 28 40 22 36 20 C32 18 28 22 28 26 L22 24 C22 15 28 10 36 12Z" fill="#5fae9e" />
      <circle cx="36" cy="16" r="7" fill="#6ec4b2" />
      <circle cx="38" cy="14" r="2.2" fill={INK} />
      <path d="M30 10 L26 5 M35 8 L34 3" stroke="#4e9384" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M43 18 C46 18 48 20 48 23" stroke="#4e9384" strokeWidth="2" strokeLinecap="round" fill="none" />
    </V>
  ),
  '🐋': (
    <V>
      <path d="M6 40 C8 28 20 20 36 22 C50 24 58 32 56 40 C54 46 44 50 30 50 C18 50 8 46 6 40Z" fill="#5f88c4" />
      <path d="M50 44 C54 46 58 46 60 44 C58 50 52 52 48 50Z" fill="#5f88c4" />
      <path d="M10 40 C18 36 32 34 46 36" stroke="#8fb2dd" strokeWidth="3.6" strokeLinecap="round" fill="none" opacity="0.9" />
      <circle cx="18" cy="34" r="2.8" fill={INK} />
      <path d="M22 16 C20 12 20 8 22 5 M26 16 C26 12 27 9 30 7 M18 15 C15 12 14 9 15 6" stroke="#9cc8e8" strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </V>
  ),
  '🧜‍♀️': (
    <V>
      <circle cx="32" cy="14" r="8" fill="#f2c6a0" />
      <path d="M22 12 C22 5 42 5 42 12 C42 16 40 18 38 19 C36 14 28 14 26 19 C24 18 22 16 22 12Z" fill="#c96f4a" />
      <path d="M26 22 C28 28 36 28 38 22 L38 34 C38 40 26 40 26 34 Z" fill="#f2c6a0" />
      <path d="M26 34 C24 44 26 50 30 54 C26 56 20 56 18 52 C24 52 26 48 24 44 M38 34 C40 44 38 50 34 54 C38 56 44 56 46 52 C40 52 38 48 40 44" fill="#5fae9e" />
      <path d="M26 34 C26 42 30 48 32 50 C34 48 38 42 38 34 C34 38 30 38 26 34Z" fill="#6ec4b2" />
      <path d="M28 52 C24 58 20 59 16 58 M36 52 C40 58 44 59 48 58" stroke="#5fae9e" strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="29" cy="13" r="1.6" fill={INK} /><circle cx="35" cy="13" r="1.6" fill={INK} />
    </V>
  ),
  '🥾': (
    <V>
      <path d="M20 10 L36 10 L36 34 C42 36 50 40 52 46 C53 51 50 54 44 54 L20 54 Z" fill="#a8734a" />
      <path d="M20 10 L36 10 L36 16 L20 16 Z" fill="#8b5a33" />
      <path d="M18 50 L52 50 C53 52 52 56 46 56 L20 56 C18 55 17 52 18 50Z" fill="#5f4327" />
      <path d="M24 22 L32 22 M24 28 L32 28" stroke="#7a5230" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M40 40 C44 42 47 44 48 47" stroke="#c99a68" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.7" />
    </V>
  ),
  '🗑️': (
    <V>
      <path d="M18 20 L46 20 L42 56 L22 56 Z" fill="#9aa3a8" />
      <rect x="14" y="14" width="36" height="6" rx="3" fill="#b3bcc0" />
      <rect x="26" y="9" width="12" height="6" rx="3" fill="#b3bcc0" />
      <path d="M25 26 L27 50 M32 26 L32 50 M39 26 L37 50" stroke="#7a858c" strokeWidth="2.6" strokeLinecap="round" />
    </V>
  ),
  '🌟': (
    <V>
      <path d="M32 4 L38.8 22 L58 23.4 L43.4 36 L48 55 L32 44.6 L16 55 L20.6 36 L6 23.4 L25.2 22 Z" fill="#f0c04a" />
      <path d="M32 12 L36.4 24 L49 25 L39.4 33.4 L42.4 46 L32 39 Z" fill="#f6d885" />
      <circle cx="52" cy="10" r="2" fill="#f6d885" /><circle cx="10" cy="46" r="1.6" fill="#f6d885" />
    </V>
  ),

  // ══ おみくじ・釣りスタンプ ══
  '🍀': (
    <V>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
        <path key={i} d={`M32 32 C${32 + 14 * sx} ${32 + 2 * sy} ${32 + 14 * sx} ${32 + 14 * sy} 32 32 C${32 + 2 * sx} ${32 + 14 * sy} ${32 + 14 * sx} ${32 + 14 * sy} 32 32Z`} fill={i % 2 ? '#5fae57' : '#7cc46a'} />
      ))}
      <path d="M32 34 C34 42 36 48 40 54" stroke="#4e8f4e" strokeWidth="3" strokeLinecap="round" fill="none" />
    </V>
  ),
  '🌈': (
    <V>
      {[['#e2657a', 26], ['#f0b429', 21], ['#7cc46a', 16], ['#5fa8dd', 11]].map(([c, r], i) => (
        <path key={i} d={`M${32 - Number(r)} 46 A${r} ${r} 0 0 1 ${32 + Number(r)} 46`} stroke={String(c)} strokeWidth="5" fill="none" strokeLinecap="round" />
      ))}
      <ellipse cx="8" cy="47" rx="6" ry="4.6" fill="#fff" /><ellipse cx="13" cy="49" rx="5" ry="4" fill="#f2f6f8" />
      <ellipse cx="56" cy="47" rx="6" ry="4.6" fill="#fff" /><ellipse cx="51" cy="49" rx="5" ry="4" fill="#f2f6f8" />
    </V>
  ),
  '💎': (
    <V>
      <path d="M18 16 L46 16 L56 30 L32 56 L8 30 Z" fill="#7fd4e8" />
      <path d="M18 16 L26 30 L8 30 Z M46 16 L38 30 L56 30 Z M26 30 L32 56 L38 30 Z" fill="#a8e4f0" />
      <path d="M18 16 L32 20 L46 16 L38 30 L26 30 Z" fill="#8fdcec" />
      <path d="M22 20 L28 24" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
    </V>
  ),
  '🔥': (
    <V>
      <path d="M32 6 C36 16 46 20 46 34 C46 46 40 54 32 54 C24 54 18 46 18 34 C18 26 24 22 26 16 C28 20 30 22 32 20 C33 16 32 10 32 6Z" fill="#f08a3c" />
      <path d="M32 26 C35 32 40 34 40 42 C40 48 36 52 32 52 C28 52 24 48 24 42 C24 36 29 32 32 26Z" fill="#f6c052" />
      <path d="M32 38 C34 42 35 44 34 48 C33 50 31 50 30 48 C29 44 30 41 32 38Z" fill="#fdf0c8" />
    </V>
  ),
  '🎐': (
    <V>
      <path d="M22 14 C22 6 42 6 42 14 C42 22 40 28 32 28 C24 28 22 22 22 14Z" fill="#9cd8e8" opacity="0.9" />
      <path d="M24 12 C26 9 30 8 33 9" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.9" />
      <path d="M32 28 L32 38" stroke="#8b959e" strokeWidth="1.8" />
      <path d="M28 38 L36 38 L34 56 L30 56 Z" fill="#f2f6f8" />
      <path d="M30 42 C32 44 33 47 32 50" stroke="#e2657a" strokeWidth="2" strokeLinecap="round" fill="none" />
    </V>
  ),
  '🎣': (
    <V>
      <path d="M10 50 C22 40 30 28 34 12" stroke="#a8734a" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M34 12 C40 14 46 20 48 28" stroke="#8b959e" strokeWidth="1.8" fill="none" />
      <path d="M48 28 L48 40" stroke="#8b959e" strokeWidth="1.8" />
      <path d="M48 40 C44 40 42 44 45 47 C48 50 52 47 51 43" stroke="#5f88c4" strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="14" cy="47" r="4" fill="#8b5a33" />
    </V>
  ),
  '🌊': (
    <V>
      <path d="M6 40 C10 30 18 26 24 28 C20 32 18 36 20 40 C26 30 36 24 46 28 C40 30 36 36 38 42 C44 34 54 32 58 38 C54 38 50 42 50 48 L8 48 C6 46 5 43 6 40Z" fill="#6aa8d8" />
      <path d="M12 38 C16 33 20 31 24 32 M30 36 C34 30 40 28 44 30" stroke="#9cc8e8" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <circle cx="26" cy="24" r="2" fill="#9cc8e8" /><circle cx="48" cy="26" r="1.6" fill="#9cc8e8" />
    </V>
  ),
  '🐚': (
    <V>
      <path d="M32 10 C48 10 56 24 54 38 C52 50 42 56 32 56 C22 56 12 50 10 38 C8 24 16 10 32 10Z" fill="#f2c6d8" />
      <path d="M32 12 L32 54 M20 16 C24 30 26 44 28 53 M44 16 C40 30 38 44 36 53 M13 28 C20 36 26 46 29 53 M51 28 C44 36 38 46 35 53" stroke="#dda0bc" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M26 8 C28 12 36 12 38 8" stroke="#dda0bc" strokeWidth="2.4" strokeLinecap="round" fill="none" />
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
