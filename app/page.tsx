'use client'
import { useState, useEffect, useRef } from 'react'
import { Art } from './art'
import { createClient } from '@supabase/supabase-js'
import type { User } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

type Tab = 'home' | 'ranking' | 'arigatou' | 'nft' | 'profile' | 'wallet' | 'kuji' | 'tree' | 'fishing'

type BoardPost = {
  id: string
  user_id: string
  username: string | null
  avatar: string | null
  category: 'question' | 'chat' | 'notice'
  body: string
  reply_count: number
  created_at: string
}

type BoardReply = {
  id: string
  post_id: string
  user_id: string
  username: string | null
  avatar: string | null
  body: string
  created_at: string
}

type RankUser = {
  id: string
  username: string
  rseed: number
  arigatou_count: number
  avatar?: string
  weekly?: number
}

type HistoryItem = {
  type: 'mine' | 'arigatou_sent' | 'arigatou_received' | 'daily' | 'redeem' | 'kuji' | 'arigatou_bonus' | 'pool_share' | 'catch'
  amount: number
  created_at: string
  from_username?: string
  to_username?: string
  message?: string
}

const TITLE_THRESHOLDS = [
  { name: 'LEGEND', min: 500 },
  { name: 'BLOOM', min: 100 },
  { name: 'SPROUT', min: 10 },
  { name: 'SEED', min: 0 },
]
const TITLE_ORDER = ['SEED', 'SPROUT', 'BLOOM', 'LEGEND']

const DISCORD_INVITE = 'https://discord.gg/VkPnNunw'
const AVATAR_CHOICES = ['🌱', '🌿', '🌸', '🌳', '🍀', '🌻', '🐰', '🐿️', '🦊', '🐸', '🦋', '🐝']
const ARIGATOU_STAMPS = ['🌱', '💚', '🌸', '🙏', '🎉', '✨', '🌳', '🦋', '🥰', '👏']
// ── v6.0 スタミナ制ありがとう ──
// 残高は減らない。スタミナを消費し、未発行プールから双方にボーナス＋プール積立（ポジティブサム）
const STAMINA_MAX = 20
const STAMINA_REGEN_PER_HOUR = 1 // 1時間に1回復
const DAILY_STAMINA = 5 // デイリーボーナスで回復する量
const SEND_REWARD = { receiver: 0.005, sender: 0.002, pool: 0.003 } // 1ありがとうあたり
// ── v6.0 ありがとうおみくじ ──
const KUJI_COST = 0.01 // 1回のおみくじ料（100%みんなのプールへ）
const OMIKUJI_STAMPS = ['🌟', '🍀', '🌈', '💎', '🔥', '🎐'] // 中吉で解放される限定スタンプ
// ── 🎣 釣りゲー ──
// weight=出やすさ（大きいほどよく出る）, score=スコア, rank=レア度ラベル
const FISH: { emoji: string; name: { ja: string; en: string }; weight: number; score: number; rank: 1 | 2 | 3 | 4 | 5 }[] = [
  { emoji: '🥾', name: { ja: 'ながぐつ', en: 'Old boot' }, weight: 10, score: 0, rank: 1 },
  { emoji: '🗑️', name: { ja: 'ゴミ', en: 'Trash' }, weight: 8, score: 0, rank: 1 },
  { emoji: '🐟', name: { ja: 'いわし', en: 'Sardine' }, weight: 20, score: 10, rank: 1 },
  { emoji: '🐠', name: { ja: 'ねったい魚', en: 'Tropical fish' }, weight: 18, score: 15, rank: 1 },
  { emoji: '🦐', name: { ja: 'えび', en: 'Shrimp' }, weight: 16, score: 20, rank: 1 },
  { emoji: '🐡', name: { ja: 'ふぐ', en: 'Pufferfish' }, weight: 12, score: 25, rank: 2 },
  { emoji: '🦑', name: { ja: 'いか', en: 'Squid' }, weight: 11, score: 30, rank: 2 },
  { emoji: '🦀', name: { ja: 'かに', en: 'Crab' }, weight: 9, score: 40, rank: 2 },
  { emoji: '🐢', name: { ja: 'かめ', en: 'Turtle' }, weight: 7, score: 50, rank: 3 },
  { emoji: '🦞', name: { ja: 'ロブスター', en: 'Lobster' }, weight: 6, score: 55, rank: 3 },
  { emoji: '🐙', name: { ja: 'たこ', en: 'Octopus' }, weight: 5, score: 70, rank: 3 },
  { emoji: '🦭', name: { ja: 'あざらし', en: 'Seal' }, weight: 4, score: 90, rank: 3 },
  { emoji: '🐬', name: { ja: 'いるか', en: 'Dolphin' }, weight: 3, score: 120, rank: 4 },
  { emoji: '🦈', name: { ja: 'さめ', en: 'Shark' }, weight: 2, score: 180, rank: 4 },
  { emoji: '🐉', name: { ja: '竜の落とし子', en: 'Sea dragon' }, weight: 1.5, score: 220, rank: 4 },
  { emoji: '🐋', name: { ja: 'くじら', en: 'Whale' }, weight: 1.2, score: 250, rank: 4 },
  { emoji: '🧜‍♀️', name: { ja: 'にんぎょ', en: 'Mermaid' }, weight: 0.5, score: 500, rank: 5 },
  { emoji: '🌟', name: { ja: '金の魚', en: 'Golden fish' }, weight: 0.2, score: 1000, rank: 5 },
]
const FISH_STAMP_TIERS = [ // 累計スコアの節目で解放される釣り限定スタンプ
  { min: 500, stamp: '🎣' }, { min: 2000, stamp: '🐟' }, { min: 5000, stamp: '🌊' },
  { min: 15000, stamp: '🐚' }, { min: 50000, stamp: '🧜‍♀️' },
]
const RANK_LABEL: Record<number, { ja: string; en: string; color: string }> = {
  1: { ja: 'ふつう', en: 'Common', color: '#8ab88a' },
  2: { ja: 'ちょい珍', en: 'Uncommon', color: '#3a7d44' },
  3: { ja: '珍', en: 'Rare', color: '#2f80c8' },
  4: { ja: '激レア', en: 'Epic', color: '#9b59b6' },
  5: { ja: '伝説', en: 'Legendary', color: '#e2a33a' },
}
// タイミング精度(0〜1)に応じてレア寄りに抽選（良いほど珍しい魚が出やすい）
function pickFish(accuracy: number) {
  const bias = 0.5 + accuracy * 2.5 // 精度が高いほどレア魚のweightを底上げ
  const pool = FISH.map(f => ({ f, w: f.weight * (f.rank >= 3 ? bias : 1) }))
  const total = pool.reduce((s, x) => s + x.w, 0)
  let r = Math.random() * total
  for (const x of pool) { r -= x.w; if (r <= 0) return x.f }
  return FISH[2]
}

// ── v6.0 みんなの木 ──
// ── 🏡 マイガーデン ──
// 背景は「もらったありがとう数」で自動成長。飾りは手動配置（解放条件はサーバー側 set_garden と同一）
const GARDEN_SLOTS = 12 // 3x4グリッド
const GARDEN_STAGES = [
  { min: 0, bg: ['#eee4d0', '#dcc9a4'], deco: [] as string[], ja: 'つちの庭', en: 'Bare soil' },
  { min: 3, bg: ['#eaeccc', '#cfd9a8'], deco: ['🌱'], ja: 'めばえの庭', en: 'Sprouting garden' },
  { min: 10, bg: ['#e0f0c8', '#b8dda8'], deco: ['🌱', '🌿'], ja: 'くさはらの庭', en: 'Grassy garden' },
  { min: 30, bg: ['#d8f0c0', '#a8d898'], deco: ['🌿', '🌼'], ja: 'はなさく庭', en: 'Blooming garden' },
  { min: 80, bg: ['#d0eec0', '#98d0a0'], deco: ['🌼', '🌸', '🌷'], ja: 'はなばたけの庭', en: 'Flower field' },
  { min: 200, bg: ['#c8ecc8', '#88c8a8'], deco: ['🌸', '🦋', '🌷'], ja: 'ちょうの舞う庭', en: 'Butterfly garden' },
  { min: 500, bg: ['#c4ead8', '#80c8b8'], deco: ['🌈', '🦋', '🌸'], ja: 'にじの庭', en: 'Rainbow garden' },
]
// 固定カタログ（このほかに「釣った魚」「解放スタンプ」が動的にパレットへ加わる）
const GARDEN_ITEMS: { emoji: string; cond: { ja: string; en: string }; unlocked: (ac: number) => boolean }[] = [
  { emoji: '🪨', cond: { ja: 'はじめから', en: 'Default' }, unlocked: () => true },
  { emoji: '🌿', cond: { ja: 'はじめから', en: 'Default' }, unlocked: () => true },
  { emoji: '🪵', cond: { ja: 'はじめから', en: 'Default' }, unlocked: () => true },
  { emoji: '🌼', cond: { ja: 'ありがとう5回', en: '5 arigatou' }, unlocked: ac => ac >= 5 },
  { emoji: '🌷', cond: { ja: 'ありがとう15回', en: '15 arigatou' }, unlocked: ac => ac >= 15 },
  { emoji: '🌸', cond: { ja: 'ありがとう30回', en: '30 arigatou' }, unlocked: ac => ac >= 30 },
  { emoji: '🌹', cond: { ja: 'ありがとう60回', en: '60 arigatou' }, unlocked: ac => ac >= 60 },
  { emoji: '🌻', cond: { ja: 'ありがとう100回', en: '100 arigatou' }, unlocked: ac => ac >= 100 },
  { emoji: '💐', cond: { ja: 'ありがとう200回', en: '200 arigatou' }, unlocked: ac => ac >= 200 },
  { emoji: '🪴', cond: { ja: '称号SPROUT', en: 'SPROUT rank' }, unlocked: ac => ac >= 10 },
  { emoji: '⛲', cond: { ja: '称号BLOOM', en: 'BLOOM rank' }, unlocked: ac => ac >= 100 },
  { emoji: '🏰', cond: { ja: '称号LEGEND', en: 'LEGEND rank' }, unlocked: ac => ac >= 500 },
]

// 風でゆれる植物系アイテム（3D表示でswayアニメが付く）
const SWAY_ITEMS = new Set(['🌱', '🌿', '🌼', '🌷', '🌸', '🌹', '🌻', '💐', '🪴'])

const TREE_STAGES = [
  { min: 0, emoji: '🌰', ja: 'たね', en: 'Seed' },
  { min: 3, emoji: '🌱', ja: 'め', en: 'Sprout' },
  { min: 10, emoji: '🌿', ja: 'なえ', en: 'Seedling' },
  { min: 30, emoji: '🪴', ja: 'わかぎ', en: 'Young tree' },
  { min: 80, emoji: '🌳', ja: 'き', en: 'Tree' },
  { min: 200, emoji: '🌲', ja: 'たいぼく', en: 'Great tree' },
  { min: 500, emoji: '🎄', ja: 'でんせつの大樹', en: 'Legendary tree' },
]
// 応援（投げ銭）リンク。Buy Me a Coffee 等のURLを入れると、プロフィールに応援ボタンが出る。
// 空のままだとボタンは表示されない。※RSEEDの残高・ランキングには一切影響しない（表現・応援のみ）
const SUPPORT_URL = ''
// 暗号資産での応援。受取アドレスを並べるとプロフィールに応援カードが出る。
// ※必ず対応ネットワークを明記（違うネットワークで送ると資金を失う）。載せるのは公開アドレスのみ。
const SUPPORT_CRYPTO: { network: string; address: string }[] = [
  { network: 'Bitcoin (BTC)', address: 'bc1qhf2sdpvp84puzqgx4zzy49fpvllxy6qht8rx02' },
]
const DAILY_AMOUNT = 0.005
const MAX_SUPPLY = 20_000_000
const TREASURY_ID = '00000000-0000-0000-0000-000000000000'

// ── 経済の守り（v6.1）──
// 供給が増えるほど新規発行が遅くなる（総供給が25%進むごとに半減・ビットコイン型逓減）
const issuanceFactor = (supply: number) => Math.pow(0.5, Math.floor(Math.min(supply / MAX_SUPPLY, 0.9999) / 0.25))
// どんな発行もハードキャップ2,000万枚を1枚も超えないよう残り枠に収める
const clampIssuance = (amount: number, supply: number) => Math.max(Math.min(amount, MAX_SUPPLY - supply), 0)

// 引換コード：ここに「コード: もらえるRSEED」を足すだけで増やせる。
// 入力は大文字小文字どちらでもOK（内部で大文字に揃えて照合する）。
// 引換コードの中身と検証はすべてサーバー側（supabase/01_rpc_functions.sql の redeem_codes テーブル）。
// ここには「残り◯名」を表示したいコードだけを載せる（コード名は公開キャンペーン名なのでOK）。
const REDEEM_LIMITS: Record<string, number> = {
  // 'RITATASEED1000!': 100, // 先着100名（キャンペーン再開時にサーバー側 active=true と一緒に戻す）
}
const DISTRIBUTE_THRESHOLD = 10

type BadgeStats = { rseed: number; arigatouCount: number; nftCount: number; mined: boolean }
const BADGES = [
  { id: 'miner', icon: '⛏️', name: { ja: 'マイナー', en: 'Miner' }, desc: { ja: '初めてマイニングした', en: 'Mined for the first time' }, earned: (s: BadgeStats) => s.mined || s.rseed > 0 },
  { id: 'loved', icon: '💚', name: { ja: '愛されはじめ', en: 'First Love' }, desc: { ja: '初めてありがとうをもらった', en: 'Received your first arigatou' }, earned: (s: BadgeStats) => s.arigatouCount >= 1 },
  { id: 'sprout', icon: '🌿', name: { ja: 'スプラウト', en: 'Sprout' }, desc: { ja: '称号SPROUT到達', en: 'Reached SPROUT' }, earned: (s: BadgeStats) => s.arigatouCount >= 10 },
  { id: 'bloom', icon: '🌸', name: { ja: 'ブルーム', en: 'Bloom' }, desc: { ja: '称号BLOOM到達', en: 'Reached BLOOM' }, earned: (s: BadgeStats) => s.arigatouCount >= 100 },
  { id: 'legend', icon: '🌳', name: { ja: 'レジェンド', en: 'Legend' }, desc: { ja: '称号LEGEND到達', en: 'Reached LEGEND' }, earned: (s: BadgeStats) => s.arigatouCount >= 500 },
  { id: 'collector', icon: '🖼️', name: { ja: 'コレクター', en: 'Collector' }, desc: { ja: 'NFTを2つ以上解放', en: 'Unlocked 2+ NFTs' }, earned: (s: BadgeStats) => s.nftCount >= 2 },
]
const NOTE_TUTORIAL_URL = 'https://note.com/aoki722' // チュートリアル記事ができたら個別記事URLに差し替え可

type Lang = 'ja' | 'en'

const TUTORIAL_STEPS = [
  { icon: '🌱', title: { ja: 'RSEEDってなに？', en: 'What is RSEED?' }, body: { ja: '「ありがとう」に価値を持たせる経済圏。感謝を送り合うほど、みんなのRSEEDが育つよ。', en: 'A gratitude economy where "thank you" has value. The more thanks you exchange, the more everyone\'s RSEED grows.' } },
  { icon: '⛏️', title: { ja: 'まずはマイニング', en: 'Start mining' }, body: { ja: 'ホーム画面で1時間ごとにRSEEDが貯まる（24時間で満タン）。「受け取る」を押して獲得しよう。', en: 'RSEED accumulates every hour on the home screen (full in 24h). Tap "Claim" to collect it.' } },
  { icon: '💚', title: { ja: 'ありがとうを送る', en: 'Send arigatou' }, body: { ja: '相手のユーザー名を入れてありがとうを送ると、相手のRSEEDと称号が上がるよ。', en: 'Enter someone\'s username and send arigatou to boost their RSEED and rank.' } },
  { icon: '🖼️', title: { ja: '称号とNFT', en: 'Ranks & NFTs' }, body: { ja: 'ありがとうを集めるとSEED→SPROUT→BLOOM→LEGENDと称号アップ。新しいNFTも解放される。', en: 'Collect arigatou to rank up SEED→SPROUT→BLOOM→LEGEND and unlock new NFTs.' } },
]

const NFT_LIST = [
  { id: 'genesis', name: 'Genesis Seed', sub: { ja: '初期コラボ限定', en: 'Early collab exclusive' }, tag: { ja: 'LEGEND限定', en: 'LEGEND only' }, requiredTitle: 'LEGEND', color: '#edf7e8', icon: '🌳', image: '/nft/genesis.jpg' },
  { id: 'bloom', name: 'First Bloom', sub: { ja: 'ありがとう100回達成', en: '100 arigatou reached' }, tag: { ja: 'BLOOM到達', en: 'Reach BLOOM' }, requiredTitle: 'BLOOM', color: '#e4f4dc', icon: '🌸', image: '/nft/bloom.jpg' },
  { id: 'warm', name: 'Warm Thanks', sub: { ja: '感謝送信50回', en: '50 thanks sent' }, tag: { ja: 'コミュニティ', en: 'Community' }, requiredTitle: 'SPROUT', color: '#f0f9ea', icon: '🌿', image: '/nft/sprout.jpg' },
  { id: 'seed', name: 'First Seed', sub: { ja: '初回マイニング記念', en: 'First mining memento' }, tag: { ja: 'SEED', en: 'SEED' }, requiredTitle: 'SEED', color: '#f7fbf4', icon: '🌱', image: '/nft/seed.jpg' },
]

const STR = {
  ja: {
    loading: '読み込み中...', mailSent: 'メールを送りました！', mailSentDesc: '届いたメールのリンクをタップするとログインできるよ🌱', tryAnother: '別のメールで試す',
    enterEmail: 'メールアドレスを入力するとログインリンクが届くよ', emailPh: 'メールアドレス', sendLink: '🌱 ログインリンクを送る', homepageLink: '🌱 ホームページはこちら →',
    emailInvalid: 'メールアドレスが正しくありません', sendFailed: '送信に失敗しました：',
    guideTitle: 'はじめてガイド 🌱', readNote: '📖 noteで詳しく読む', start: '🌱 はじめる',
    requires: '必要称号：', unlocked: '✅ 解放済み', locked: '🔒 未解放', sendToUnlock: '💚 ありがとうを送って称号を上げる',
    nftUnlockedDesc: (n: string) => `おめでとう！「${n}」を保有してるよ🌱 称号が上がるたびに新しいNFTが解放される。将来はBNB Chainでミントして本物のNFTにできる予定。`,
    nftLockedDesc: (t: string) => `このNFTは「${t}」称号で解放されるよ。ありがとうを送り合って称号を上げよう🌱`,
    accumulated: '溜まってるRSEED', full: '満タン 🌳', elapsed: '経過時間', fullClaim: '⛏️ 満タンだよ！受け取ろう', mineRate: '1時間で +0.001 RSEED・24時間で満タン',
    receiving: '受け取り中...', claim: (a: string) => `⛏️ ${a} RSEEDを受け取る`, waiting: '⏳ 溜まるのを待ってね', sendArigatou: '💚 ありがとうを送る',
    recentHistory: 'RECENT HISTORY', noHistory: 'まだ履歴がないよ', mining: 'マイニング', arigatouSent: 'ありがとう送信', arigatouReceived: 'ありがとう受け取り',
    ranking: 'RANKING', anon: '匿名',
    sendArigatouTitle: 'SEND ARIGATOU', recipient: '送る相手のユーザー名', amountLabel: '送るありがとうの数（スタミナを消費）',
    costBalance: (c: string, b: string) => `消費スタミナ：${c}　／　残り：${b}`,
    staminaLabel: (s: number, m: number) => `⚡ 感謝スタミナ ${s}/${m}（1時間に1回復）`, notEnoughStamina: '⚡ スタミナが足りないよ。時間で回復するから待っててね',
    arigatouBonusToast: (r: string) => `💚 ありがとうを送ったよ！ボーナス +${r} RSEED🌟`, arigatouBonus: 'ありがとうボーナス', selfThanks: '自分にはありがとうを送れないよ🌱',
    nftGallery: 'NFT GALLERY', unlockAt: (t: string) => `${t}で解放`, rankUpUnlock: '🌱 称号を上げてNFTを解放しよう', nftGalleryDesc: 'ありがとうを送るほど称号が上がり、新しいNFTがアンロックされるよ。LEGENDだけのGenesis Seedは限定10枚🌳',
    walletBalance: 'WALLET BALANCE', totalReceived: '受け取り総額', totalSent: '送った総額', fAll: 'すべて', fReceived: 'もらった', fSent: '送った', fMine: 'マイニング', noHistory2: '履歴がないよ',
    profile: 'PROFILE', noName: '名前未設定', arigatouTotal: (n: number) => `ありがとう累計 ${n}回`, statBalance: 'RSEED残高', statArigatou: 'ありがとう数', statNft: 'NFT保有',
    nextRank: (t: string) => `次の称号まで（${t}）`, arigatouUnit: 'ありがとう', usernameCard: '👤 ユーザー名', usernameDesc: 'ランキングやありがとうで表示される名前だよ',
    namePh: '名前を入力（2〜16文字）', save: '保存', avatarCard: '🎨 アバター', avatarDesc: '好きなアイコンを選んでね', joinDiscord: 'Discordコミュニティに参加', logout: 'ログアウト',
    redeemCard: '🎁 コードを入力', redeemDesc: 'イベントやSNSで配られた合言葉を入れるとRSEEDがもらえるよ', redeemPh: 'コードを入力', redeemBtn: '引換', redeem: 'コード引換', redeemInvalid: '⚠️ このコードは使えないよ', redeemUsed: 'このコードはもう使ったよ', redeemFull: '🙏 ごめん、先着100名に達したよ', redeemRemaining: (n: number) => `残り${n}名`, redeemClosed: '受付終了', redeemOk: (n: string) => `🎁 +${n} RSEED もらった！`,
    shareProfileCard: '🔗 公開ページをシェア', shareProfileDesc: '自分のページをSNSや友達に見せられるよ', shareProfileBtn: '🔗 リンクをコピー', profileLinkCopied: '🔗 リンクをコピーしたよ！',
    supportCard: '🌱 このプロジェクトを応援', supportDesc: '「いいな」と思ったら、開発を応援してくれると嬉しいです（RSEEDの残高やランキングには影響しません）', supportBtn: '☕ 応援する',
    supportCryptoCard: '🌱 暗号資産で応援', supportCryptoDesc: '下のアドレスに送ってもらえると開発の励みになります（RSEEDの残高やランキングには影響しません）', supportCopyAddr: '📋 アドレスをコピー', addrCopied: '📋 アドレスをコピーしたよ！',
    kujiHead: 'ARIGATOU OMIKUJI', kujiTitle: 'ありがとうおみくじ', kujiDesc1: '🌟大吉1%：マイニング10倍(24h)　🌱中吉9%：限定スタンプ', kujiDesc2: '🍵小吉90%：今日のお告げ／使ったRSEEDは全部みんなのプールへ', betLabel: `1回 ${'0.01'} RSEED（100%プール還元・誰も損しない）`,
    balance: (b: string) => `残高：${b} RSEED`, drawing: '🎋 引いてる...', draw: '🎋 おみくじを引く', bigWin: '🌟 大吉！', midWin: '🌱 中吉！', miss: '🍵 小吉', again: 'もう一回',
    daiEffect: '聖なる苗木バフ発動！24時間マイニング速度10倍🌟', chuEffect: (s: string) => `限定スタンプ「${s}」を解放したよ！`, chuAll: '限定スタンプは全部持ってるよ！えらい🌟', shoEffect: '今日のお告げ',
    buffActive: (h: number) => `🌟 聖なる苗木バフ発動中（残り${h}時間・マイニング10倍）`, kujiHistory: 'おみくじ',
    oracles: ['今日のきみの「ありがとう」は、誰かの一日を変えるよ🌱', '小さな感謝が、大きな木を育てる。今日も一歩ずつ🌿', '与える人がいちばん豊かになる。それがこの森のルール🌳', 'きみが植えた種は、見えないところで芽を出してるよ🌰', '感謝は巡る。今日出したものは、いつか還ってくる💚', 'ゆっくりでいい。木は一日では育たないから🍵'],
    nameMin: '2文字以上にしてね', nameMax: '16文字以内にしてね', nameInvalid: '使えない文字が含まれてるよ', nameTaken: 'この名前はもう使われてるよ', nameSaveFail: '保存に失敗しました',
    nameSaved: '✨ 名前を保存したよ！', earned: (a: string) => `🌱 +${a} RSEED 獲得！`, saveFailed: '⚠️ 保存に失敗：', userNotFound: 'ユーザーが見つかりません', notEnough: 'RSEEDが足りません', arigatouToast: '💚 ありがとうを送ったよ！',
    kujiRange: '0.001〜10 RSEEDで入力してね', kujiNotEnough: 'RSEEDが足りない！', titleUp: (t: string) => `🎉 称号アップ！「${t}」になったよ`, avatarSaved: '✨ アバターを変更したよ！',
    navHome: 'ホーム', navRank: 'ランク', navKuji: 'おみくじ', navNft: 'NFT', navProfile: 'プロフィール', navTree: '木', navFishing: '釣り',
    fishHead: 'FISHING', fishTitle: '🎣 ありがとう釣り', fishDesc: '🎣を投げて、「！」が出た瞬間にタップ！タイミングが良いほどレアが釣れるよ。集めて図鑑コンプ📖',
    fishCast: '🎣 竿を投げる', fishWaiting: '…あたりを待つ…', fishNow: '🐟 今だ！タップ！', fishScoreLabel: (n: number) => `累計スコア ${n}`,
    fishGot: (n: string, s: number) => `${n} を釣った！ +${s}点`, fishMiss: '逃げられた…💨 もう一回！', fishTooEarly: '早すぎ！💨 逃げられた', fishGotNothing: '何も釣れなかった…🌊',
    fishBook: '📖 釣り図鑑', fishBookProgress: (a: number, b: number) => `コレクション ${a}/${b}`, fishNewStamp: (s: string) => `🏅 釣り限定スタンプ「${s}」を解放！`, fishPlaying: '釣り中...',
    fishTourney: '🏆 今週の釣り大会', fishTourneyDesc: '直近7日間の釣りスコアで競争！毎週入れ替わるよ', fishTourneyEmpty: 'まだ今週の記録がないよ。最初の一匹を釣ろう🎣', ptsUnit: '点',
    snsTitle: '💬 みんなの掲示板', snsDesc: 'わからないことを教え合おう。Discordがなくても大丈夫🌱',
    snsRulesTitle: 'コミュニティルール（たいせつ）',
    snsRules: '・思いやりを持って。誹謗中傷・差別・ハラスメントは禁止\n・個人情報・連絡先を書かない（自分のも他人のも）\n・スパム・宣伝・投機の勧誘・詐欺的な投稿は禁止\n・違法・アダルト・暴力的な内容は禁止\n・困ったら「🚩通報」してね。ルール違反は非表示・削除されます\n・ここは奪い合わず、教え合う場所です🌱',
    catAll: 'すべて', catQuestion: '❓質問', catChat: '💬雑談', catNotice: '📢お知らせ',
    snsPh: '質問や話したいことを書いてね（500文字まで）', snsPost: '🌱 投稿する', snsPosting: '投稿中...', snsPosted: '🌱 投稿したよ！',
    snsReplyPh: '返信を書く…（300文字まで）', snsReply: '返信', snsReplied: '💬 返信したよ！', snsReplies: (n: number) => `💬 返信 ${n}`,
    snsReport: '🚩', snsReported: '🚩 通報したよ。確認するね', snsAlreadyReported: 'この投稿はもう通報済みだよ', snsSelfReport: '自分の投稿は通報できないよ',
    snsHide: '🚫 非表示', snsHidden: '🚫 非表示にしたよ', snsNoticeAdminOnly: '📢 お知らせは運営だけが投稿できるよ', snsTooLong: '⚠️ 文字数を確認してね', snsEmpty: 'まだ投稿がないよ。最初の一言をどうぞ🌱',
    justNow: 'たった今', minAgo: (n: number) => `${n}分前`, hourAgo: (n: number) => `${n}時間前`, dayAgo: (n: number) => `${n}日前`,
    navGarden: '🏡 マイガーデン', gardenTitle: '🏡 マイガーデン', gardenDesc: 'もらったありがとうで庭が育つよ。釣った魚や実績で飾りを解放して、自分だけの庭を作ろう🌱',
    gardenStageLabel: (s: string) => `いまの庭：${s}`, gardenNextStage: (n: number, s: string) => `つぎの「${s}」まで あと${n}回`, gardenMax: '🌈 にじの庭に到達！さいこう！',
    gardenEditBtn: '🎨 庭を編集する', gardenSave: '💾 保存', gardenCancel: 'やめる', gardenSaved: '🏡 庭を保存したよ！',
    gardenPickSlot: '👆 飾りたい場所をタップしてね', gardenPickItem: '置くものを選んでね', gardenRemove: '❌ 外す',
    gardenLockedErr: '🔒 まだ解放されていない飾りがあるよ', gardenShare: '🔗 公開ページで自慢する',
    gardenFishCond: '釣った魚', gardenStampCond: '解放スタンプ',
    treeHead: 'MINNA NO KI', treeTitle: 'みんなの木', treeDesc: 'みんなが「ありがとう」を送り合うほど、この木は育つよ。奪い合わずに、育て合おう🌱',
    treeTotal: (n: number) => `みんなのありがとう合計 ${n}回`, treeYours: (n: number) => `きみが受け取ったありがとう：${n}回`,
    treeNext: (n: number, s: string) => `つぎの「${s}」まで あと${n}回`, treeMax: '🎉 でんせつの大樹に到達！みんなありがとう！',
    notifTitle: 'お知らせ', notifEmpty: 'まだお知らせはないよ', gotArigatou: '🌱 ありがとうをもらった！', navWallet: 'ウォレット',
    share: '📤 シェアする', linkCopied: '📋 シェア文をコピーしたよ！',
    msgLabel: 'メッセージ（任意・50文字まで）', msgPh: '例：手伝ってくれてありがとう！',
    dailyBonus: '🎁 デイリーボーナス', dailyClaim: '受け取る', dailyDone: '✅ 今日は受け取り済み', dailyDesc: '毎日ログインで +0.005 RSEED',
    dailyGot: (a: string) => `🎁 デイリーボーナス +${a} RSEED！`, daily: 'デイリーボーナス',
    badgesTitle: '🏅 実績バッジ', badgeLocked: '未獲得',
    totalSupply: '🌍 みんなで育てたRITATASEED', supplyNote: '上限2,000万枚に到達したら新規発行は止まるよ。みんなで少しずつ育てていこう🌱',
    poolTitle: '🤝 みんなのプール', poolNote: (n: string) => `使われたRSEEDは燃えずにここへ集まるよ。${n}枚たまったら、ありがとうの貢献度に応じてみんなに分配🌱`,
    poolSharedToast: (n: string) => `🤝 みんなのプールから ${n} RSEED 分配されたよ！`, poolShare: 'プール分配',
    rankByRseed: '💰 RSEED', rankByArigatou: '💚 ありがとう', rankByWeekly: '🔥 今週', weeklyEmpty: '今週はまだありがとうがないよ。最初の一人になろう🌱', thankBtn: '💚 ありがとう', setNameFirst: 'まずは名前を決めよう！', setNameDesc: 'ランキングやありがとうで表示される名前だよ', goSetName: '✏️ 名前を決める',
    shareUnlocked: (n: string) => `🌱 RSEEDで「${n}」NFTを手に入れた！感謝が価値になる経済圏 #RSEED #RITATASEED`,
    shareLocked: (n: string) => `🌱 RSEEDで「${n}」NFTを目指してるよ！感謝が価値になる経済圏 #RSEED #RITATASEED`,
  },
  en: {
    loading: 'Loading...', mailSent: 'Email sent!', mailSentDesc: 'Tap the link in the email to log in 🌱', tryAnother: 'Try another email',
    enterEmail: "Enter your email and we'll send a login link", emailPh: 'Email address', sendLink: '🌱 Send login link', homepageLink: '🌱 About this project →',
    emailInvalid: 'Invalid email address', sendFailed: 'Failed to send: ',
    guideTitle: 'Getting started 🌱', readNote: '📖 Read more on note', start: '🌱 Get started',
    requires: 'Requires: ', unlocked: '✅ Unlocked', locked: '🔒 Locked', sendToUnlock: '💚 Send arigatou to rank up',
    nftUnlockedDesc: (n: string) => `Congrats! You own "${n}" 🌱 New NFTs unlock as your rank rises. Soon you'll be able to mint real NFTs on BNB Chain.`,
    nftLockedDesc: (t: string) => `This NFT unlocks at the "${t}" rank. Exchange arigatou to rank up 🌱`,
    accumulated: 'Accumulating RSEED', full: 'Full 🌳', elapsed: 'Elapsed', fullClaim: '⛏️ Full! Tap to claim', mineRate: '+0.001 RSEED per hour, full in 24h',
    receiving: 'Claiming...', claim: (a: string) => `⛏️ Claim ${a} RSEED`, waiting: '⏳ Waiting to fill up', sendArigatou: '💚 Send arigatou',
    recentHistory: 'RECENT HISTORY', noHistory: 'No history yet', mining: 'Mining', arigatouSent: 'Arigatou sent', arigatouReceived: 'Arigatou received',
    ranking: 'RANKING', anon: 'Anonymous',
    sendArigatouTitle: 'SEND ARIGATOU', recipient: "Recipient's username", amountLabel: 'Arigatou to send (uses stamina)',
    costBalance: (c: string, b: string) => `Stamina cost: ${c}　/　Left: ${b}`,
    staminaLabel: (s: number, m: number) => `⚡ Gratitude stamina ${s}/${m} (recovers 1/hour)`, notEnoughStamina: '⚡ Not enough stamina. It recovers over time!',
    arigatouBonusToast: (r: string) => `💚 Arigatou sent! Bonus +${r} RSEED🌟`, arigatouBonus: 'Arigatou bonus', selfThanks: "You can't send arigatou to yourself 🌱",
    nftGallery: 'NFT GALLERY', unlockAt: (t: string) => `Unlock at ${t}`, rankUpUnlock: '🌱 Rank up to unlock NFTs', nftGalleryDesc: 'The more arigatou you exchange, the higher your rank and the more NFTs unlock. Genesis Seed is LEGEND-only, limited to 10 🌳',
    walletBalance: 'WALLET BALANCE', totalReceived: 'Total received', totalSent: 'Total sent', fAll: 'All', fReceived: 'Received', fSent: 'Sent', fMine: 'Mining', noHistory2: 'No history',
    profile: 'PROFILE', noName: 'No name set', arigatouTotal: (n: number) => `${n} arigatou received`, statBalance: 'Balance', statArigatou: 'Arigatou', statNft: 'NFTs',
    nextRank: (t: string) => `Next rank (${t})`, arigatouUnit: 'arigatou', usernameCard: '👤 Username', usernameDesc: 'Your display name in ranking and arigatou',
    namePh: 'Enter name (2-16 chars)', save: 'Save', avatarCard: '🎨 Avatar', avatarDesc: 'Pick your favorite icon', joinDiscord: 'Join Discord community', logout: 'Log out',
    redeemCard: '🎁 Enter a code', redeemDesc: 'Enter a code shared at events or on social media to get RSEED', redeemPh: 'Enter code', redeemBtn: 'Redeem', redeem: 'Code redeem', redeemInvalid: '⚠️ That code isn\'t valid', redeemUsed: 'You already used this code', redeemFull: '🙏 Sorry, the first 100 spots are gone', redeemRemaining: (n: number) => `${n} spots left`, redeemClosed: 'Closed', redeemOk: (n: string) => `🎁 +${n} RSEED received!`,
    shareProfileCard: '🔗 Share your page', shareProfileDesc: 'Show your page to friends or on social media', shareProfileBtn: '🔗 Copy link', profileLinkCopied: '🔗 Link copied!',
    supportCard: '🌱 Support this project', supportDesc: 'If you like it, supporting the dev means a lot (it does not affect your RSEED balance or ranking)', supportBtn: '☕ Support',
    supportCryptoCard: '🌱 Support with crypto', supportCryptoDesc: 'Sending to the address below really helps development (it does not affect your RSEED balance or ranking)', supportCopyAddr: '📋 Copy address', addrCopied: '📋 Address copied!',
    kujiHead: 'ARIGATOU OMIKUJI', kujiTitle: 'Arigatou Omikuji', kujiDesc1: '🌟 Great luck 1%: 10x mining (24h)　🌱 Good luck 9%: limited stamp', kujiDesc2: '🍵 Small luck 90%: daily oracle / 100% of the fee goes to the community pool', betLabel: `0.01 RSEED per draw (100% to the pool — nobody loses)`,
    balance: (b: string) => `Balance: ${b} RSEED`, drawing: '🎋 Drawing...', draw: '🎋 Draw omikuji', bigWin: '🌟 Great luck!', midWin: '🌱 Good luck!', miss: '🍵 Small luck', again: 'Again',
    daiEffect: 'Sacred Sapling buff! 10x mining speed for 24 hours 🌟', chuEffect: (s: string) => `Limited stamp "${s}" unlocked!`, chuAll: 'You already own every limited stamp! Amazing 🌟', shoEffect: "Today's oracle",
    buffActive: (h: number) => `🌟 Sacred Sapling active (${h}h left · 10x mining)`, kujiHistory: 'Omikuji',
    oracles: ['Your "thank you" today will change someone\'s whole day 🌱', 'Small gratitude grows a great tree. Step by step 🌿', 'The one who gives becomes the richest. That\'s the rule of this forest 🌳', 'The seed you planted is sprouting where you can\'t see 🌰', 'Gratitude circulates. What you give comes back around 💚', 'Take your time. A tree doesn\'t grow in a day 🍵'],
    nameMin: 'At least 2 characters', nameMax: '16 characters or fewer', nameInvalid: 'Contains invalid characters', nameTaken: 'This name is already taken', nameSaveFail: 'Failed to save',
    nameSaved: '✨ Name saved!', earned: (a: string) => `🌱 +${a} RSEED earned!`, saveFailed: '⚠️ Save failed: ', userNotFound: 'User not found', notEnough: 'Not enough RSEED', arigatouToast: '💚 Arigatou sent!',
    kujiRange: 'Enter between 0.001 and 10 RSEED', kujiNotEnough: 'Not enough RSEED!', titleUp: (t: string) => `🎉 Rank up! You're now ${t}`, avatarSaved: '✨ Avatar updated!',
    navHome: 'Home', navRank: 'Rank', navKuji: 'Omikuji', navNft: 'NFT', navProfile: 'Profile', navTree: 'Tree', navFishing: 'Fishing',
    fishHead: 'FISHING', fishTitle: '🎣 Arigatou Fishing', fishDesc: 'Cast your line, then tap the moment "!" appears! Better timing catches rarer fish. Collect them all 📖',
    fishCast: '🎣 Cast', fishWaiting: '…waiting for a bite…', fishNow: '🐟 Now! Tap!', fishScoreLabel: (n: number) => `Total score ${n}`,
    fishGot: (n: string, s: number) => `Caught ${n}! +${s}`, fishMiss: 'It got away…💨 Try again!', fishTooEarly: 'Too early!💨 It escaped', fishGotNothing: 'Caught nothing…🌊',
    fishBook: '📖 Fish Book', fishBookProgress: (a: number, b: number) => `Collection ${a}/${b}`, fishNewStamp: (s: string) => `🏅 Fishing stamp "${s}" unlocked!`, fishPlaying: 'Fishing...',
    fishTourney: '🏆 Weekly Fishing Cup', fishTourneyDesc: 'Compete with your last-7-days fishing score! Resets weekly', fishTourneyEmpty: 'No records this week yet. Catch the first one 🎣', ptsUnit: 'pts',
    snsTitle: '💬 Community Board', snsDesc: "Help each other out. No Discord needed 🌱",
    snsRulesTitle: 'Community Rules (important)',
    snsRules: '・Be kind. No harassment, discrimination, or abuse\n・Never post personal info or contacts (yours or others\')\n・No spam, ads, investment solicitation, or scams\n・No illegal, adult, or violent content\n・See something wrong? Tap 🚩 to report. Violations get hidden/removed\n・This is a place to help each other, not to fight 🌱',
    catAll: 'All', catQuestion: '❓Question', catChat: '💬Chat', catNotice: '📢Notice',
    snsPh: 'Ask a question or share something (up to 500 chars)', snsPost: '🌱 Post', snsPosting: 'Posting...', snsPosted: '🌱 Posted!',
    snsReplyPh: 'Write a reply… (up to 300 chars)', snsReply: 'Reply', snsReplied: '💬 Replied!', snsReplies: (n: number) => `💬 Replies ${n}`,
    snsReport: '🚩', snsReported: '🚩 Reported. We\'ll take a look', snsAlreadyReported: 'You already reported this', snsSelfReport: "You can't report your own post",
    snsHide: '🚫 Hide', snsHidden: '🚫 Hidden', snsNoticeAdminOnly: '📢 Only staff can post notices', snsTooLong: '⚠️ Check the length', snsEmpty: 'No posts yet. Be the first 🌱',
    justNow: 'just now', minAgo: (n: number) => `${n}m ago`, hourAgo: (n: number) => `${n}h ago`, dayAgo: (n: number) => `${n}d ago`,
    navGarden: '🏡 My Garden', gardenTitle: '🏡 My Garden', gardenDesc: 'Your garden grows with the arigatou you receive. Unlock decorations with fish and achievements 🌱',
    gardenStageLabel: (s: string) => `Current garden: ${s}`, gardenNextStage: (n: number, s: string) => `${n} more to reach "${s}"`, gardenMax: '🌈 Rainbow garden reached! Amazing!',
    gardenEditBtn: '🎨 Edit garden', gardenSave: '💾 Save', gardenCancel: 'Cancel', gardenSaved: '🏡 Garden saved!',
    gardenPickSlot: '👆 Tap a spot to decorate', gardenPickItem: 'Pick an item to place', gardenRemove: '❌ Remove',
    gardenLockedErr: '🔒 Some decorations are still locked', gardenShare: '🔗 Show off on your public page',
    gardenFishCond: 'Caught fish', gardenStampCond: 'Unlocked stamp',
    treeHead: 'COMMUNITY TREE', treeTitle: 'Our Tree', treeDesc: 'The more we send arigatou to each other, the bigger this tree grows. Grow together, not apart 🌱',
    treeTotal: (n: number) => `Total arigatou: ${n}`, treeYours: (n: number) => `Arigatou you received: ${n}`,
    treeNext: (n: number, s: string) => `${n} more to reach "${s}"`, treeMax: '🎉 The Legendary Tree! Thank you everyone!',
    notifTitle: 'Notifications', notifEmpty: 'No notifications yet', gotArigatou: '🌱 You received arigatou!', navWallet: 'Wallet',
    share: '📤 Share', linkCopied: '📋 Share text copied!',
    msgLabel: 'Message (optional, up to 50 chars)', msgPh: 'e.g. Thanks for helping me!',
    dailyBonus: '🎁 Daily bonus', dailyClaim: 'Claim', dailyDone: '✅ Claimed today', dailyDesc: 'Log in daily for +0.005 RSEED',
    dailyGot: (a: string) => `🎁 Daily bonus +${a} RSEED!`, daily: 'Daily bonus',
    badgesTitle: '🏅 Achievements', badgeLocked: 'Locked',
    totalSupply: '🌍 RITATASEED grown together', supplyNote: 'New minting stops once it reaches the 20M cap. Let\'s grow it together 🌱',
    poolTitle: '🤝 Community Pool', poolNote: (n: string) => `Used RSEED isn't burned — it collects here. At ${n} it's shared based on gratitude contributions 🌱`,
    poolSharedToast: (n: string) => `🤝 You received ${n} RSEED from the community pool!`, poolShare: 'Pool share',
    rankByRseed: '💰 RSEED', rankByArigatou: '💚 Arigatou', rankByWeekly: '🔥 This Week', weeklyEmpty: 'No arigatou yet this week. Be the first 🌱', thankBtn: '💚 Thank', setNameFirst: 'Set your name first!', setNameDesc: 'Your display name in ranking and arigatou', goSetName: '✏️ Set name',
    shareUnlocked: (n: string) => `🌱 I got the "${n}" NFT on RSEED! A gratitude economy where thanks has value. #RSEED #RITATASEED`,
    shareLocked: (n: string) => `🌱 I'm aiming for the "${n}" NFT on RSEED! A gratitude economy where thanks has value. #RSEED #RITATASEED`,
  },
}

function getTitle(count: number) {
  for (const t of TITLE_THRESHOLDS) if (count >= t.min) return t.name
  return 'SEED'
}

function getNextTitle(current: string) {
  const idx = TITLE_ORDER.indexOf(current)
  return TITLE_ORDER[idx + 1] ?? null
}

function getNextThreshold(current: string) {
  const next = getNextTitle(current)
  if (!next) return null
  return TITLE_THRESHOLDS.find(t => t.name === next)?.min ?? null
}

function isNftUnlocked(nft: typeof NFT_LIST[0], userTitle: string) {
  return TITLE_ORDER.indexOf(userTitle) >= TITLE_ORDER.indexOf(nft.requiredTitle)
}

function timeAgo(dateStr: string, lang: Lang = 'ja') {
  const diff = Date.now() - new Date(dateStr).getTime()
  const h = Math.floor(diff / 3600000)
  if (lang === 'en') {
    if (h < 1) return 'just now'
    if (h < 24) return `${h}h ago`
    return `${Math.floor(h / 24)}d ago`
  }
  if (h < 1) return 'さっき'
  if (h < 24) return `${h}時間前`
  return `${Math.floor(h / 24)}日前`
}

let audioCtx: AudioContext | null = null
function playTone(freqs: number[], dur = 0.15) {
  try {
    if (typeof window === 'undefined') return
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    audioCtx = audioCtx || new AC()
    const ctx = audioCtx
    freqs.forEach((f, idx) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sine'
      o.frequency.value = f
      o.connect(g); g.connect(ctx.destination)
      const start = ctx.currentTime + idx * dur
      g.gain.setValueAtTime(0.0001, start)
      g.gain.exponentialRampToValueAtTime(0.18, start + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
      o.start(start); o.stop(start + dur)
    })
  } catch {}
}

function Tree({ style }: { style?: React.CSSProperties }) {
  return (
    <svg style={{ opacity: 0.13, pointerEvents: 'none', ...style }} width="70" height="90" viewBox="0 0 80 100">
      <rect x="34" y="60" width="12" height="40" fill="#3a7d44" />
      <ellipse cx="40" cy="48" rx="28" ry="32" fill="#5a9e5a" />
      <ellipse cx="40" cy="30" rx="20" ry="24" fill="#3a7d44" />
      <ellipse cx="40" cy="16" rx="14" ry="18" fill="#6ab86a" />
    </svg>
  )
}

function Fireworks({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement | null>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const W = canvas.width = window.innerWidth
    const H = canvas.height = window.innerHeight
    const colors = ['#3a7d44', '#6ab86a', '#f0a830', '#e85d8a', '#5b8def', '#ffd24a']
    type P = { x: number; y: number; vx: number; vy: number; life: number; color: string }
    let particles: P[] = []
    const burst = (cx: number, cy: number) => {
      const color = colors[Math.floor(Math.random() * colors.length)]
      for (let i = 0; i < 46; i++) {
        const a = (Math.PI * 2 * i) / 46
        const s = 2 + Math.random() * 4
        particles.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, color })
      }
    }
    let bursts = 0
    const interval = setInterval(() => {
      burst(W * (0.2 + Math.random() * 0.6), H * (0.2 + Math.random() * 0.4))
      if (++bursts >= 5) clearInterval(interval)
    }, 350)
    let raf = 0
    const loop = () => {
      ctx.clearRect(0, 0, W, H)
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.life -= 0.016
        ctx.globalAlpha = Math.max(p.life, 0)
        ctx.fillStyle = p.color
        ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill()
      })
      particles = particles.filter(p => p.life > 0)
      if (particles.length > 0 || bursts < 5) raf = requestAnimationFrame(loop)
      else onDone()
    }
    raf = requestAnimationFrame(loop)
    return () => { clearInterval(interval); cancelAnimationFrame(raf) }
  }, [onDone])
  return <canvas ref={ref} style={{ position: 'fixed', inset: 0, zIndex: 300, pointerEvents: 'none' }} />
}

export default function Home() {
  const [tab, setTab] = useState<Tab>('home')
  const [email, setEmail] = useState('')
  const [user, setUser] = useState<User | null>(null)
  const [rseed, setRseed] = useState(0)
  const [arigatouCount, setArigatouCount] = useState(0)
  const [mining, setMining] = useState(false)
  const [accumulatedHours, setAccumulatedHours] = useState(0)
  const [accumulatedRseed, setAccumulatedRseed] = useState(0)
  const [accumulatedFrac, setAccumulatedFrac] = useState(0)
  const [lastMined, setLastMined] = useState<string | null>(null)
  const [showTutorial, setShowTutorial] = useState(false)
  const [selectedNft, setSelectedNft] = useState<typeof NFT_LIST[0] | null>(null)
  const [fireworks, setFireworks] = useState(false)
  const [avatar, setAvatar] = useState('')
  const [lastDaily, setLastDaily] = useState<string | null>(null)
  const [claimingDaily, setClaimingDaily] = useState(false)
  const [totalSupply, setTotalSupply] = useState(0)
  const [poolAmount, setPoolAmount] = useState(0)
  const [rankBy, setRankBy] = useState<'rseed' | 'arigatou' | 'weekly'>('rseed')
  const [soundOn, setSoundOn] = useState(true)
  const [lang, setLang] = useState<Lang>('ja')
  const [showNotif, setShowNotif] = useState(false)
  const [notifSeen, setNotifSeen] = useState(0)
  const prevTitleRef = useRef<string | null>(null)
  const t = STR[lang]
  const [loginError, setLoginError] = useState('')
  const [magicSent, setMagicSent] = useState(false)
  const [loading, setLoading] = useState(true)
  const [ranking, setRanking] = useState<RankUser[]>([])
  const [weeklyRanking, setWeeklyRanking] = useState<RankUser[]>([])
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [arigatouTarget, setArigatouTarget] = useState('')
  const [arigatouAmount, setArigatouAmount] = useState(1)
  const [arigatouMessage, setArigatouMessage] = useState('')
  const [redeemInput, setRedeemInput] = useState('')
  const [redeeming, setRedeeming] = useState(false)
  const [limitRemaining, setLimitRemaining] = useState<Record<string, number>>({})
  const [sendingArigatou, setSendingArigatou] = useState(false)
  const [toast, setToast] = useState('')
  const [walletFilter, setWalletFilter] = useState<'all' | 'mine' | 'sent' | 'received'>('all')
  const [kujiResult, setKujiResult] = useState<null | { kind: 'dai' | 'chu' | 'sho'; stamp?: string; oracle?: string }>(null)
  const [kujiPlaying, setKujiPlaying] = useState(false)
  const [stamina, setStamina] = useState(STAMINA_MAX)
  const [miningBuffUntil, setMiningBuffUntil] = useState<string | null>(null)
  const [unlockedStamps, setUnlockedStamps] = useState<string[]>([])
  const [treeTotal, setTreeTotal] = useState(0)
  // 🎣 釣りゲー
  const [fishCaught, setFishCaught] = useState<Record<string, number>>({})
  const [fishScore, setFishScore] = useState(0) // 累計スコア（この端末セッション内・スタンプ解放判定用）
  const [castState, setCastState] = useState<'idle' | 'casting' | 'bite' | 'result'>('idle')
  const [lastCatch, setLastCatch] = useState<null | { emoji: string; score: number; rank: number; newStamp?: string }>(null)
  const biteTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const biteAt = useRef(0)
  const [fishRanking, setFishRanking] = useState<{ id: string; username: string | null; avatar: string | null; score: number }[]>([])
  // 💬 SNS掲示板
  const [fishView, setFishView] = useState<'game' | 'sns'>('game')
  const [isAdmin, setIsAdmin] = useState(false)
  const [posts, setPosts] = useState<BoardPost[]>([])
  const [snsCat, setSnsCat] = useState<'all' | 'question' | 'chat' | 'notice'>('all')
  const [postCat, setPostCat] = useState<'question' | 'chat' | 'notice'>('question')
  const [postBody, setPostBody] = useState('')
  const [posting, setPosting] = useState(false)
  const [openPostId, setOpenPostId] = useState<string | null>(null)
  const [replies, setReplies] = useState<Record<string, BoardReply[]>>({})
  const [replyBody, setReplyBody] = useState('')
  const [rulesOpen, setRulesOpen] = useState(false)
  // 🏡 マイガーデン
  const [treeView, setTreeView] = useState<'tree' | 'garden'>('tree')
  const [garden, setGarden] = useState<(string | null)[]>(Array(GARDEN_SLOTS).fill(null))
  const [gardenEdit, setGardenEdit] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null)
  const [gardenSaving, setGardenSaving] = useState(false)
  const gardenBackup = useRef<(string | null)[]>([])
  const [username, setUsername] = useState('')
  const [usernameInput, setUsernameInput] = useState('')
  const [savingName, setSavingName] = useState(false)
  const [nameError, setNameError] = useState('')

  const userTitle = getTitle(arigatouCount)
  const nextTitle = getNextTitle(userTitle)
  const nextThreshold = getNextThreshold(userTitle)
  const progress = nextThreshold ? Math.min((arigatouCount / nextThreshold) * 100, 100) : 100
  const notifications = history.filter(h => h.type === 'arigatou_received')
  const unreadCount = notifications.filter(h => new Date(h.created_at).getTime() > notifSeen).length
  const nftCount = NFT_LIST.filter(n => isNftUnlocked(n, userTitle)).length
  const badgeStats: BadgeStats = { rseed, arigatouCount, nftCount, mined: history.some(h => h.type === 'mine') }
  const todayStr = new Date().toDateString()
  const canClaimDaily = !lastDaily || new Date(lastDaily).toDateString() !== todayStr

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_, session) => {
      const u = session?.user ?? null
      setUser(u)
      if (u) {
        await loadUser(u.id); await loadRanking(); await loadWeekly(); await loadTotalSupply(); await loadPool(); await loadRedeemRemaining(); await loadTree()
        await loadFishRanking()
        await loadIsAdmin()
        await maybeDistributePool(u.id) // プールが閾値に達していたら貢献度に応じて分配
        if (!localStorage.getItem('rseed_tutorial_seen')) setShowTutorial(true)
      }
      setLoading(false)
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    const saved = localStorage.getItem('rseed_last_email')
    if (saved) setEmail(saved)
    const savedLang = localStorage.getItem('rseed_lang')
    if (savedLang === 'en' || savedLang === 'ja') setLang(savedLang)
    if (localStorage.getItem('rseed_sound') === 'off') setSoundOn(false)
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
    const seen = localStorage.getItem('rseed_notif_seen')
    if (seen) setNotifSeen(Number(seen))
  }, [])

  const openNotif = () => {
    setShowNotif(true)
    const now = Date.now()
    setNotifSeen(now)
    localStorage.setItem('rseed_notif_seen', String(now))
  }

  const toggleLang = () => {
    const next: Lang = lang === 'ja' ? 'en' : 'ja'
    setLang(next)
    localStorage.setItem('rseed_lang', next)
  }

  useEffect(() => {
    if (!user) return
    const id = setInterval(() => applyAccumulated(lastMined), 5000)
    return () => clearInterval(id)
  }, [user, lastMined])

  useEffect(() => {
    const prev = prevTitleRef.current
    if (prev && TITLE_ORDER.indexOf(userTitle) > TITLE_ORDER.indexOf(prev)) {
      setFireworks(true)
      showToast(t.titleUp(userTitle))
    }
    prevTitleRef.current = userTitle
  }, [userTitle])

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const playSound = (kind: 'success' | 'win' | 'pop') => {
    if (!soundOn) return
    if (kind === 'win') playTone([660, 880, 1100, 1320])
    else if (kind === 'success') playTone([660, 990])
    else playTone([880, 1175])
  }

  const handleShareNft = async (nft: typeof NFT_LIST[0]) => {
    const unlocked = isNftUnlocked(nft, userTitle)
    const text = unlocked ? t.shareUnlocked(nft.name) : t.shareLocked(nft.name)
    const url = typeof window !== 'undefined' ? window.location.origin : ''
    const nav = typeof navigator !== 'undefined' ? navigator : undefined
    try {
      if (nav?.share) {
        try {
          const res = await fetch(nft.image)
          const blob = await res.blob()
          const file = new File([blob], `${nft.id}.jpg`, { type: blob.type })
          if (nav.canShare?.({ files: [file] })) {
            await nav.share({ title: nft.name, text, url, files: [file] })
            return
          }
        } catch {}
        await nav.share({ title: nft.name, text, url })
      } else {
        await nav?.clipboard?.writeText(`${text}\n${url}`)
        showToast(t.linkCopied)
      }
    } catch {}
  }

  const closeTutorial = () => {
    localStorage.setItem('rseed_tutorial_seen', '1')
    setShowTutorial(false)
  }

  const handlePickAvatar = async (emoji: string) => {
    if (!user) return
    setAvatar(emoji)
    const { error } = await supabase.from('users').update({ avatar: emoji }).eq('id', user.id)
    if (error) { showToast(t.saveFailed + error.message); return }
    showToast(t.avatarSaved)
    await loadRanking()
  }

  // 大吉バフ（聖なる苗木）中はマイニング10倍
  const buffMultiplier = (buffUntil: string | null) => (buffUntil && new Date(buffUntil).getTime() > Date.now()) ? 10 : 1

  const calcAccumulated = (lm: string | null, buffUntil: string | null) => {
    const mult = buffMultiplier(buffUntil) * issuanceFactor(totalSupply) // バフ×供給逓減
    if (!lm) return { hours: 24, rseed: 0.024 * mult, frac: 1 }
    const diff = Date.now() - new Date(lm).getTime()
    const rawHours = Math.min(diff / 3600000, 24)
    return { hours: Math.floor(rawHours), rseed: rawHours * 0.001 * mult, frac: rawHours / 24 }
  }

  const applyAccumulated = (lm: string | null, buffUntil: string | null = miningBuffUntil) => {
    const { hours, rseed: acc, frac } = calcAccumulated(lm, buffUntil)
    setAccumulatedHours(hours)
    setAccumulatedRseed(acc)
    setAccumulatedFrac(frac)
  }

  const loadUser = async (uid: string) => {
    // 行が無ければ作る（既にあれば何もしない）→ 以降の保存が必ず通るように
    // 行の用意・スタミナ回復はすべてサーバー側関数（ensure_user）が行う
    const { data } = await supabase.rpc('ensure_user')
    if (!data) return
    const d = data as { rseed: number; last_mined: string | null; arigatou_count: number; username: string | null; avatar: string | null; last_daily: string | null; stamina: number; mining_buff_until: string | null; unlocked_stamps: string[] | null }
    // 釣り図鑑と庭は別途読む（fish_caught / garden 列はselect許可済み）
    const { data: fcRow } = await supabase.from('users').select('fish_caught, garden').eq('id', uid).maybeSingle()
    const fc = (fcRow?.fish_caught ?? {}) as Record<string, number>
    setFishCaught(fc)
    const g = (fcRow?.garden ?? []) as (string | null)[]
    setGarden(Array.from({ length: GARDEN_SLOTS }, (_, i) => g[i] ?? null))
    setFishScore(Object.entries(fc).reduce((s, [emoji, n]) => s + (FISH.find(f => f.emoji === emoji)?.score ?? 0) * (n as number), 0))
    setRseed(d.rseed ?? 0)
    setArigatouCount(d.arigatou_count ?? 0)
    setUsername(d.username ?? '')
    setUsernameInput(d.username ?? '')
    if (d.avatar) setAvatar(d.avatar)
    setLastMined(d.last_mined)
    setMiningBuffUntil(d.mining_buff_until ?? null)
    setUnlockedStamps(d.unlocked_stamps ?? [])
    setStamina(d.stamina ?? STAMINA_MAX)
    setLastDaily(d.last_daily)
    applyAccumulated(d.last_mined, d.mining_buff_until ?? null)
    const { data: hist } = await supabase.from('history').select('*').eq('user_id', uid).neq('type', 'catch').order('created_at', { ascending: false }).limit(10)
    setHistory(hist ?? [])
  }

  const loadRanking = async () => {
    const withAvatar = await supabase.from('users').select('id, username, rseed, arigatou_count, avatar').neq('id', TREASURY_ID).order('rseed', { ascending: false }).limit(50)
    const data: RankUser[] | null = withAvatar.data
      ? withAvatar.data
      : (await supabase.from('users').select('id, username, rseed, arigatou_count').neq('id', TREASURY_ID).order('rseed', { ascending: false }).limit(50)).data
    setRanking(data ?? [])
  }

  // 週間ランキング：直近7日間で「もらったありがとう」の数を集計する。
  // くじの当たりも history に arigatou_received として入るが、本物のありがとうだけ
  // from_username（送り主名）が付くので、それで区別して数える。
  const loadWeekly = async () => {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    let rows: { user_id: string }[] = []
    const rich = await supabase.from('history').select('user_id, from_username').eq('type', 'arigatou_received').gte('created_at', since)
    if (rich.data) {
      rows = rich.data.filter(r => r.from_username) // 本物のありがとうだけ（くじは除外）
    } else {
      // from_username 列が無い古いDBでも動くフォールバック（くじも含むが履歴は数える）
      const plain = await supabase.from('history').select('user_id').eq('type', 'arigatou_received').gte('created_at', since)
      rows = plain.data ?? []
    }
    const counts: Record<string, number> = {}
    for (const r of rows) counts[r.user_id] = (counts[r.user_id] ?? 0) + 1
    const ids = Object.keys(counts).filter(id => id !== TREASURY_ID)
    if (ids.length === 0) { setWeeklyRanking([]); return }
    const { data: us } = await supabase.from('users').select('id, username, rseed, arigatou_count, avatar').in('id', ids)
    const list: RankUser[] = (us ?? []).map(u => ({ ...u, weekly: counts[u.id] ?? 0 }))
    list.sort((a, b) => (b.weekly ?? 0) - (a.weekly ?? 0))
    setWeeklyRanking(list)
  }

  const loadTotalSupply = async () => {
    const { data } = await supabase.from('users').select('rseed')
    if (data) setTotalSupply(data.reduce((s, u) => s + (u.rseed ?? 0), 0))
  }

  // みんなのプール分配：閾値に達したら「貢献度（もらった数＋送った数）」に応じて傾斜分配。
  // 分配権はプールを条件付きUPDATE（閾値以上のときだけ0にできる）で確保するので、
  // 同時に複数人が開いても二重分配は起きにくい（厳密なアトミック化はRPC移行時に）。
  const maybeDistributePool = async (_uid: string) => {
    // 閾値チェック・分配・二重防止はすべてサーバー側関数（distribute_pool）が厳密に行う
    const { data } = await supabase.rpc('distribute_pool')
    const d = data as { distributed: boolean; my_share?: number } | null
    if (d?.distributed) {
      setPoolAmount(0)
      const share = d.my_share ?? 0
      if (share > 0) {
        setRseed(r => r + share)
        setFireworks(true)
        playSound('win')
        showToast(t.poolSharedToast(share.toFixed(4)))
      }
      await loadRanking()
    }
  }

  // 🎣 竿を投げる → ランダムな時間後に「あたり(!)」が来る
  const castLine = () => {
    if (castState !== 'idle') return
    setLastCatch(null)
    setCastState('casting')
    const wait = 900 + Math.random() * 2600 // 0.9〜3.5秒後にあたり
    biteTimer.current = setTimeout(() => {
      setCastState('bite')
      biteAt.current = Date.now()
      // 1.1秒以内にタップしないと逃げられる
      biteTimer.current = setTimeout(() => {
        setCastState(s => { if (s === 'bite') { showToast(t.fishMiss); playSound('pop'); return 'idle' } return s })
      }, 1100)
    }, wait)
  }

  // 画面タップ：あたり中なら釣り上げ、待ち中なら早すぎでミス
  const hookFish = async () => {
    if (castState === 'casting') { // 早すぎ
      if (biteTimer.current) clearTimeout(biteTimer.current)
      setCastState('idle'); showToast(t.fishTooEarly); playSound('pop'); return
    }
    if (castState !== 'bite' || !user) return
    if (biteTimer.current) clearTimeout(biteTimer.current)
    const reaction = Date.now() - biteAt.current // 反応時間(ms)。速いほど高精度
    const accuracy = Math.max(0, 1 - reaction / 1100) // 0〜1
    const fish = pickFish(accuracy)
    setCastState('result')
    playSound(fish.rank >= 4 ? 'win' : fish.rank >= 3 ? 'success' : 'pop')
    if (fish.rank >= 4) setFireworks(true)
    // 図鑑にサーバー側で記録（スコア範囲チェック付き＝改ざん防止）
    await supabase.rpc('record_catch', { p_fish: fish.emoji, p_score: fish.score })
    const newCaught = { ...fishCaught, [fish.emoji]: (fishCaught[fish.emoji] ?? 0) + 1 }
    setFishCaught(newCaught)
    const newScore = fishScore + fish.score
    // スタンプ解放判定（節目を跨いだら）
    let newStamp: string | undefined
    for (const tier of FISH_STAMP_TIERS) {
      if (fishScore < tier.min && newScore >= tier.min && !unlockedStamps.includes(tier.stamp)) { newStamp = tier.stamp; break }
    }
    if (newStamp) {
      // スタンプ解放はサーバー側RPCで（許可リスト検証つき・改ざん防止）
      const { data: us } = await supabase.rpc('unlock_stamp', { p_stamp: newStamp })
      const arr = (us as { unlocked_stamps?: string[] } | null)?.unlocked_stamps
      setUnlockedStamps(arr ?? [...unlockedStamps, newStamp])
    }
    setFishScore(newScore)
    setLastCatch({ emoji: fish.emoji, score: fish.score, rank: fish.rank, newStamp })
    showToast(fish.score > 0 ? t.fishGot(fish.emoji, fish.score) : t.fishGotNothing)
    if (fish.score > 0) loadFishRanking() // 大会順位を更新（裏で）
  }

  // 🎣 釣り大会：直近7日の釣りスコア合計でランキング（毎週入れ替わる）
  const loadFishRanking = async () => {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    const { data: rows } = await supabase.from('history').select('user_id, amount').eq('type', 'catch').gte('created_at', since)
    if (!rows) { setFishRanking([]); return }
    const sum: Record<string, number> = {}
    for (const r of rows) sum[r.user_id] = (sum[r.user_id] ?? 0) + (r.amount ?? 0)
    const ids = Object.keys(sum).filter(id => id !== TREASURY_ID)
    if (ids.length === 0) { setFishRanking([]); return }
    const { data: us } = await supabase.from('users').select('id, username, avatar').in('id', ids)
    const list = (us ?? []).map(u => ({ ...u, score: sum[u.id] ?? 0 }))
    list.sort((a, b) => b.score - a.score)
    setFishRanking(list.slice(0, 10))
  }

  // ── 💬 SNS掲示板 ──（時刻表示は既存の timeAgo(dateStr, lang) を使う）
  const loadPosts = async () => {
    const { data } = await supabase.from('posts')
      .select('id, user_id, username, avatar, category, body, reply_count, created_at')
      .order('created_at', { ascending: false }).limit(50)
    setPosts((data as BoardPost[]) ?? [])
  }

  const loadReplies = async (postId: string) => {
    const { data } = await supabase.from('post_replies')
      .select('id, post_id, user_id, username, avatar, body, created_at')
      .eq('post_id', postId).order('created_at', { ascending: true })
    setReplies(r => ({ ...r, [postId]: (data as BoardReply[]) ?? [] }))
  }

  const loadIsAdmin = async () => {
    const { data } = await supabase.rpc('am_i_admin')
    setIsAdmin(data === true)
  }

  const handleCreatePost = async () => {
    if (!user || posting) return
    if (!username) { showToast(t.setNameFirst); return }
    const body = postBody.trim()
    if (!body) return
    setPosting(true)
    const { error } = await supabase.rpc('create_post', { p_category: postCat, p_body: body })
    if (error) {
      const m = error.message ?? ''
      showToast(m.includes('NOT_ADMIN') ? t.snsNoticeAdminOnly : m.includes('NO_USERNAME') ? t.setNameFirst : m.includes('BAD_BODY') ? t.snsTooLong : t.saveFailed + m)
    } else {
      setPostBody('')
      playSound('pop')
      showToast(t.snsPosted)
      await loadPosts()
    }
    setPosting(false)
  }

  const handleCreateReply = async (postId: string) => {
    if (!user || posting) return
    if (!username) { showToast(t.setNameFirst); return }
    const body = replyBody.trim()
    if (!body) return
    setPosting(true)
    const { error } = await supabase.rpc('create_reply', { p_post_id: postId, p_body: body })
    if (error) {
      const m = error.message ?? ''
      showToast(m.includes('NO_USERNAME') ? t.setNameFirst : m.includes('BAD_BODY') ? t.snsTooLong : t.saveFailed + m)
    } else {
      setReplyBody('')
      playSound('pop')
      showToast(t.snsReplied)
      await loadReplies(postId)
      await loadPosts() // 返信数を更新
    }
    setPosting(false)
  }

  const handleReport = async (targetType: 'post' | 'reply', targetId: string, postId?: string) => {
    if (!user) return
    const { error } = await supabase.rpc('report_content', { p_target_type: targetType, p_target_id: targetId })
    if (error) {
      const m = error.message ?? ''
      showToast(m.includes('ALREADY_REPORTED') ? t.snsAlreadyReported : m.includes('SELF_REPORT') ? t.snsSelfReport : t.saveFailed + m)
    } else {
      showToast(t.snsReported)
      await loadPosts()
      if (postId) await loadReplies(postId)
    }
  }

  const handleModerate = async (targetType: 'post' | 'reply', targetId: string, postId?: string) => {
    if (!user || !isAdmin) return
    const { error } = await supabase.rpc('moderate_content', { p_target_type: targetType, p_target_id: targetId, p_hidden: true })
    if (error) { showToast(t.saveFailed + (error.message ?? '')); return }
    showToast(t.snsHidden)
    await loadPosts()
    if (postId) await loadReplies(postId)
  }

  // 🏡 庭を保存（所持検証はサーバー側 set_garden が行う）
  const handleSaveGarden = async () => {
    if (!user || gardenSaving) return
    setGardenSaving(true)
    const { error } = await supabase.rpc('set_garden', { p_items: garden })
    if (error) {
      const m = error.message ?? ''
      showToast(m.includes('ITEM_LOCKED') ? t.gardenLockedErr : t.saveFailed + m)
    } else {
      playSound('success')
      showToast(t.gardenSaved)
      setGardenEdit(false)
      setSelectedSlot(null)
    }
    setGardenSaving(false)
  }

  // みんなの木：全ユーザーの「もらったありがとう」合計で育つ
  const loadTree = async () => {
    const { data } = await supabase.from('users').select('arigatou_count').neq('id', TREASURY_ID)
    if (data) setTreeTotal(data.reduce((s, u) => s + (u.arigatou_count ?? 0), 0))
  }

  const loadPool = async () => {
    const { data } = await supabase.from('users').select('rseed').eq('id', TREASURY_ID).maybeSingle()
    setPoolAmount(data?.rseed ?? 0)
  }

  const handleLogin = async () => {
    setLoginError('')
    const trimmed = email.trim()
    if (!trimmed.includes('@')) { setLoginError(t.emailInvalid); return }
    const { error } = await supabase.auth.signInWithOtp({ email: trimmed })
    if (error) { setLoginError(t.sendFailed + error.message); return }
    localStorage.setItem('rseed_last_email', trimmed)
    setMagicSent(true)
  }

  const handleSaveUsername = async () => {
    if (!user) return
    setNameError('')
    const name = usernameInput.trim()
    if (name.length < 2) { setNameError(t.nameMin); return }
    if (name.length > 16) { setNameError(t.nameMax); return }
    if (!/^[a-zA-Z0-9_ぁ-んァ-ヶー一-龠]+$/.test(name)) { setNameError(t.nameInvalid); return }
    setSavingName(true)
    const { data: existing } = await supabase.from('users').select('id').ilike('username', name).neq('id', user.id).maybeSingle()
    if (existing) { setNameError(t.nameTaken); setSavingName(false); return }
    const { error } = await supabase.from('users').update({ username: name }).eq('id', user.id)
    setSavingName(false)
    if (error) { setNameError(/unique|duplicate/i.test(error.message) ? t.nameTaken : t.nameSaveFail); return }
    setUsername(name)
    await loadRanking()
    showToast(t.nameSaved)
  }

  const handleMine = async () => {
    if (!user || accumulatedRseed <= 0 || mining) return
    setMining(true)
    await new Promise(r => setTimeout(r, 1200))
    // 計算・上限ガード・記録はすべてサーバー側関数（claim_mining）で行う
    const { data, error } = await supabase.rpc('claim_mining')
    if (!error && data) {
      const d = data as { earned: number; balance: number; last_mined: string }
      setRseed(d.balance)
      setLastMined(d.last_mined)
      applyAccumulated(d.last_mined)
      playSound('success')
      showToast(t.earned(d.earned.toFixed(3)))
      await loadRanking(); await loadTotalSupply()
    } else {
      showToast(t.saveFailed + (error?.message ?? ''))
    }
    setMining(false)
  }

  const handleClaimDaily = async () => {
    if (!user || !canClaimDaily || claimingDaily) return
    setClaimingDaily(true)
    // 判定・逓減・上限ガード・スタミナ回復はすべてサーバー側関数（claim_daily）で行う
    const { data, error } = await supabase.rpc('claim_daily')
    if (!error && data) {
      const d = data as { amount: number; balance: number; stamina: number; last_daily: string }
      setRseed(d.balance)
      setStamina(d.stamina)
      setLastDaily(d.last_daily)
      setFireworks(true)
      playSound('win')
      showToast(t.dailyGot(d.amount.toFixed(3)))
      await loadRanking(); await loadTotalSupply()
    } else {
      showToast(t.saveFailed + (error?.message ?? ''))
    }
    setClaimingDaily(false)
  }

  // 引換コード：判定・二重取り防止・先着上限・上限ガードはすべてサーバー側関数（redeem_code）で行う。
  // コードの中身もサーバーの中にあり、ブラウザからは見えない。
  const handleRedeem = async () => {
    if (!user || redeeming) return
    const code = redeemInput.trim()
    if (!code) return
    setRedeeming(true)
    const { data, error } = await supabase.rpc('redeem_code', { p_code: code })
    if (error || !data) {
      const m = error?.message ?? ''
      showToast(m.includes('INVALID_CODE') ? t.redeemInvalid : m.includes('CODE_USED') ? t.redeemUsed : m.includes('CODE_FULL') ? t.redeemFull : t.saveFailed + m)
      setRedeeming(false)
      return
    }
    const d = data as { granted: number; balance: number }
    setRseed(d.balance)
    setRedeemInput('')
    setFireworks(true)
    playSound('win')
    showToast(t.redeemOk(d.granted.toFixed(3)))
    await loadTotalSupply()
    await loadRedeemRemaining()
    setRedeeming(false)
  }

  // 公開プロフィールページのURLを共有（対応端末はネイティブ共有、無ければコピー）
  const handleShareProfile = async () => {
    if (!username) { showToast(t.setNameFirst); return }
    const url = `${window.location.origin}/u/${encodeURIComponent(username)}`
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: 'RSEED', url })
      } else {
        await navigator.clipboard.writeText(url)
        showToast(t.profileLinkCopied)
      }
    } catch { /* キャンセル等は無視 */ }
  }

  // 先着上限つきコードの「残り枠」を集計する
  const loadRedeemRemaining = async () => {
    const out: Record<string, number> = {}
    for (const code of Object.keys(REDEEM_LIMITS)) {
      const { count } = await supabase.from('history').select('*', { count: 'exact', head: true }).eq('type', 'redeem').eq('message', code)
      out[code] = Math.max(REDEEM_LIMITS[code] - (count ?? 0), 0)
    }
    setLimitRemaining(out)
  }

  // スタミナ制ありがとう：残高増減・スタミナ・プール積立・履歴は
  // すべてサーバー側関数（send_arigatou）がひとつのトランザクションで行う（改ざん不能・巻き戻りなし）
  const handleSendArigatou = async () => {
    if (!user || !arigatouTarget.trim() || sendingArigatou) return
    setSendingArigatou(true)
    const { data, error } = await supabase.rpc('send_arigatou', {
      p_target: arigatouTarget.trim(),
      p_n: arigatouAmount,
      p_msg: arigatouMessage.trim().slice(0, 50),
    })
    if (error || !data) {
      const m = error?.message ?? ''
      showToast(m.includes('USER_NOT_FOUND') ? t.userNotFound : m.includes('NOT_ENOUGH_STAMINA') ? t.notEnoughStamina : m.includes('SELF_THANKS') ? t.selfThanks : t.saveFailed + m)
      setSendingArigatou(false)
      return
    }
    const d = data as { sender_reward: number; balance: number; stamina: number }
    setRseed(d.balance)
    setStamina(d.stamina)
    setArigatouTarget('')
    setArigatouMessage('')
    playSound('pop')
    showToast(t.arigatouBonusToast(d.sender_reward.toFixed(3)))
    await loadPool(); await loadTree()
    setSendingArigatou(false)
  }

  // ありがとうおみくじ：抽選・プール還元・バフ/スタンプ付与はすべて
  // サーバー側関数（draw_omikuji）で行う（当たりの偽装は不可能）
  const handleKuji = async () => {
    if (!user || kujiPlaying) return
    if (rseed < KUJI_COST) { showToast(t.kujiNotEnough); return }
    setKujiPlaying(true)
    setKujiResult(null)
    const [{ data, error }] = await Promise.all([
      supabase.rpc('draw_omikuji'),
      new Promise(r => setTimeout(r, 1800)), // 演出のドキドキ時間
    ])
    if (error || !data) {
      const m = error?.message ?? ''
      showToast(m.includes('NOT_ENOUGH_RSEED') ? t.kujiNotEnough : t.saveFailed + m)
      setKujiPlaying(false)
      return
    }
    const d = data as { kind: 'dai' | 'chu' | 'sho'; stamp?: string; buff_until?: string; balance: number }
    setRseed(d.balance)
    setPoolAmount(p => p + KUJI_COST)
    if (d.kind === 'dai') {
      setMiningBuffUntil(d.buff_until ?? null)
      applyAccumulated(lastMined, d.buff_until ?? null)
      setKujiResult({ kind: 'dai' })
      setFireworks(true); playSound('win')
    } else if (d.kind === 'chu') {
      if (d.stamp) setUnlockedStamps(s => (s.includes(d.stamp!) ? s : [...s, d.stamp!]))
      setKujiResult({ kind: 'chu', stamp: d.stamp })
      playSound('success')
    } else {
      setKujiResult({ kind: 'sho', oracle: t.oracles[Math.floor(Math.random() * t.oracles.length)] })
      playSound('pop')
    }
    setKujiPlaying(false)
  }

  const G = { background: '#f7fbf4' }
  const W = { background: '#fff' }
  const borderGreen = '0.5px solid #d4eacc'
  const textPrimary = { color: '#2d4a2d' }
  const textMuted = { color: '#8ab88a' }
  const textGreen = { color: '#3a7d44' }
  const pill = { background: '#edf7e8', border: '0.5px solid #c8e8bc', borderRadius: 10, padding: '1px 7px', fontSize: 10, ...textGreen, display: 'inline-block' }

  if (loading) return <main style={{ minHeight: '100vh', ...G, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><p style={textMuted}>{t.loading}</p></main>

  if (!user) return (
    <main style={{ minHeight: '100vh', ...G, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24, padding: 20 }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 28, fontWeight: 500, letterSpacing: 4, ...textGreen }}>RSEED</div>
        <div style={{ fontSize: 11, ...textMuted, letterSpacing: 2, marginTop: 2 }}>RITATASEED</div>
      </div>
      <button onClick={toggleLang} style={{ background: '#edf7e8', border: '0.5px solid #c8e8bc', borderRadius: 20, padding: '5px 14px', fontSize: 12, ...textGreen, cursor: 'pointer' }}>
        {lang === 'ja' ? '🌐 English' : '🌐 日本語'}
      </button>
      <div style={{ ...W, border: borderGreen, borderRadius: 20, padding: '24px 20px', width: '100%', maxWidth: 320, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {magicSent ? (
          <>
            <div style={{ textAlign: 'center', fontSize: 32 }}>📬</div>
            <p style={{ textAlign: 'center', ...textGreen, fontWeight: 500, fontSize: 15 }}>{t.mailSent}</p>
            <p style={{ textAlign: 'center', ...textMuted, fontSize: 13, lineHeight: 1.6 }}>{t.mailSentDesc}</p>
            <button onClick={() => { setMagicSent(false); setEmail('') }} style={{ padding: '10px 0', borderRadius: 30, background: 'transparent', color: '#3a7d44', fontWeight: 500, fontSize: 13, border: '0.5px solid #c8e8bc', cursor: 'pointer' }}>
              {t.tryAnother}
            </button>
          </>
        ) : (
          <>
            <p style={{ textAlign: 'center', ...textMuted, fontSize: 13 }}>{t.enterEmail}</p>
            <input type="email" placeholder={t.emailPh} value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleLogin()}
              style={{ padding: '12px 16px', borderRadius: 12, border: '0.5px solid #c8e8bc', ...G, ...textPrimary, fontSize: 14, outline: 'none', width: '100%' }} />
            <button onClick={handleLogin} style={{ padding: '13px 0', borderRadius: 30, background: '#3a7d44', color: '#fff', fontWeight: 500, fontSize: 14, border: 'none', cursor: 'pointer' }}>
              {t.sendLink}
            </button>
            {loginError && <p style={{ color: '#e24b4a', fontSize: 12, textAlign: 'center' }}>{loginError}</p>}
            <a href="/about" style={{ textAlign: 'center', color: '#8ab88a', fontSize: 12, textDecoration: 'none', marginTop: 2 }}>{t.homepageLink}</a>
          </>
        )}
      </div>
    </main>
  )

  return (
    <main style={{ minHeight: '100vh', ...G, maxWidth: 420, margin: '0 auto', position: 'relative', paddingBottom: 75 }}>

      {fireworks && <Fireworks onDone={() => setFireworks(false)} />}

      {showNotif && (
        <div onClick={() => setShowNotif(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(45,74,45,0.45)', zIndex: 200, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '70px 16px 16px' }}>
          <div onClick={e => e.stopPropagation()}
            style={{ ...W, borderRadius: 20, padding: '18px 18px', width: '100%', maxWidth: 360, maxHeight: '75vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ ...textGreen, fontSize: 15, fontWeight: 500 }}>🔔 {t.notifTitle}</div>
              <button onClick={() => setShowNotif(false)} aria-label="close"
                style={{ background: 'none', border: 'none', fontSize: 16, cursor: 'pointer', color: '#8ab88a' }}>✕</button>
            </div>
            {notifications.length === 0 ? (
              <div style={{ ...textMuted, fontSize: 13, textAlign: 'center', padding: '24px 0' }}>{t.notifEmpty}</div>
            ) : (
              notifications.map((h, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: i < notifications.length - 1 ? '0.5px solid #f0f7ec' : 'none' }}>
                  <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#edf7e8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>💚</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ ...textPrimary, fontSize: 13, fontWeight: 500 }}>{h.from_username ? `${h.from_username} ${t.gotArigatou}` : t.gotArigatou}</div>
                    {h.message && <div style={{ ...textGreen, fontSize: 12, marginTop: 2, lineHeight: 1.4 }}>「{h.message}」</div>}
                    <div style={{ ...textMuted, fontSize: 11, marginTop: 1 }}>{timeAgo(h.created_at, lang)}</div>
                  </div>
                  <div style={{ ...textGreen, fontSize: 12, fontFamily: 'monospace', fontWeight: 500 }}>+{h.amount.toFixed(4)}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {showTutorial && (
        <div onClick={closeTutorial}
          style={{ position: 'fixed', inset: 0, background: 'rgba(45,74,45,0.45)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div onClick={e => e.stopPropagation()}
            style={{ ...W, borderRadius: 24, padding: '24px 22px', width: '100%', maxWidth: 360, maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <div style={{ fontSize: 28, fontWeight: 500, letterSpacing: 3, ...textGreen }}>RSEED</div>
              <div style={{ ...textMuted, fontSize: 12, marginTop: 2 }}>{t.guideTitle}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {TUTORIAL_STEPS.map((s, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{ fontSize: 24, flexShrink: 0, width: 38, height: 38, borderRadius: '50%', background: '#edf7e8', border: '0.5px solid #c8e8bc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s.icon}</div>
                  <div>
                    <div style={{ ...textPrimary, fontSize: 14, fontWeight: 500 }}>{s.title[lang]}</div>
                    <div style={{ ...textMuted, fontSize: 12, marginTop: 2, lineHeight: 1.6 }}>{s.body[lang]}</div>
                  </div>
                </div>
              ))}
            </div>
            <a href={NOTE_TUTORIAL_URL} target="_blank" rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%', marginTop: 18, padding: '12px 0', borderRadius: 30, background: '#edf7e8', ...textGreen, fontSize: 13, border: '0.5px solid #b8dda8', textDecoration: 'none', boxSizing: 'border-box' }}>
              {t.readNote}
            </a>
            <button onClick={closeTutorial}
              style={{ width: '100%', marginTop: 10, padding: '13px 0', borderRadius: 30, background: '#3a7d44', color: '#fff', fontWeight: 500, fontSize: 14, border: 'none', cursor: 'pointer' }}>
              {t.start}
            </button>
          </div>
        </div>
      )}

      {selectedNft && (() => {
        const unlocked = isNftUnlocked(selectedNft, userTitle)
        return (
          <div onClick={() => setSelectedNft(null)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(45,74,45,0.55)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
            <div onClick={e => e.stopPropagation()}
              style={{ ...W, borderRadius: 24, width: '100%', maxWidth: 360, maxHeight: '88vh', overflowY: 'auto', overflowX: 'hidden' }}>
              <div style={{ position: 'relative' }}>
                <img src={selectedNft.image} alt={selectedNft.name} style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block', filter: unlocked ? 'none' : 'grayscale(0.7) blur(3px)' }} />
                <button onClick={() => setSelectedNft(null)} aria-label="close"
                  style={{ position: 'absolute', top: 10, right: 10, width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,0.85)', border: 'none', fontSize: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                {!unlocked && (
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44 }}>🔒</div>
                )}
              </div>
              <div style={{ padding: '18px 20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 22 }}>{selectedNft.icon}</span>
                  <span style={{ ...textPrimary, fontSize: 18, fontWeight: 500 }}>{selectedNft.name}</span>
                </div>
                <div style={{ ...textMuted, fontSize: 13, marginTop: 4 }}>{selectedNft.sub[lang]}</div>
                <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
                  <span style={{ ...pill, fontSize: 11 }}>{selectedNft.tag[lang]}</span>
                  <span style={{ ...pill, fontSize: 11 }}>{t.requires}{selectedNft.requiredTitle}</span>
                  <span style={{ ...pill, fontSize: 11, background: unlocked ? '#edf7e8' : '#fff0f0', color: unlocked ? '#3a7d44' : '#c47', border: unlocked ? '0.5px solid #c8e8bc' : '0.5px solid #f0c8c8' }}>
                    {unlocked ? t.unlocked : t.locked}
                  </span>
                </div>
                <div style={{ marginTop: 14, padding: '12px 14px', background: '#f7fbf4', borderRadius: 12, border: '0.5px solid #e0f0d8' }}>
                  <div style={{ ...textGreen, fontSize: 11, fontWeight: 500, marginBottom: 4 }}>RSEED Collection</div>
                  <div style={{ ...textMuted, fontSize: 12, lineHeight: 1.7 }}>
                    {unlocked ? t.nftUnlockedDesc(selectedNft.name) : t.nftLockedDesc(selectedNft.requiredTitle)}
                  </div>
                </div>
                <button onClick={() => handleShareNft(selectedNft)}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%', marginTop: 12, padding: '12px 0', borderRadius: 30, background: '#edf7e8', ...textGreen, fontWeight: 500, fontSize: 14, border: '0.5px solid #b8dda8', cursor: 'pointer' }}>
                  {t.share}
                </button>
                {!unlocked && (
                  <button onClick={() => { setSelectedNft(null); setTab('arigatou') }}
                    style={{ width: '100%', marginTop: 10, padding: '13px 0', borderRadius: 30, background: '#3a7d44', color: '#fff', fontWeight: 500, fontSize: 14, border: 'none', cursor: 'pointer' }}>
                    {t.sendToUnlock}
                  </button>
                )}
              </div>
            </div>
          </div>
        )
      })()}

      {toast && (
        <div style={{ position: 'fixed', bottom: 88, left: '50%', transform: 'translateX(-50%)', background: '#3a7d44', color: '#fff', fontSize: 13, padding: '8px 20px', borderRadius: 20, zIndex: 100, whiteSpace: 'nowrap', pointerEvents: 'none' }}>
          {toast}
        </div>
      )}

      <div style={{ ...W, padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '0.5px solid #e0f0d8' }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 500, letterSpacing: 4, ...textGreen }}>RSEED</div>
          <div style={{ fontSize: 10, ...textMuted, letterSpacing: 1 }}>RITATASEED</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button onClick={toggleLang} aria-label="language"
            style={{ background: '#edf7e8', border: '0.5px solid #c8e8bc', borderRadius: 16, height: 32, padding: '0 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, ...textGreen, cursor: 'pointer' }}>
            {lang === 'ja' ? 'EN' : 'JA'}
          </button>
          <button onClick={() => setShowTutorial(true)} aria-label="help"
            style={{ background: '#edf7e8', border: '0.5px solid #c8e8bc', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, cursor: 'pointer' }}>❓</button>
          <button onClick={openNotif} aria-label="notifications"
            style={{ position: 'relative', background: '#edf7e8', border: '0.5px solid #c8e8bc', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, cursor: 'pointer' }}>
            🔔
            {unreadCount > 0 && (
              <span style={{ position: 'absolute', top: -4, right: -4, background: '#e24b4a', color: '#fff', fontSize: 9, fontWeight: 600, minWidth: 16, height: 16, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px' }}>{unreadCount}</span>
            )}
          </button>
        </div>
      </div>

      {tab === 'home' && (
        <>
          {buffMultiplier(miningBuffUntil) > 1 && (
            <div style={{ margin: '12px 16px 0', padding: '12px 16px', borderRadius: 14, background: '#fdf6e0', border: '1px solid #f0c040', color: '#b8860b', fontSize: 12, fontWeight: 500, textAlign: 'center' }}>
              {t.buffActive(Math.max(Math.ceil((new Date(miningBuffUntil!).getTime() - Date.now()) / 3600000), 1))}
            </div>
          )}
          {!username && (
            <div onClick={() => setTab('profile')}
              style={{ margin: '12px 16px 0', padding: '14px 16px', borderRadius: 14, background: '#fff7e8', border: '0.5px solid #f0d8a8', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <div>
                <div style={{ color: '#a06a10', fontSize: 13, fontWeight: 500 }}>👋 {t.setNameFirst}</div>
                <div style={{ color: '#c0954a', fontSize: 11, marginTop: 2 }}>{t.setNameDesc}</div>
              </div>
              <span style={{ flexShrink: 0, background: '#f0a830', color: '#fff', fontSize: 12, fontWeight: 500, padding: '8px 14px', borderRadius: 20, whiteSpace: 'nowrap' }}>{t.goSetName}</span>
            </div>
          )}
          <div style={{ ...W, padding: '24px 20px 18px', textAlign: 'center', borderBottom: '0.5px solid #e0f0d8', position: 'relative', overflow: 'hidden' }}>
            <Tree style={{ position: 'absolute', left: -8, bottom: 0 }} />
            <Tree style={{ position: 'absolute', right: -8, bottom: 0 }} />
            <div style={{ ...pill, marginBottom: 12, position: 'relative', zIndex: 1, fontSize: 11, padding: '3px 14px' }}>{userTitle} ✦</div>
            <div onClick={() => setTab('wallet')} style={{ fontSize: 42, fontWeight: 500, color: '#2d6636', letterSpacing: 1, position: 'relative', zIndex: 1, cursor: 'pointer' }}>{rseed.toFixed(4)}</div>
            <div style={{ fontSize: 12, ...textMuted, marginTop: 2, position: 'relative', zIndex: 1 }}>RSEED 👛</div>
            <div style={{ background: '#f0f9ea', border: '0.5px solid #c8e8bc', borderRadius: 14, padding: '12px 16px', marginTop: 14, position: 'relative', zIndex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ ...textMuted, fontSize: 11 }}>{t.accumulated}</div>
                  <div style={{ color: '#2d6636', fontSize: 22, fontWeight: 500, marginTop: 2 }}>+{accumulatedRseed.toFixed(3)}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ ...textMuted, fontSize: 11 }}>{accumulatedFrac >= 1 ? t.full : t.elapsed}</div>
                  <div style={{ ...textGreen, fontSize: 22, fontWeight: 500, marginTop: 2 }}>{accumulatedHours}h / 24h</div>
                </div>
              </div>
              <div style={{ background: '#d4eacc', borderRadius: 4, height: 5, overflow: 'hidden', marginTop: 10 }}>
                <div style={{ background: accumulatedFrac >= 1 ? '#f0a830' : '#3a7d44', height: '100%', width: `${Math.min(accumulatedFrac * 100, 100)}%`, borderRadius: 4, transition: 'width 1s linear' }} />
              </div>
              <div style={{ ...textMuted, fontSize: 10, marginTop: 6, textAlign: 'center' }}>
                {accumulatedFrac >= 1 ? t.fullClaim : t.mineRate}
              </div>
            </div>
            <button onClick={handleMine} disabled={mining || accumulatedRseed <= 0}
              style={{ display: 'block', width: '100%', marginTop: 10, padding: '14px 0', borderRadius: 30, background: accumulatedRseed > 0 ? '#3a7d44' : '#c8e8bc', color: '#fff', fontWeight: 500, fontSize: 14, border: 'none', cursor: accumulatedRseed > 0 ? 'pointer' : 'default', position: 'relative', zIndex: 1 }}>
              {mining ? t.receiving : accumulatedRseed > 0 ? t.claim(accumulatedRseed.toFixed(3)) : t.waiting}
            </button>
            <button onClick={() => setTab('arigatou')}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%', marginTop: 10, padding: '10px 0', borderRadius: 30, background: '#edf7e8', ...textGreen, fontSize: 13, border: '0.5px solid #b8dda8', cursor: 'pointer', position: 'relative', zIndex: 1 }}>
              {t.sendArigatou}
            </button>
          </div>
          <div style={{ padding: '12px 16px', ...G, borderBottom: '0.5px solid #e8f4e0' }}>
            <div style={{ ...W, border: borderGreen, borderRadius: 14, padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <div>
                <div style={{ ...textGreen, fontSize: 13, fontWeight: 500 }}>{t.dailyBonus}</div>
                <div style={{ ...textMuted, fontSize: 11, marginTop: 1 }}>{t.dailyDesc}</div>
              </div>
              <button onClick={handleClaimDaily} disabled={!canClaimDaily || claimingDaily}
                style={{ flexShrink: 0, padding: '9px 18px', borderRadius: 20, background: canClaimDaily ? '#f0a830' : '#edf7e8', color: canClaimDaily ? '#fff' : '#a0c4a0', fontWeight: 500, fontSize: 13, border: canClaimDaily ? 'none' : '0.5px solid #d4eacc', cursor: canClaimDaily ? 'pointer' : 'default', whiteSpace: 'nowrap' }}>
                {canClaimDaily ? `🎁 ${t.dailyClaim}` : t.dailyDone}
              </button>
            </div>
            <div style={{ ...W, border: borderGreen, borderRadius: 14, padding: '14px', marginTop: 10 }}>
              <div style={{ ...textGreen, fontSize: 12, fontWeight: 500, marginBottom: 8 }}>{t.totalSupply}</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span style={{ color: '#2d6636', fontSize: 26, fontWeight: 500, fontFamily: 'monospace' }}>{totalSupply.toFixed(3)}</span>
                <span style={{ ...textMuted, fontSize: 12 }}>/ {MAX_SUPPLY.toLocaleString()}</span>
              </div>
              <div style={{ background: '#e8f4e0', borderRadius: 4, height: 6, overflow: 'hidden', marginTop: 8 }}>
                <div style={{ background: '#3a7d44', height: '100%', width: `${Math.max(Math.min((totalSupply / MAX_SUPPLY) * 100, 100), 0.4)}%`, borderRadius: 4 }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                <span style={{ ...textMuted, fontSize: 10 }}>{((totalSupply / MAX_SUPPLY) * 100).toFixed(6)}%</span>
                <span style={{ ...textMuted, fontSize: 10 }}>🌱 → 🌳</span>
              </div>
              <div style={{ ...textMuted, fontSize: 10, marginTop: 8, lineHeight: 1.5 }}>{t.supplyNote}</div>
            </div>
            <div style={{ ...W, border: borderGreen, borderRadius: 14, padding: '14px', marginTop: 10 }}>
              <div style={{ ...textGreen, fontSize: 12, fontWeight: 500, marginBottom: 8 }}>{t.poolTitle}</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span style={{ color: '#2d6636', fontSize: 26, fontWeight: 500, fontFamily: 'monospace' }}>{poolAmount.toFixed(4)}</span>
                <span style={{ ...textMuted, fontSize: 12 }}>/ {DISTRIBUTE_THRESHOLD}</span>
              </div>
              <div style={{ background: '#e8f4e0', borderRadius: 4, height: 6, overflow: 'hidden', marginTop: 8 }}>
                <div style={{ background: '#f0a830', height: '100%', width: `${Math.min((poolAmount / DISTRIBUTE_THRESHOLD) * 100, 100)}%`, borderRadius: 4, transition: 'width 0.6s ease' }} />
              </div>
              <div style={{ ...textMuted, fontSize: 10, marginTop: 8, lineHeight: 1.5 }}>{t.poolNote(String(DISTRIBUTE_THRESHOLD))}</div>
            </div>
          </div>
          <div style={{ padding: '14px 16px', ...G, borderBottom: '0.5px solid #e8f4e0' }}>
            <div style={{ ...textMuted, fontSize: 10, letterSpacing: 1.5, marginBottom: 10, fontWeight: 500 }}>{t.recentHistory}</div>
            {history.length === 0 && <div style={{ color: '#b8dda8', fontSize: 13 }}>{t.noHistory}</div>}
            {history.map((h, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: i < history.length - 1 ? '0.5px solid #e8f4e0' : 'none' }}>
                <div>
                  <div style={{ ...textPrimary, fontSize: 13 }}>
                    {h.type === 'mine' ? `⛏️ ${t.mining}` : h.type === 'daily' ? `🎁 ${t.daily}` : h.type === 'redeem' ? `🎁 ${t.redeem}` : h.type === 'kuji' ? `🎋 ${t.kujiHistory}` : h.type === 'arigatou_bonus' ? `💫 ${t.arigatouBonus}` : h.type === 'pool_share' ? `🤝 ${t.poolShare}` : h.type === 'arigatou_sent' ? `💚 ${t.arigatouSent}` : `🌱 ${t.arigatouReceived}`}
                  </div>
                  {h.message && <div style={{ ...textGreen, fontSize: 11, marginTop: 1 }}>「{h.message}」</div>}
                  <div style={{ ...textMuted, fontSize: 11 }}>{timeAgo(h.created_at, lang)}</div>
                </div>
                <div style={{ ...textGreen, fontSize: 12, fontFamily: 'monospace' }}>
                  {h.type === 'arigatou_sent' || h.type === 'kuji' ? '-' : '+'}{h.amount.toFixed(4)} RSEED
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'ranking' && (
        <div style={{ padding: '14px 16px', position: 'relative', overflow: 'hidden' }}>
          <Tree style={{ position: 'absolute', right: -8, top: 10 }} />
          <div style={{ ...textMuted, fontSize: 10, letterSpacing: 1.5, marginBottom: 10, fontWeight: 500 }}>RANKING</div>
          <div style={{ display: 'flex', gap: 6, marginBottom: 12, background: '#f7fbf4', borderRadius: 12, padding: 4 }}>
            {([['rseed', t.rankByRseed], ['arigatou', t.rankByArigatou], ['weekly', t.rankByWeekly]] as const).map(([val, label]) => (
              <button key={val} onClick={() => { setRankBy(val); if (val === 'weekly') loadWeekly() }}
                style={{ flex: 1, padding: '8px 0', borderRadius: 9, fontSize: 12, cursor: 'pointer', border: rankBy === val ? '0.5px solid #c8e8bc' : 'none', background: rankBy === val ? '#fff' : 'transparent', color: rankBy === val ? '#3a7d44' : '#8ab88a', fontWeight: rankBy === val ? 500 : 400 }}>
                {label}
              </button>
            ))}
          </div>
          {rankBy === 'weekly' && weeklyRanking.length === 0 && (
            <div style={{ ...textMuted, fontSize: 12, textAlign: 'center', padding: '24px 0' }}>{t.weeklyEmpty}</div>
          )}
          {(rankBy === 'weekly'
            ? weeklyRanking
            : [...ranking].sort((a, b) => rankBy === 'rseed' ? b.rseed - a.rseed : (b.arigatou_count ?? 0) - (a.arigatou_count ?? 0))
          ).slice(0, 10).map((u, i) => {
            const isMe = u.id === user.id
            return (
            <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', margin: isMe ? '2px -10px' : '2px 0', borderRadius: isMe ? 12 : 0, background: isMe ? '#edf7e8' : 'transparent', border: isMe ? '0.5px solid #b8dda8' : 'none', borderBottom: isMe ? '0.5px solid #b8dda8' : '0.5px solid #e8f4e0' }}>
              <div style={{ color: i < 3 ? '#f0a830' : isMe ? '#3a7d44' : '#b8dda8', fontSize: i < 3 ? 16 : 13, width: 20, textAlign: 'center', fontWeight: isMe || i < 3 ? 600 : 400 }}>{i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</div>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#edf7e8', border: '0.5px solid #c8e8bc', display: 'flex', alignItems: 'center', justifyContent: 'center', ...textGreen, fontSize: u.avatar ? 18 : 12, fontWeight: 500 }}>
                {u.avatar || (u.username ?? 'U').slice(0, 2).toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ ...textPrimary, fontSize: 13 }}>{u.username ?? t.anon}</div>
                <div style={pill}>{getTitle(u.arigatou_count ?? 0)}</div>
              </div>
              <div style={{ ...textGreen, fontSize: 13, fontFamily: 'monospace', fontWeight: 500, minWidth: 48, textAlign: 'right' }}>
                {rankBy === 'rseed' ? u.rseed.toFixed(3) : rankBy === 'weekly' ? `🔥 ${u.weekly ?? 0}` : `💚 ${u.arigatou_count ?? 0}`}
              </div>
              {!isMe && u.username && (
                <button onClick={() => { setArigatouTarget(u.username); setTab('arigatou') }} aria-label="thank"
                  style={{ flexShrink: 0, background: '#edf7e8', border: '0.5px solid #b8dda8', borderRadius: 16, padding: '5px 10px', fontSize: 12, cursor: 'pointer' }}>💚</button>
              )}
            </div>
            )
          })}
        </div>
      )}

      {tab === 'arigatou' && (
        <div style={{ padding: '20px 16px' }}>
          <div style={{ ...textMuted, fontSize: 10, letterSpacing: 1.5, marginBottom: 16, fontWeight: 500 }}>{t.sendArigatouTitle}</div>
          <div style={{ ...W, border: borderGreen, borderRadius: 16, padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div style={{ ...textMuted, fontSize: 11, marginBottom: 6 }}>{t.recipient}</div>
              <input type="text" placeholder="username" value={arigatouTarget} onChange={e => setArigatouTarget(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '0.5px solid #c8e8bc', ...G, ...textPrimary, fontSize: 14, outline: 'none' }} />
            </div>
            <div>
              <div style={{ ...textMuted, fontSize: 11, marginBottom: 6 }}>{t.amountLabel}</div>
              <div style={{ display: 'flex', gap: 8 }}>
                {[1, 3, 5, 10].map(n => (
                  <button key={n} onClick={() => setArigatouAmount(n)}
                    style={{ flex: 1, padding: '8px 0', borderRadius: 20, background: arigatouAmount === n ? '#3a7d44' : '#edf7e8', color: arigatouAmount === n ? '#fff' : '#3a7d44', border: '0.5px solid #b8dda8', fontSize: 13, cursor: 'pointer' }}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div style={{ ...textMuted, fontSize: 11, marginBottom: 6 }}>{t.msgLabel}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {[...ARIGATOU_STAMPS, ...unlockedStamps].map(s => (
                  <button key={s} type="button" onClick={() => setArigatouMessage(m => (m + s).slice(0, 50))}
                    style={{ width: 34, height: 34, borderRadius: '50%', cursor: 'pointer', background: unlockedStamps.includes(s) ? '#fdf6e0' : '#f7fbf4', border: unlockedStamps.includes(s) ? '1px solid #f0c040' : '0.5px solid #c8e8bc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                    <Art k={s} size={19} />
                  </button>
                ))}
              </div>
              <input type="text" maxLength={50} placeholder={t.msgPh} value={arigatouMessage} onChange={e => setArigatouMessage(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '0.5px solid #c8e8bc', ...G, ...textPrimary, fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
            </div>
            <div>
              <div style={{ ...textGreen, fontSize: 11, fontWeight: 500, marginBottom: 4 }}>{t.staminaLabel(stamina, STAMINA_MAX)}</div>
              <div style={{ background: '#edf7e8', borderRadius: 6, height: 8, overflow: 'hidden' }}>
                <div style={{ background: stamina >= arigatouAmount ? '#3a7d44' : '#e2a33a', height: '100%', width: `${(stamina / STAMINA_MAX) * 100}%`, borderRadius: 6, transition: 'width 0.3s' }} />
              </div>
              <div style={{ color: '#a0c4a0', fontSize: 11, textAlign: 'center', marginTop: 6 }}>
                {t.costBalance(String(arigatouAmount), String(stamina))}
              </div>
            </div>
            <button onClick={handleSendArigatou} disabled={sendingArigatou || !arigatouTarget.trim()}
              style={{ padding: '13px 0', borderRadius: 30, background: '#3a7d44', color: '#fff', fontWeight: 500, fontSize: 14, border: 'none', cursor: 'pointer', opacity: sendingArigatou || !arigatouTarget.trim() ? 0.5 : 1 }}>
              {t.sendArigatou}
            </button>
          </div>
        </div>
      )}

      {tab === 'nft' && (
        <div style={{ padding: '14px 16px' }}>
          <div style={{ ...textMuted, fontSize: 10, letterSpacing: 1.5, marginBottom: 12, fontWeight: 500 }}>{t.nftGallery}</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {NFT_LIST.map(nft => {
              const unlocked = isNftUnlocked(nft, userTitle)
              return (
                <div key={nft.id} onClick={() => setSelectedNft(nft)} style={{ ...W, border: unlocked ? borderGreen : '0.5px dashed #c8e8bc', borderRadius: 14, overflow: 'hidden', opacity: unlocked ? 1 : 0.85, cursor: 'pointer' }}>
                  <div style={{ height: 120, background: nft.color, position: 'relative' }}>
                    <img src={nft.image} alt={nft.name} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: unlocked ? 'none' : 'grayscale(0.7) blur(2px)' }} />
                    <div style={{ position: 'absolute', top: 6, left: 6, fontSize: 18, filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))' }}>{nft.icon}</div>
                    {!unlocked && (
                      <div style={{ position: 'absolute', inset: 0, background: 'rgba(247,251,244,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>🔒</div>
                    )}
                  </div>
                  <div style={{ padding: '8px 10px' }}>
                    <div style={{ ...textPrimary, fontSize: 12, fontWeight: 500 }}>{nft.name}</div>
                    <div style={{ ...textMuted, fontSize: 10, marginTop: 1 }}>{nft.sub[lang]}</div>
                    <div style={{ ...pill, marginTop: 5 }}>{nft.tag[lang]}</div>
                    {!unlocked && <div style={{ color: '#b8dda8', fontSize: 10, marginTop: 4 }}>{t.unlockAt(nft.requiredTitle)}</div>}
                  </div>
                </div>
              )
            })}
          </div>
          <div style={{ marginTop: 14, padding: '12px 14px', background: '#edf7e8', borderRadius: 12, border: '0.5px solid #c8e8bc' }}>
            <div style={{ ...textGreen, fontSize: 12, fontWeight: 500 }}>{t.rankUpUnlock}</div>
            <div style={{ ...textMuted, fontSize: 11, marginTop: 4, lineHeight: 1.6 }}>{t.nftGalleryDesc}</div>
          </div>
        </div>
      )}

      {tab === 'wallet' && (
        <div>
          <div style={{ ...W, padding: '20px 20px 16px', borderBottom: '0.5px solid #e0f0d8', textAlign: 'center' }}>
            <div style={{ ...textMuted, fontSize: 10, letterSpacing: 1.5, marginBottom: 6 }}>{t.walletBalance}</div>
            <div style={{ fontSize: 44, fontWeight: 500, color: '#2d6636' }}>{rseed.toFixed(4)}</div>
            <div style={{ ...textMuted, fontSize: 12, marginTop: 2 }}>RSEED</div>
            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <div style={{ flex: 1, background: '#f0f9ea', border: '0.5px solid #d4eacc', borderRadius: 12, padding: '10px 12px' }}>
                <div style={{ ...textMuted, fontSize: 10, marginBottom: 3 }}>{t.totalReceived}</div>
                <div style={{ color: '#2d6636', fontSize: 16, fontWeight: 500 }}>+{history.filter(h => h.type !== 'arigatou_sent').reduce((s, h) => s + h.amount, 0).toFixed(3)}</div>
                <div style={{ color: '#a0c4a0', fontSize: 10 }}>RSEED</div>
              </div>
              <div style={{ flex: 1, background: '#f0f9ea', border: '0.5px solid #d4eacc', borderRadius: 12, padding: '10px 12px' }}>
                <div style={{ ...textMuted, fontSize: 10, marginBottom: 3 }}>{t.totalSent}</div>
                <div style={{ color: '#e24b4a', fontSize: 16, fontWeight: 500 }}>-{history.filter(h => h.type === 'arigatou_sent').reduce((s, h) => s + h.amount, 0).toFixed(3)}</div>
                <div style={{ color: '#a0c4a0', fontSize: 10 }}>RSEED</div>
              </div>
            </div>
            <button onClick={() => setTab('arigatou')}
              style={{ display: 'block', width: '100%', marginTop: 12, padding: '13px 0', borderRadius: 30, background: '#3a7d44', color: '#fff', fontWeight: 500, fontSize: 14, border: 'none', cursor: 'pointer' }}>
              {t.sendArigatou}
            </button>
          </div>
          <div style={{ display: 'flex', gap: 6, padding: '10px 14px', background: '#f7fbf4', borderBottom: '0.5px solid #e8f4e0' }}>
            {([['all', t.fAll], ['received', t.fReceived], ['sent', t.fSent], ['mine', t.fMine]] as const).map(([val, label]) => (
              <button key={val} onClick={() => setWalletFilter(val)}
                style={{ flex: 1, padding: '6px 0', borderRadius: 20, fontSize: 10, border: '0.5px solid #c8e8bc', cursor: 'pointer', background: walletFilter === val ? '#3a7d44' : '#fff', color: walletFilter === val ? '#fff' : '#8ab88a' }}>
                {label}
              </button>
            ))}
          </div>
          <div style={{ ...W }}>
            {history.filter(h => {
              if (walletFilter === 'all') return true
              if (walletFilter === 'mine') return h.type === 'mine'
              if (walletFilter === 'sent') return h.type === 'arigatou_sent'
              return h.type === 'arigatou_received'
            }).map((h, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 16px', borderBottom: '0.5px solid #f0f7ec' }}>
                <div style={{ width: 34, height: 34, borderRadius: '50%', background: h.type === 'arigatou_sent' ? '#fff0f0' : '#edf7e8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
                  {h.type === 'mine' ? '⛏️' : h.type === 'daily' ? '🎁' : h.type === 'redeem' ? '🎁' : h.type === 'kuji' ? '🎋' : h.type === 'arigatou_bonus' ? '💫' : h.type === 'pool_share' ? '🤝' : h.type === 'arigatou_sent' ? '💸' : '💚'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ ...textPrimary, fontSize: 13, fontWeight: 500 }}>
                    {h.type === 'mine' ? t.mining : h.type === 'daily' ? t.daily : h.type === 'redeem' ? t.redeem : h.type === 'kuji' ? t.kujiHistory : h.type === 'arigatou_bonus' ? t.arigatouBonus : h.type === 'pool_share' ? t.poolShare : h.type === 'arigatou_sent' ? t.arigatouSent : t.arigatouReceived}
                  </div>
                  {h.message && <div style={{ ...textGreen, fontSize: 11 }}>「{h.message}」</div>}
                  <div style={{ color: '#a0c4a0', fontSize: 10, marginTop: 1 }}>{timeAgo(h.created_at, lang)}</div>
                </div>
                <div style={{ fontSize: 13, fontFamily: 'monospace', fontWeight: 500, color: h.type === 'arigatou_sent' ? '#e24b4a' : '#3a7d44' }}>
                  {h.type === 'arigatou_sent' || h.type === 'kuji' ? '-' : '+'}{h.amount.toFixed(3)}
                </div>
              </div>
            ))}
            {history.filter(h => walletFilter === 'all' || (walletFilter === 'mine' && h.type === 'mine') || (walletFilter === 'sent' && h.type === 'arigatou_sent') || (walletFilter === 'received' && h.type === 'arigatou_received')).length === 0 && (
              <div style={{ padding: '20px 16px', ...textMuted, fontSize: 13 }}>{t.noHistory2}</div>
            )}
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <div style={{ padding: '14px 16px' }}>
          <div style={{ ...textMuted, fontSize: 10, letterSpacing: 1.5, marginBottom: 12, fontWeight: 500 }}>{t.profile}</div>
          <div style={{ ...W, border: borderGreen, borderRadius: 16, padding: '18px 16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#edf7e8', border: '0.5px solid #b8dda8', display: 'flex', alignItems: 'center', justifyContent: 'center', ...textGreen, fontSize: avatar ? 24 : 14, fontWeight: 500 }}>
                {avatar || (username || user.email || 'U').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div style={{ ...textPrimary, fontSize: 14, fontWeight: 500 }}>{username || t.noName}</div>
                <div style={{ ...textGreen, fontSize: 11, marginTop: 2 }}>{userTitle} ✦ {t.arigatouTotal(arigatouCount)}</div>
              </div>
            </div>
            <div style={{ borderTop: '0.5px solid #e8f4e0', paddingTop: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: 16 }}>
                {[
                  { label: t.statBalance, value: rseed.toFixed(3) },
                  { label: t.statArigatou, value: arigatouCount },
                  { label: t.statNft, value: NFT_LIST.filter(n => isNftUnlocked(n, userTitle)).length },
                ].map(s => (
                  <div key={s.label} style={{ textAlign: 'center' }}>
                    <div style={{ color: '#2d6636', fontSize: 22, fontWeight: 500 }}>{s.value}</div>
                    <div style={{ ...textMuted, fontSize: 10 }}>{s.label}</div>
                  </div>
                ))}
              </div>
              {nextTitle && (
                <>
                  <div style={{ color: '#a0c4a0', fontSize: 11, marginBottom: 5 }}>{t.nextRank(nextTitle)}</div>
                  <div style={{ background: '#e8f4e0', borderRadius: 4, height: 6, overflow: 'hidden' }}>
                    <div style={{ background: '#3a7d44', height: '100%', width: `${progress}%`, borderRadius: 4 }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 3 }}>
                    <span style={{ color: '#a0c4a0', fontSize: 10 }}>{arigatouCount} / {nextThreshold} {t.arigatouUnit}</span>
                    <span style={{ color: '#a0c4a0', fontSize: 10 }}>{Math.round(progress)}%</span>
                  </div>
                </>
              )}
            </div>
          </div>
          <div style={{ ...W, border: borderGreen, borderRadius: 16, padding: '16px', marginTop: 14 }}>
            <div style={{ ...textGreen, fontSize: 12, fontWeight: 500, marginBottom: 4 }}>{t.usernameCard}</div>
            <div style={{ ...textMuted, fontSize: 10, marginBottom: 10 }}>{t.usernameDesc}</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="text" placeholder={t.namePh} value={usernameInput} onChange={e => setUsernameInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSaveUsername()}
                style={{ flex: 1, padding: '11px 14px', borderRadius: 12, border: '0.5px solid #c8e8bc', background: '#f7fbf4', color: '#2d4a2d', fontSize: 14, outline: 'none', minWidth: 0 }} />
              <button onClick={handleSaveUsername} disabled={savingName || usernameInput.trim() === username}
                style={{ padding: '0 18px', borderRadius: 12, background: (savingName || usernameInput.trim() === username) ? '#c8e8bc' : '#3a7d44', color: '#fff', fontWeight: 500, fontSize: 13, border: 'none', cursor: (savingName || usernameInput.trim() === username) ? 'default' : 'pointer', whiteSpace: 'nowrap' }}>
                {savingName ? '...' : t.save}
              </button>
            </div>
            {nameError && <p style={{ color: '#e24b4a', fontSize: 11, marginTop: 8 }}>{nameError}</p>}
          </div>
          <div style={{ ...W, border: borderGreen, borderRadius: 16, padding: '16px', marginTop: 14 }}>
            <div style={{ ...textGreen, fontSize: 12, fontWeight: 500, marginBottom: 4 }}>{t.redeemCard}</div>
            <div style={{ ...textMuted, fontSize: 10, marginBottom: 10 }}>{t.redeemDesc}</div>
            {Object.keys(REDEEM_LIMITS).map(code => {
              const left = limitRemaining[code] ?? REDEEM_LIMITS[code]
              return (
                <div key={code} style={{ fontSize: 11, marginBottom: 8, color: left > 0 ? '#3a7d44' : '#a0c4a0', fontWeight: 500 }}>
                  🔥 {code.toLowerCase()}　{left > 0 ? t.redeemRemaining(left) : t.redeemClosed}
                </div>
              )
            })}
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="text" placeholder={t.redeemPh} value={redeemInput} onChange={e => setRedeemInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleRedeem()}
                style={{ flex: 1, padding: '11px 14px', borderRadius: 12, border: '0.5px solid #c8e8bc', background: '#f7fbf4', color: '#2d4a2d', fontSize: 14, outline: 'none', minWidth: 0 }} />
              <button onClick={handleRedeem} disabled={redeeming || redeemInput.trim() === ''}
                style={{ padding: '0 18px', borderRadius: 12, background: (redeeming || redeemInput.trim() === '') ? '#c8e8bc' : '#3a7d44', color: '#fff', fontWeight: 500, fontSize: 13, border: 'none', cursor: (redeeming || redeemInput.trim() === '') ? 'default' : 'pointer', whiteSpace: 'nowrap' }}>
                {redeeming ? '...' : t.redeemBtn}
              </button>
            </div>
          </div>
          <div style={{ ...W, border: borderGreen, borderRadius: 16, padding: '16px', marginTop: 14 }}>
            <div style={{ ...textGreen, fontSize: 12, fontWeight: 500, marginBottom: 4 }}>{t.shareProfileCard}</div>
            <div style={{ ...textMuted, fontSize: 10, marginBottom: 10 }}>{t.shareProfileDesc}</div>
            <button onClick={handleShareProfile} disabled={!username}
              style={{ width: '100%', padding: '11px 0', borderRadius: 12, background: username ? '#3a7d44' : '#c8e8bc', color: '#fff', fontWeight: 500, fontSize: 13, border: 'none', cursor: username ? 'pointer' : 'default' }}>
              {username ? t.shareProfileBtn : t.setNameFirst}
            </button>
          </div>
          {SUPPORT_URL && (
            <div style={{ ...W, border: borderGreen, borderRadius: 16, padding: '16px', marginTop: 14 }}>
              <div style={{ ...textGreen, fontSize: 12, fontWeight: 500, marginBottom: 4 }}>{t.supportCard}</div>
              <div style={{ ...textMuted, fontSize: 10, marginBottom: 10 }}>{t.supportDesc}</div>
              <a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer"
                style={{ display: 'block', textAlign: 'center', textDecoration: 'none', padding: '11px 0', borderRadius: 12, background: '#3a7d44', color: '#fff', fontWeight: 500, fontSize: 13 }}>
                {t.supportBtn}
              </a>
            </div>
          )}
          {SUPPORT_CRYPTO.length > 0 && (
            <div style={{ ...W, border: borderGreen, borderRadius: 16, padding: '16px', marginTop: 14 }}>
              <div style={{ ...textGreen, fontSize: 12, fontWeight: 500, marginBottom: 4 }}>{t.supportCryptoCard}</div>
              <div style={{ ...textMuted, fontSize: 10, marginBottom: 10 }}>{t.supportCryptoDesc}</div>
              {SUPPORT_CRYPTO.map((c, i) => (
                <div key={i} style={{ marginBottom: i < SUPPORT_CRYPTO.length - 1 ? 12 : 0 }}>
                  <div style={{ ...textGreen, fontSize: 11, fontWeight: 500, marginBottom: 4 }}>{c.network}</div>
                  <div style={{ fontFamily: 'monospace', fontSize: 11, color: '#2d4a2d', background: '#f7fbf4', border: '0.5px solid #c8e8bc', borderRadius: 10, padding: '10px 12px', wordBreak: 'break-all', marginBottom: 6 }}>{c.address}</div>
                  <button onClick={() => { navigator.clipboard.writeText(c.address); showToast(t.addrCopied) }}
                    style={{ width: '100%', padding: '9px 0', borderRadius: 10, background: '#3a7d44', color: '#fff', fontWeight: 500, fontSize: 12, border: 'none', cursor: 'pointer' }}>
                    {t.supportCopyAddr}
                  </button>
                </div>
              ))}
            </div>
          )}
          <div style={{ ...W, border: borderGreen, borderRadius: 16, padding: '16px', marginTop: 14 }}>
            <div style={{ ...textGreen, fontSize: 12, fontWeight: 500, marginBottom: 4 }}>{t.avatarCard}</div>
            <div style={{ ...textMuted, fontSize: 10, marginBottom: 10 }}>{t.avatarDesc}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {AVATAR_CHOICES.map(emoji => (
                <button key={emoji} onClick={() => handlePickAvatar(emoji)}
                  style={{ width: 42, height: 42, borderRadius: '50%', fontSize: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', background: avatar === emoji ? '#3a7d44' : '#f7fbf4', border: avatar === emoji ? '2px solid #2d6636' : '0.5px solid #c8e8bc' }}>
                  {emoji}
                </button>
              ))}
            </div>
          </div>
          <div style={{ ...W, border: borderGreen, borderRadius: 16, padding: '14px 16px', marginTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ ...textGreen, fontSize: 13, fontWeight: 500 }}>{soundOn ? '🔊' : '🔇'} {lang === 'ja' ? 'サウンド' : 'Sound'}</div>
            <button onClick={() => { const v = !soundOn; setSoundOn(v); localStorage.setItem('rseed_sound', v ? 'on' : 'off'); if (v) playTone([880, 1175]) }}
              style={{ width: 48, height: 28, borderRadius: 14, border: 'none', cursor: 'pointer', background: soundOn ? '#3a7d44' : '#c8e8bc', position: 'relative', transition: 'background 0.2s' }}>
              <span style={{ position: 'absolute', top: 3, left: soundOn ? 23 : 3, width: 22, height: 22, borderRadius: '50%', background: '#fff', transition: 'left 0.2s' }} />
            </button>
          </div>
          <div style={{ ...W, border: borderGreen, borderRadius: 16, padding: '16px', marginTop: 14 }}>
            <div style={{ ...textGreen, fontSize: 12, fontWeight: 500, marginBottom: 10 }}>{t.badgesTitle}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              {BADGES.map(b => {
                const earned = b.earned(badgeStats)
                return (
                  <div key={b.id} style={{ textAlign: 'center', opacity: earned ? 1 : 0.45 }}>
                    <div style={{ width: 46, height: 46, margin: '0 auto', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, background: earned ? '#edf7e8' : '#f1efe8', border: earned ? '0.5px solid #b8dda8' : '0.5px dashed #c8c8c8', filter: earned ? 'none' : 'grayscale(1)' }}>
                      {earned ? b.icon : '🔒'}
                    </div>
                    <div style={{ ...textPrimary, fontSize: 10, fontWeight: 500, marginTop: 4 }}>{b.name[lang]}</div>
                    <div style={{ ...textMuted, fontSize: 9, marginTop: 1, lineHeight: 1.3 }}>{earned ? b.desc[lang] : t.badgeLocked}</div>
                  </div>
                )
              })}
            </div>
          </div>
          <a href={DISCORD_INVITE} target="_blank" rel="noopener noreferrer"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', marginTop: 14, padding: '13px 0', borderRadius: 30, background: '#5865F2', color: '#fff', fontWeight: 500, fontSize: 14, border: 'none', cursor: 'pointer', textDecoration: 'none', boxSizing: 'border-box' }}>
            <span style={{ fontSize: 17 }}>💬</span> {t.joinDiscord}
          </a>
          <button onClick={() => supabase.auth.signOut()}
            style={{ width: '100%', marginTop: 14, padding: '12px 0', borderRadius: 30, ...W, ...textMuted, border: '0.5px solid #c8e8bc', fontSize: 13, cursor: 'pointer' }}>
            {t.logout}
          </button>
        </div>
      )}

      {tab === 'kuji' && (
        <div style={{ padding: '24px 16px' }}>
          <div style={{ ...textMuted, fontSize: 10, letterSpacing: 1.5, marginBottom: 20, fontWeight: 500 }}>{t.kujiHead}</div>
          <div style={{ ...W, border: borderGreen, borderRadius: 20, padding: '24px 20px', textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>🎋</div>
            <div style={{ ...textPrimary, fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{t.kujiTitle}</div>
            <div style={{ ...textMuted, fontSize: 11, marginBottom: 20, lineHeight: 1.6 }}>
              {t.kujiDesc1}<br/>{t.kujiDesc2}
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ ...textGreen, fontSize: 12, fontWeight: 500, marginBottom: 4 }}>{t.betLabel}</div>
              <div style={{ ...textMuted, fontSize: 11, marginTop: 6 }}>{t.balance(rseed.toFixed(4))}</div>
            </div>
            <button onClick={handleKuji} disabled={kujiPlaying}
              style={{ width: '100%', padding: '16px 0', borderRadius: 30, background: kujiPlaying ? '#c8e8bc' : '#3a7d44', color: '#fff', fontWeight: 500, fontSize: 16, border: 'none', cursor: kujiPlaying ? 'default' : 'pointer' }}>
              {kujiPlaying ? t.drawing : t.draw}
            </button>
          </div>

          {kujiResult && (
            <div style={{ marginTop: 16, ...W, border: kujiResult.kind === 'dai' ? '2px solid #f0c040' : kujiResult.kind === 'chu' ? '1px solid #b8dda8' : borderGreen, borderRadius: 20, padding: '24px 20px', textAlign: 'center' }}>
              <div style={{ marginBottom: 8, filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.14))' }}>
                <Art k={kujiResult.kind === 'dai' ? '🌟' : kujiResult.kind === 'chu' ? (kujiResult.stamp ?? '🌱') : '🍵'} size={56} />
              </div>
              <div style={{ fontSize: 18, fontWeight: 500, color: kujiResult.kind === 'dai' ? '#b8860b' : kujiResult.kind === 'chu' ? '#3a7d44' : '#8ab88a', marginBottom: 8 }}>
                {kujiResult.kind === 'dai' ? t.bigWin : kujiResult.kind === 'chu' ? t.midWin : t.miss}
              </div>
              <div style={{ color: '#2d6636', fontSize: 14, lineHeight: 1.8 }}>
                {kujiResult.kind === 'dai' ? t.daiEffect
                  : kujiResult.kind === 'chu' ? (kujiResult.stamp ? t.chuEffect(kujiResult.stamp) : t.chuAll)
                  : kujiResult.oracle}
              </div>
              <button onClick={() => setKujiResult(null)}
                style={{ marginTop: 14, padding: '10px 28px', borderRadius: 30, background: '#edf7e8', color: '#3a7d44', border: '0.5px solid #b8dda8', fontSize: 13, cursor: 'pointer' }}>
                {t.again}
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'tree' && (() => {
        const stageIdx = TREE_STAGES.reduce((acc, s, i) => (treeTotal >= s.min ? i : acc), 0)
        const stage = TREE_STAGES[stageIdx]
        const next = TREE_STAGES[stageIdx + 1]
        const prevMin = stage.min
        const frac = next ? Math.min((treeTotal - prevMin) / (next.min - prevMin), 1) : 1
        return (
          <div style={{ padding: '24px 16px' }}>
            {/* 🌳みんなの木 / 🏡マイガーデン の切替 */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 14, background: '#f7fbf4', borderRadius: 12, padding: 4 }}>
              {([['tree', `🌳 ${t.treeTitle}`], ['garden', t.navGarden]] as const).map(([v, label]) => (
                <button key={v} onClick={() => setTreeView(v)}
                  style={{ flex: 1, padding: '8px 0', borderRadius: 9, fontSize: 12, cursor: 'pointer', border: treeView === v ? '0.5px solid #c8e8bc' : 'none', background: treeView === v ? '#fff' : 'transparent', color: treeView === v ? '#3a7d44' : '#8ab88a', fontWeight: treeView === v ? 500 : 400 }}>
                  {label}
                </button>
              ))}
            </div>
            {treeView === 'tree' && (<>
            <div style={{ ...textMuted, fontSize: 10, letterSpacing: 1.5, marginBottom: 16, fontWeight: 500 }}>{t.treeHead}</div>
            <div style={{ ...W, border: borderGreen, borderRadius: 20, padding: '28px 20px', textAlign: 'center' }}>
              <div style={{ ...textPrimary, fontSize: 15, fontWeight: 500, marginBottom: 4 }}>🌱 {t.treeTitle}</div>
              <div style={{ ...textMuted, fontSize: 11, lineHeight: 1.7, marginBottom: 18 }}>{t.treeDesc}</div>
              {/* 木の本体（疑似3D）：空と丘の上に立ち、根本に影が落ちて風にゆれる */}
              <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', background: 'linear-gradient(180deg, #d5edfa 0%, #ecf8fd 52%, #dff2cd 53%, #b8dda8 100%)', padding: '24px 0 20px', marginBottom: 10 }}>
                <div style={{ position: 'absolute', top: 8, left: -40, fontSize: 20, opacity: 0.8, animation: 'drift 36s linear infinite', pointerEvents: 'none' }}>☁️</div>
                <div style={{ position: 'absolute', top: 24, left: -40, fontSize: 13, opacity: 0.5, animation: 'drift 52s linear infinite', animationDelay: '-25s', pointerEvents: 'none' }}>☁️</div>
                {/* 根本の影 */}
                <div style={{ position: 'absolute', bottom: 14, left: '50%', transform: 'translateX(-50%)', width: '52%', height: 16, background: 'radial-gradient(ellipse at center, rgba(25,55,25,0.28), transparent 68%)', borderRadius: '50%', pointerEvents: 'none' }} />
                <div style={{ position: 'relative', transformOrigin: 'center bottom', animation: 'swayFlat 5s ease-in-out infinite', filter: 'drop-shadow(0 5px 6px rgba(0,0,0,0.16))' }}>
                  <Art k={stage.emoji} size={64 + stageIdx * 15} />
                </div>
              </div>
              <div style={pill}>{lang === 'ja' ? stage.ja : stage.en}</div>
              <div style={{ color: '#2d6636', fontSize: 22, fontWeight: 600, fontFamily: 'monospace', marginTop: 14 }}>💚 {treeTotal}</div>
              <div style={{ ...textMuted, fontSize: 11, marginTop: 2 }}>{t.treeTotal(treeTotal)}</div>
              {/* 次の段階までのゲージ */}
              <div style={{ background: '#edf7e8', borderRadius: 8, height: 12, overflow: 'hidden', marginTop: 16 }}>
                <div style={{ background: '#3a7d44', height: '100%', width: `${Math.max(frac * 100, 3)}%`, borderRadius: 8, transition: 'width 0.5s' }} />
              </div>
              <div style={{ ...textGreen, fontSize: 12, fontWeight: 500, marginTop: 8 }}>
                {next ? t.treeNext(next.min - treeTotal, lang === 'ja' ? next.ja : next.en) : t.treeMax}
              </div>
              {next && <div style={{ marginTop: 4 }}><Art k={next.emoji} size={26} /></div>}
              <div style={{ ...textMuted, fontSize: 11, marginTop: 14 }}>{t.treeYours(arigatouCount)}</div>
              <button onClick={() => setTab('arigatou')}
                style={{ marginTop: 16, padding: '12px 28px', borderRadius: 30, background: '#3a7d44', color: '#fff', fontWeight: 500, fontSize: 13, border: 'none', cursor: 'pointer' }}>
                💚 {t.sendArigatou}
              </button>
            </div>
            {/* 成長の道のり */}
            <div style={{ ...W, border: borderGreen, borderRadius: 16, padding: '14px 16px', marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              {TREE_STAGES.map((s, i) => (
                <div key={i} style={{ textAlign: 'center', opacity: i <= stageIdx ? 1 : 0.3 }}>
                  <div><Art k={s.emoji} size={18 + i * 2} /></div>
                  <div style={{ ...textMuted, fontSize: 8, marginTop: 2 }}>{s.min}</div>
                </div>
              ))}
            </div>
            </>)}

            {treeView === 'garden' && (() => {
              const gsIdx = GARDEN_STAGES.reduce((acc, s, i) => (arigatouCount >= s.min ? i : acc), 0)
              const gs = GARDEN_STAGES[gsIdx]
              const gNext = GARDEN_STAGES[gsIdx + 1]
              const gFrac = gNext ? Math.min((arigatouCount - gs.min) / (gNext.min - gs.min), 1) : 1
              // パレット＝固定カタログ＋釣った魚＋解放スタンプ（重複は除外）
              const seen = new Set<string>()
              const palette: { emoji: string; cond: string; ok: boolean }[] = []
              for (const it of GARDEN_ITEMS) { seen.add(it.emoji); palette.push({ emoji: it.emoji, cond: lang === 'ja' ? it.cond.ja : it.cond.en, ok: it.unlocked(arigatouCount) }) }
              for (const f of Object.keys(fishCaught)) { if ((fishCaught[f] ?? 0) > 0 && !seen.has(f)) { seen.add(f); palette.push({ emoji: f, cond: t.gardenFishCond, ok: true }) } }
              for (const s of unlockedStamps) { if (!seen.has(s)) { seen.add(s); palette.push({ emoji: s, cond: t.gardenStampCond, ok: true }) } }
              return (
                <>
                  <div style={{ ...textPrimary, fontSize: 15, fontWeight: 500, marginBottom: 2 }}>{t.gardenTitle}</div>
                  <div style={{ ...textMuted, fontSize: 11, lineHeight: 1.6, marginBottom: 12 }}>{t.gardenDesc}</div>

                  {/* 🏡 庭本体（疑似3D）：空＋雲、倒した地面の上にアイテムが立ち、足元に影が落ちる */}
                  <div style={{ borderRadius: 20, overflow: 'hidden', border: '0.5px solid #d4eacc', position: 'relative', background: 'linear-gradient(180deg, #cfe9f7 0%, #eaf7fd 46%, transparent 46%)' }}>
                    {/* 雲 */}
                    <div style={{ position: 'absolute', top: 8, left: -40, fontSize: 22, opacity: 0.85, animation: 'drift 34s linear infinite', pointerEvents: 'none' }}>☁️</div>
                    <div style={{ position: 'absolute', top: 26, left: -40, fontSize: 14, opacity: 0.55, animation: 'drift 50s linear infinite', animationDelay: '-22s', pointerEvents: 'none' }}>☁️</div>
                    {/* 3D地面 */}
                    <div style={{ perspective: 700, paddingTop: 52, paddingBottom: 12 }}>
                      <div style={{ transform: 'rotateX(52deg)', transformStyle: 'preserve-3d', transformOrigin: 'center bottom', margin: '0 16px', borderRadius: 16, background: `linear-gradient(180deg, ${gs.bg[0]}, ${gs.bg[1]})`, boxShadow: 'inset 0 0 26px rgba(58,125,68,0.28), 0 16px 24px rgba(45,74,45,0.22)', padding: 10 }}>
                        {/* 背景の自動デコ（地面に生えて立つ・ゆれる） */}
                        {gs.deco.map((d, i) => [0, 1, 2].map(j => (
                          <div key={`${i}-${j}`} style={{ position: 'absolute', left: `${(i * 29 + j * 37 + 6) % 92}%`, top: `${(i * 41 + j * 27 + 15) % 80}%`, opacity: 0.6, pointerEvents: 'none', transform: 'rotateX(-52deg)', transformOrigin: 'center bottom', animation: `sway ${3.5 + ((i + j) % 3)}s ease-in-out infinite` }}><Art k={d} size={14} /></div>
                        )))}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, position: 'relative' }}>
                          {garden.map((item, i) => (
                            <div key={i} onClick={() => { if (gardenEdit) setSelectedSlot(i) }}
                              style={{ aspectRatio: '4/3', borderRadius: 10, position: 'relative', transformStyle: 'preserve-3d', background: gardenEdit ? 'rgba(255,255,255,0.32)' : 'transparent', border: gardenEdit ? (selectedSlot === i ? '2px solid #3a7d44' : '1px dashed rgba(58,125,68,0.45)') : 'none', cursor: gardenEdit ? 'pointer' : 'default', transition: 'border 0.15s' }}>
                              {item && (
                                <>
                                  {/* 足元の影（地面に落ちる） */}
                                  <div style={{ position: 'absolute', left: '50%', top: '52%', width: '68%', height: '38%', transform: 'translateX(-50%)', background: 'radial-gradient(ellipse at center, rgba(25,55,25,0.30), transparent 68%)', borderRadius: '50%', pointerEvents: 'none' }} />
                                  {/* 立っているアイテム（billboard・植物はゆれる） */}
                                  <div style={{ position: 'absolute', left: 0, right: 0, bottom: '24%', textAlign: 'center', transform: 'rotateX(-52deg)', transformOrigin: 'center bottom', filter: 'drop-shadow(0 3px 3px rgba(0,0,0,0.2))', pointerEvents: 'none', animation: SWAY_ITEMS.has(item) ? `sway ${3.6 + (i % 3) * 0.7}s ease-in-out infinite` : 'none' }}><Art k={item} size={30} /></div>
                                </>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ステージ＋成長ゲージ */}
                  <div style={{ marginTop: 12, textAlign: 'center' }}>
                    <div style={pill}>{t.gardenStageLabel(lang === 'ja' ? gs.ja : gs.en)}</div>
                    <div style={{ background: '#edf7e8', borderRadius: 8, height: 10, overflow: 'hidden', marginTop: 10 }}>
                      <div style={{ background: '#3a7d44', height: '100%', width: `${Math.max(gFrac * 100, 3)}%`, borderRadius: 8, transition: 'width 0.5s' }} />
                    </div>
                    <div style={{ ...textGreen, fontSize: 12, fontWeight: 500, marginTop: 6 }}>
                      {gNext ? t.gardenNextStage(gNext.min - arigatouCount, lang === 'ja' ? gNext.ja : gNext.en) : t.gardenMax}
                    </div>
                  </div>

                  {/* 編集モード */}
                  {!gardenEdit ? (
                    <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                      <button onClick={() => { gardenBackup.current = [...garden]; setGardenEdit(true); setSelectedSlot(null) }}
                        style={{ flex: 1, padding: '13px 0', borderRadius: 30, background: '#3a7d44', color: '#fff', fontWeight: 500, fontSize: 14, border: 'none', cursor: 'pointer' }}>
                        {t.gardenEditBtn}
                      </button>
                      <button onClick={handleShareProfile}
                        style={{ flex: 1, padding: '13px 0', borderRadius: 30, background: '#fff', color: '#3a7d44', fontWeight: 500, fontSize: 13, border: '0.5px solid #b8dda8', cursor: 'pointer' }}>
                        {t.gardenShare}
                      </button>
                    </div>
                  ) : (
                    <>
                      <div style={{ ...textGreen, fontSize: 12, fontWeight: 500, textAlign: 'center', marginTop: 12 }}>
                        {selectedSlot === null ? t.gardenPickSlot : t.gardenPickItem}
                      </div>
                      {selectedSlot !== null && (
                        <div style={{ ...W, border: borderGreen, borderRadius: 16, padding: '12px 14px', marginTop: 10 }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                            <button onClick={() => { setGarden(g => g.map((v, idx) => idx === selectedSlot ? null : v)) }}
                              style={{ padding: '8px 12px', borderRadius: 12, fontSize: 11, background: '#fff0f0', border: '0.5px solid #e8b8b8', color: '#c0392b', cursor: 'pointer' }}>
                              {t.gardenRemove}
                            </button>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
                            {palette.map(p => (
                              <div key={p.emoji} title={p.cond}
                                onClick={() => { if (p.ok) setGarden(g => g.map((v, idx) => idx === selectedSlot ? p.emoji : v)) }}
                                style={{ aspectRatio: '1', borderRadius: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: p.ok ? '#f7fbf4' : '#eef0ee', border: p.ok ? '0.5px solid #c8e8bc' : '0.5px solid #e0e4e0', cursor: p.ok ? 'pointer' : 'default', position: 'relative' }}>
                                <div style={{ filter: p.ok ? 'none' : 'grayscale(1) opacity(0.3)' }}><Art k={p.emoji} size={22} /></div>
                                {!p.ok && <div style={{ position: 'absolute', top: 2, right: 3, fontSize: 8 }}>🔒</div>}
                              </div>
                            ))}
                          </div>
                          {/* 未解放アイテムの条件一覧 */}
                          {palette.some(p => !p.ok) && (
                            <div style={{ ...textMuted, fontSize: 9, lineHeight: 1.7, marginTop: 8 }}>
                              {palette.filter(p => !p.ok).map(p => `${p.emoji} ${p.cond}`).join('　')}
                            </div>
                          )}
                        </div>
                      )}
                      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                        <button onClick={handleSaveGarden} disabled={gardenSaving}
                          style={{ flex: 1, padding: '13px 0', borderRadius: 30, background: gardenSaving ? '#c8e8bc' : '#3a7d44', color: '#fff', fontWeight: 500, fontSize: 14, border: 'none', cursor: gardenSaving ? 'default' : 'pointer' }}>
                          {t.gardenSave}
                        </button>
                        <button onClick={() => { setGarden(gardenBackup.current); setGardenEdit(false); setSelectedSlot(null) }}
                          style={{ padding: '13px 20px', borderRadius: 30, background: '#fff', color: '#8ab88a', fontWeight: 500, fontSize: 13, border: '0.5px solid #c8e8bc', cursor: 'pointer' }}>
                          {t.gardenCancel}
                        </button>
                      </div>
                    </>
                  )}
                </>
              )
            })()}
          </div>
        )
      })()}

      {tab === 'fishing' && (() => {
        const caughtKinds = FISH.filter(f => (fishCaught[f.emoji] ?? 0) > 0).length
        const water = castState === 'bite' ? '#bfe3f5' : '#d6eef8'
        return (
          <div style={{ padding: '24px 16px' }}>
            {/* 🎣釣り / 💬SNS の切替 */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 14, background: '#f7fbf4', borderRadius: 12, padding: 4 }}>
              {([['game', `🎣 ${t.navFishing}`], ['sns', '💬 SNS']] as const).map(([v, label]) => (
                <button key={v} onClick={() => { setFishView(v); if (v === 'sns') { loadPosts(); loadIsAdmin() } }}
                  style={{ flex: 1, padding: '8px 0', borderRadius: 9, fontSize: 12, cursor: 'pointer', border: fishView === v ? '0.5px solid #c8e8bc' : 'none', background: fishView === v ? '#fff' : 'transparent', color: fishView === v ? '#3a7d44' : '#8ab88a', fontWeight: fishView === v ? 500 : 400 }}>
                  {label}
                </button>
              ))}
            </div>
            {fishView === 'game' && (<>
            <div style={{ ...textMuted, fontSize: 10, letterSpacing: 1.5, marginBottom: 8, fontWeight: 500 }}>{t.fishHead}</div>
            <div style={{ ...textPrimary, fontSize: 15, fontWeight: 500, marginBottom: 2 }}>{t.fishTitle}</div>
            <div style={{ ...textMuted, fontSize: 11, lineHeight: 1.6, marginBottom: 12 }}>{t.fishDesc}</div>
            <div style={{ ...textGreen, fontSize: 12, fontWeight: 500, marginBottom: 10 }}>🏆 {t.fishScoreLabel(fishScore)}</div>

            {/* 水面（タップエリア） */}
            <div onClick={hookFish}
              style={{ background: `linear-gradient(180deg, #eaf7ff, ${water})`, borderRadius: 20, height: 220, position: 'relative', overflow: 'hidden', cursor: castState === 'idle' ? 'default' : 'pointer', border: '0.5px solid #bfe3f5', transition: 'background 0.3s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {castState === 'idle' && !lastCatch && <div style={{ fontSize: 56, opacity: 0.5 }}>🌊</div>}
              {castState === 'casting' && (<div style={{ textAlign: 'center' }}><div style={{ fontSize: 44 }}>🎣</div><div style={{ color: '#4a7a95', fontSize: 12, marginTop: 8 }}>{t.fishWaiting}</div></div>)}
              {castState === 'bite' && (<div style={{ textAlign: 'center', animation: 'pulse 0.5s infinite' }}><div style={{ fontSize: 60 }}>❗️</div><div style={{ color: '#2f80c8', fontSize: 15, fontWeight: 700, marginTop: 4 }}>{t.fishNow}</div></div>)}
              {castState === 'result' && lastCatch && (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ filter: 'drop-shadow(0 4px 5px rgba(0,0,0,0.18))' }}><Art k={lastCatch.emoji} size={76} /></div>
                  <div style={{ color: RANK_LABEL[lastCatch.rank].color, fontSize: 13, fontWeight: 700, marginTop: 4 }}>
                    {lang === 'ja' ? RANK_LABEL[lastCatch.rank].ja : RANK_LABEL[lastCatch.rank].en}
                    {lastCatch.score > 0 ? ` ・ +${lastCatch.score}` : ''}
                  </div>
                  {lastCatch.newStamp && <div style={{ color: '#e2a33a', fontSize: 12, fontWeight: 600, marginTop: 6 }}>{t.fishNewStamp(lastCatch.newStamp)}</div>}
                </div>
              )}
            </div>

            <button onClick={() => { if (castState === 'result') setCastState('idle'); castLine() }} disabled={castState === 'casting' || castState === 'bite'}
              style={{ width: '100%', padding: '15px 0', borderRadius: 30, marginTop: 14, background: (castState === 'casting' || castState === 'bite') ? '#c8e8bc' : '#3a7d44', color: '#fff', fontWeight: 500, fontSize: 15, border: 'none', cursor: (castState === 'casting' || castState === 'bite') ? 'default' : 'pointer' }}>
              {castState === 'casting' || castState === 'bite' ? t.fishPlaying : t.fishCast}
            </button>

            {/* 📖 図鑑 */}
            <div style={{ ...W, border: borderGreen, borderRadius: 16, padding: '14px 16px', marginTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div style={{ ...textGreen, fontSize: 13, fontWeight: 500 }}>{t.fishBook}</div>
                <div style={{ ...textMuted, fontSize: 11 }}>{t.fishBookProgress(caughtKinds, FISH.length)}</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
                {FISH.map(f => {
                  const n = fishCaught[f.emoji] ?? 0
                  return (
                    <div key={f.emoji} title={lang === 'ja' ? f.name.ja : f.name.en}
                      style={{ aspectRatio: '1', borderRadius: 10, background: n > 0 ? '#f7fbf4' : '#eef2ee', border: n > 0 ? `1px solid ${RANK_LABEL[f.rank].color}55` : '0.5px solid #e0e8e0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                      <div>{n > 0 ? <Art k={f.emoji} size={26} /> : <span style={{ fontSize: 20, filter: 'grayscale(1) opacity(0.3)' }}>❔</span>}</div>
                      {n > 1 && <div style={{ position: 'absolute', bottom: 2, right: 4, fontSize: 9, color: '#8ab88a', fontWeight: 600 }}>×{n}</div>}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* 🏆 今週の釣り大会 */}
            <div style={{ ...W, border: borderGreen, borderRadius: 16, padding: '14px 16px', marginTop: 14 }}>
              <div style={{ ...textGreen, fontSize: 13, fontWeight: 500 }}>{t.fishTourney}</div>
              <div style={{ ...textMuted, fontSize: 10, marginBottom: 10 }}>{t.fishTourneyDesc}</div>
              {fishRanking.length === 0 ? (
                <div style={{ ...textMuted, fontSize: 12, textAlign: 'center', padding: '14px 0' }}>{t.fishTourneyEmpty}</div>
              ) : fishRanking.map((u, i) => {
                const isMe = u.id === user.id
                return (
                  <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 8px', margin: isMe ? '2px -8px' : '2px 0', borderRadius: isMe ? 10 : 0, background: isMe ? '#edf7e8' : 'transparent', borderBottom: '0.5px solid #eef4ea' }}>
                    <div style={{ color: i < 3 ? '#f0a830' : '#b8dda8', fontSize: i < 3 ? 15 : 12, width: 20, textAlign: 'center', fontWeight: 600 }}>{i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</div>
                    <div style={{ width: 26, height: 26, borderRadius: '50%', background: '#edf7e8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: u.avatar ? 15 : 10, ...textGreen }}>{u.avatar || (u.username ?? 'U').slice(0, 2).toUpperCase()}</div>
                    <div style={{ flex: 1, ...textPrimary, fontSize: 13 }}>{u.username ?? t.anon}</div>
                    <div style={{ ...textGreen, fontSize: 13, fontFamily: 'monospace', fontWeight: 600 }}>🎣 {u.score}{t.ptsUnit}</div>
                  </div>
                )
              })}
            </div>
            </>)}

            {fishView === 'sns' && (<>
              <div style={{ ...textPrimary, fontSize: 15, fontWeight: 500, marginBottom: 2 }}>{t.snsTitle}</div>
              <div style={{ ...textMuted, fontSize: 11, lineHeight: 1.6, marginBottom: 12 }}>{t.snsDesc}</div>

              {/* 📜 コミュニティルール（折りたたみ） */}
              <div style={{ background: '#fffbf0', border: '0.5px solid #f0d8a8', borderRadius: 14, padding: '12px 14px', marginBottom: 12 }}>
                <div onClick={() => setRulesOpen(o => !o)} style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ color: '#a06a10', fontSize: 12, fontWeight: 600 }}>📜 {t.snsRulesTitle}</div>
                  <div style={{ color: '#a06a10', fontSize: 11 }}>{rulesOpen ? '▲' : '▼'}</div>
                </div>
                {rulesOpen && <div style={{ color: '#8a6a20', fontSize: 11, lineHeight: 1.9, marginTop: 8, whiteSpace: 'pre-line' }}>{t.snsRules}</div>}
              </div>

              {/* 投稿フォーム */}
              <div style={{ ...W, border: borderGreen, borderRadius: 16, padding: '14px 16px', marginBottom: 14 }}>
                <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                  {(isAdmin ? (['question', 'chat', 'notice'] as const) : (['question', 'chat'] as const)).map(c => (
                    <button key={c} onClick={() => setPostCat(c)}
                      style={{ padding: '6px 14px', borderRadius: 20, fontSize: 12, cursor: 'pointer', border: postCat === c ? '1px solid #3a7d44' : '0.5px solid #c8e8bc', background: postCat === c ? '#edf7e8' : '#fff', color: postCat === c ? '#3a7d44' : '#8ab88a', fontWeight: postCat === c ? 600 : 400 }}>
                      {c === 'question' ? t.catQuestion : c === 'chat' ? t.catChat : t.catNotice}
                    </button>
                  ))}
                </div>
                <textarea maxLength={500} rows={3} placeholder={t.snsPh} value={postBody} onChange={e => setPostBody(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '0.5px solid #c8e8bc', background: '#f7fbf4', color: '#2d4a2d', fontSize: 14, outline: 'none', boxSizing: 'border-box', resize: 'vertical', fontFamily: 'inherit' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                  <div style={{ ...textMuted, fontSize: 10 }}>{postBody.length}/500</div>
                  <button onClick={handleCreatePost} disabled={posting || !postBody.trim()}
                    style={{ padding: '9px 24px', borderRadius: 20, background: (posting || !postBody.trim()) ? '#c8e8bc' : '#3a7d44', color: '#fff', fontWeight: 500, fontSize: 13, border: 'none', cursor: (posting || !postBody.trim()) ? 'default' : 'pointer' }}>
                    {posting ? t.snsPosting : t.snsPost}
                  </button>
                </div>
              </div>

              {/* カテゴリフィルタ */}
              <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                {(['all', 'question', 'chat', 'notice'] as const).map(c => (
                  <button key={c} onClick={() => setSnsCat(c)}
                    style={{ padding: '5px 12px', borderRadius: 16, fontSize: 11, cursor: 'pointer', border: 'none', background: snsCat === c ? '#3a7d44' : '#edf7e8', color: snsCat === c ? '#fff' : '#3a7d44' }}>
                    {c === 'all' ? t.catAll : c === 'question' ? t.catQuestion : c === 'chat' ? t.catChat : t.catNotice}
                  </button>
                ))}
              </div>

              {/* 投稿リスト */}
              {posts.filter(p => snsCat === 'all' || p.category === snsCat).length === 0 && (
                <div style={{ ...textMuted, fontSize: 12, textAlign: 'center', padding: '24px 0' }}>{t.snsEmpty}</div>
              )}
              {posts.filter(p => snsCat === 'all' || p.category === snsCat).map(p => {
                const catLabel = p.category === 'question' ? t.catQuestion : p.category === 'chat' ? t.catChat : t.catNotice
                const isNotice = p.category === 'notice'
                return (
                  <div key={p.id} style={{ ...W, border: isNotice ? '1px solid #f0c040' : borderGreen, borderRadius: 16, padding: '12px 14px', marginBottom: 10, background: isNotice ? '#fffdf5' : '#fff' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#edf7e8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: p.avatar ? 16 : 10, ...textGreen, flexShrink: 0 }}>{p.avatar || (p.username ?? 'U').slice(0, 2).toUpperCase()}</div>
                      <div style={{ ...textPrimary, fontSize: 13, fontWeight: 500 }}>{p.username ?? t.anon}</div>
                      <div style={{ ...pill, fontSize: 9 }}>{catLabel}</div>
                      <div style={{ ...textMuted, fontSize: 10, marginLeft: 'auto' }}>{timeAgo(p.created_at, lang)}</div>
                    </div>
                    <div style={{ ...textPrimary, fontSize: 13, lineHeight: 1.7, whiteSpace: 'pre-wrap', wordBreak: 'break-word', marginBottom: 8 }}>{p.body}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <button onClick={() => { if (openPostId === p.id) { setOpenPostId(null) } else { setOpenPostId(p.id); setReplyBody(''); loadReplies(p.id) } }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', ...textGreen, fontSize: 12, padding: 0 }}>
                        {t.snsReplies(p.reply_count)} {openPostId === p.id ? '▲' : '▼'}
                      </button>
                      {p.user_id !== user.id && (
                        <button onClick={() => handleReport('post', p.id)} aria-label="report"
                          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, padding: 0, opacity: 0.6 }}>{t.snsReport}</button>
                      )}
                      {isAdmin && (
                        <button onClick={() => handleModerate('post', p.id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#c0392b', fontSize: 11, padding: 0, marginLeft: 'auto' }}>{t.snsHide}</button>
                      )}
                    </div>

                    {/* 返信スレッド */}
                    {openPostId === p.id && (
                      <div style={{ marginTop: 10, borderTop: '0.5px solid #e8f4e0', paddingTop: 10 }}>
                        {(replies[p.id] ?? []).map(r => (
                          <div key={r.id} style={{ display: 'flex', gap: 8, padding: '6px 0 6px 12px', borderLeft: '2px solid #dcebcb', marginBottom: 4 }}>
                            <div style={{ width: 22, height: 22, borderRadius: '50%', background: '#edf7e8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r.avatar ? 12 : 8, ...textGreen, flexShrink: 0 }}>{r.avatar || (r.username ?? 'U').slice(0, 2).toUpperCase()}</div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <span style={{ ...textPrimary, fontSize: 11, fontWeight: 500 }}>{r.username ?? t.anon}</span>
                                <span style={{ ...textMuted, fontSize: 9 }}>{timeAgo(r.created_at, lang)}</span>
                                {r.user_id !== user.id && (
                                  <button onClick={() => handleReport('reply', r.id, p.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, padding: 0, opacity: 0.5 }}>{t.snsReport}</button>
                                )}
                                {isAdmin && (
                                  <button onClick={() => handleModerate('reply', r.id, p.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#c0392b', fontSize: 9, padding: 0 }}>{t.snsHide}</button>
                                )}
                              </div>
                              <div style={{ ...textPrimary, fontSize: 12, lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{r.body}</div>
                            </div>
                          </div>
                        ))}
                        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                          <input type="text" maxLength={300} placeholder={t.snsReplyPh} value={replyBody} onChange={e => setReplyBody(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleCreateReply(p.id)}
                            style={{ flex: 1, padding: '9px 12px', borderRadius: 10, border: '0.5px solid #c8e8bc', background: '#f7fbf4', color: '#2d4a2d', fontSize: 13, outline: 'none', minWidth: 0 }} />
                          <button onClick={() => handleCreateReply(p.id)} disabled={posting || !replyBody.trim()}
                            style={{ padding: '0 16px', borderRadius: 10, background: (posting || !replyBody.trim()) ? '#c8e8bc' : '#3a7d44', color: '#fff', fontSize: 12, fontWeight: 500, border: 'none', cursor: (posting || !replyBody.trim()) ? 'default' : 'pointer', whiteSpace: 'nowrap' }}>
                            {t.snsReply}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </>)}
          </div>
        )
      })()}

      <div style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 420, ...W, borderTop: '0.5px solid #e0f0d8', padding: '10px 0 20px', display: 'flex', justifyContent: 'space-around', zIndex: 50 }}>
        {([
          { id: 'home', icon: '🏠', label: t.navHome },
          { id: 'wallet', icon: '👛', label: t.navWallet },
          { id: 'tree', icon: '🌳', label: t.navTree },
          { id: 'fishing', icon: '🎣', label: t.navFishing },
          { id: 'kuji', icon: '🎋', label: t.navKuji },
          { id: 'ranking', icon: '🏆', label: t.navRank },
          { id: 'nft', icon: '🖼️', label: t.navNft },
          { id: 'profile', icon: '👤', label: t.navProfile },
        ] as { id: Tab; icon: string; label: string }[]).map(({ id, icon, label }) => (
          <button key={id} onClick={() => setTab(id)}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, background: 'none', border: 'none', cursor: 'pointer', color: tab === id ? '#3a7d44' : '#b8dda8', fontSize: 9, whiteSpace: 'nowrap', flex: 1, padding: 0 }}>
            <span style={{ fontSize: 20 }}>{icon}</span>
            {label}
          </button>
        ))}
      </div>
    </main>
  )
}
