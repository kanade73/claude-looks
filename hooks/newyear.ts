import type { ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { delayCss, pick, rng, timingCss } from './timing'

// ---- 色：夜明け前の深い蘇芳色に、金と朱の差し色 --------------------------
const { theme, problems } = makeColors({
  label: 'New Year',
  only: 'dark',
  roles: { accent: '#e3b04b', danger: '#f0524f', success: '#6fb583', warning: '#f0913f', pro: '#c08fd8' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1a0c14',
        'surface-1': '#23121b',
        'surface-2': '#2a1720',
        'surface-3': '#2f1b24',
        'text-primary': '#fdf6ea',
        'text-secondary': '#e6d6c8',
        'text-muted': '#bfa9a0',
      },
    },
  },
})

export const NEWYEAR_PROBLEMS = problems

export const NEWYEAR_LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'newyear', glass: { blur: 2, tint: '#1a0c14', opacity: 0.32 } },
}

// ---- シーン：初日の出と富士山、鶴、凧、海の鳥居、門松、しめ縄、舞う金箔 ----
// 動きを減らす設定ではアニメーションが外れるので、どの要素も止まった位置で絵になるように置く

const W = 1600
const H = 1000
const SEA = 750 // 水平線の高さ

function stars(seed: number, count: number) {
  const r = rng(seed)
  let out = ''
  for (let i = 0; i < count; i++) {
    out += `<circle class="tw ${pick('t', 8, r)}" cx="${(r() * W).toFixed(0)}" cy="${(r() * 330).toFixed(0)}" r="${(0.5 + r()).toFixed(1)}"/>`
  }
  return `<g fill="#ffeccb">${out}</g>`
}

// 金箔：上から下へ、少し横に流れながら落ちる。止めたときは画面のあちこちに散る
function goldLeaf(seed: number, count: number, sMin: number, sMax: number, fallMin: number, fallMax: number) {
  const r = rng(seed)
  let out = ''
  for (let i = 0; i < count; i++) {
    const x = r() * W
    const y = r() * H
    const s = sMin + r() * (sMax - sMin)
    const fall = fallMin + r() * (fallMax - fallMin)
    const drift = -60 + r() * 120
    const n = (v: number) => (v * s).toFixed(1)
    out +=
      `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})">` +
      `<animateTransform attributeName="transform" type="translate" values="${x.toFixed(0)} -20;${(x + drift).toFixed(0)} ${H + 20}" dur="${fall.toFixed(1)}s" begin="-${((y / H) * fall).toFixed(1)}s" repeatCount="indefinite"/>` +
      `<path class="leaf ${pick('f', 10, r)}" d="M${n(-1)} ${n(-0.6)}L${n(0.5)} ${n(-1)}L${n(1)} ${n(0.4)}L${n(-0.3)} ${n(0.9)}Z"/></g>`
  }
  return `<g fill="#f5cf73">${out}</g>`
}

// すやり霞：角の丸い帯を段違いに重ねた雲
const haze = (x: number, y: number, s: number, cls: string) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="haze ${cls}" fill="url(#haze)">` +
  `<rect x="0" y="0" width="420" height="22" rx="11"/><rect x="90" y="18" width="440" height="22" rx="11"/><rect x="30" y="36" width="300" height="22" rx="11"/></g></g>`

// 鶴（右向き）。奥と手前の翼を、つけ根を軸に羽ばたかせる
const crane = (x: number, y: number, s: number, i: number) => `
<g transform="translate(${x} ${y}) scale(${s})"><g class="crane-bob c${i}">
  <g class="wing c${i}"><path d="M-12 -4 Q-34 -46 -20 -92 Q8 -60 20 -5Z" fill="#cfc3c4"/><path d="M-20 -92 Q-34 -46 -12 -4 L-6 -14 Q-20 -44 -8 -74Z" fill="#2a1c26"/></g>
  <path d="M-28 1 L-84 9 M-28 4 L-82 14" stroke="#2a1c26" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M-26 -5 L-52 -3 L-50 7 L-24 7Z" fill="#2a1c26"/>
  <path d="M-36 2 Q-12 -14 26 -6 Q22 10 -8 10 Q-26 9 -36 2Z" fill="#fffaf2"/>
  <path d="M18 -1 Q46 4 78 -13" stroke="#fffaf2" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M38 1 Q56 0 72 -9" stroke="#2a1c26" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="80" cy="-14" r="5.5" fill="#fffaf2"/><path d="M76 -18 Q80 -23 85 -17Z" fill="#e23b3b"/>
  <path d="M84 -16 L104 -11 L84 -11Z" fill="#c9a45a"/><circle cx="82" cy="-15" r="1.2" fill="#2a1c26"/>
  <g class="wing c${i}"><path d="M-20 -2 Q-56 -44 -52 -104 Q-6 -70 18 -2Z" fill="#fffaf2"/><path d="M-52 -104 Q-56 -44 -20 -2 L-13 -10 Q-40 -48 -36 -92Z" fill="#2a1c26"/></g>
</g></g>`

// 凧：糸の根元を軸にゆっくり振れる
const kite = (x: number, y: number, s: number, cls: string, face: string) => `
<g transform="translate(${x} ${y}) scale(${s})"><g class="kite ${cls}">
  <path d="M0 45 Q30 190 -40 420" stroke="#f3dcc0" stroke-opacity=".45" stroke-width="1.4" fill="none"/>
  <path d="M-30 58 q-12 26 2 48 t-4 50 M30 58 q12 26 -2 48 t4 50" stroke="#fdf3e0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>
  <rect x="-44" y="-58" width="88" height="116" rx="2" fill="#fdf3e0"/>${face}
  <rect x="-44" y="-58" width="88" height="116" rx="2" fill="none" stroke="#7a4a2a" stroke-width="3"/>
</g></g>`

const SUN_FACE = `<path d="M-44 14 Q-22 0 0 14 T44 14 V58 H-44Z" fill="#2f4a86"/><circle cy="-14" r="24" fill="#d8383a"/><path d="M-44 32 Q-22 18 0 32 T44 32" stroke="#fdf3e0" stroke-width="3" fill="none"/>`
const STRIPE_FACE = `<path d="M-44 -58 H44 V-28 H-44Z M-44 28 H44 V58 H-44Z" fill="#d8383a"/><path d="M0 -20 L18 0 L0 20 L-18 0Z" fill="#e3b04b"/>`

// 梅の花
function plum(x: number, y: number, s: number, color: string) {
  let petals = ''
  for (let i = 0; i < 5; i++) {
    const a = (i * 72 - 90) * (Math.PI / 180)
    petals += `<circle cx="${(Math.cos(a) * 5).toFixed(1)}" cy="${(Math.sin(a) * 5).toFixed(1)}" r="4.4"/>`
  }
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="${color}">${petals}<circle r="2.4" fill="#f5cf73"/></g>`
}

// 斜めに切った竹。x は中心、h は切り口の高いほう
function bamboo(x: number, h: number, w: number) {
  let nodes = ''
  for (let y = -72; y > -h + 50; y -= 44) {
    nodes += `M${x - w} ${y} H${x + w}`
  }
  return `<path d="M${x - w} 0 V${-h + 46} L${x + w} ${-h} V0Z" fill="url(#bamboo)"/>
  <path d="M${x - w} ${-h + 46} Q${x - w + 2} ${-h + 10} ${x + w} ${-h} Q${x + w - 2} ${-h + 34} ${x - w} ${-h + 46}Z" fill="#f3e7b6" stroke="#a9b26a" stroke-width="1.5"/>
  <path d="${nodes}" stroke="#2c5a34" stroke-width="3"/>`
}

// 松の枝：つけ根から扇に開く針葉
function pineTuft(x: number, y: number, s: number, rot: number) {
  let d = ''
  for (let a = -80; a <= 80; a += 10) {
    const t = ((a - 90) * Math.PI) / 180
    d += `M0 0L${(Math.cos(t) * 46).toFixed(0)} ${(Math.sin(t) * 46).toFixed(0)}`
  }
  return `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="${d}" stroke="#2f7a4c" stroke-width="3" stroke-linecap="round"/>`
}

const KADOMATSU = `
  <ellipse cy="2" rx="86" ry="11" fill="#000" opacity=".35"/>
  ${bamboo(-32, 226, 17)}${bamboo(34, 192, 17)}${bamboo(2, 280, 19)}
  ${pineTuft(-44, -62, 1.15, -38)}${pineTuft(46, -62, 1.15, 38)}${pineTuft(-16, -64, 0.95, -10)}${pineTuft(20, -64, 0.95, 14)}
  <path d="M-58 -72 H58 L66 0 H-66Z" fill="#c99b52"/>
  <path d="M-44 -72 L-50 0 M-30 -72 L-34 0 M-15 -72 L-17 0 M0 -72 V0 M15 -72 L17 0 M30 -72 L34 0 M44 -72 L50 0" stroke="#94692e" stroke-width="2"/>
  <path d="M-60 -52 H60 M-64 -18 H64" stroke="#7a2430" stroke-width="7"/>
  <path d="M0 -52 q-22 -18 -26 -2 q4 14 26 2 q22 -18 26 -2 q-4 14 -26 2 l-12 24 M0 -52 l12 24" stroke="#e23b3b" stroke-width="4" fill="none" stroke-linecap="round"/>
  ${plum(-36, -84, 1.5, '#f28a9b')}${plum(-12, -96, 1.2, '#fff0ee')}${plum(38, -86, 1.4, '#fff0ee')}${plum(16, -80, 1.1, '#f28a9b')}
  <g fill="#e23b3b"><circle cx="54" cy="-98" r="5"/><circle cx="63" cy="-90" r="5"/><circle cx="60" cy="-106" r="5"/><circle cx="-58" cy="-98" r="5"/><circle cx="-66" cy="-90" r="5"/><circle cx="-64" cy="-106" r="5"/></g>`

const KAGAMI_MOCHI = `
  <ellipse cy="2" rx="62" ry="8" fill="#000" opacity=".35"/>
  <path d="M-34 -34 H34 L40 0 H-40Z" fill="#d9b27a"/><circle cy="-17" r="8" fill="#8a5f34"/>
  <path d="M-58 -44 H58 L52 -32 H-52Z" fill="#ecca94"/>
  <path d="M-50 -46 L-30 -18 L-14 -46Z M50 -46 L30 -18 L14 -46Z" fill="#fffaf2"/><path d="M-44 -46 L-30 -26 L-19 -46 M44 -46 L30 -26 L19 -46" stroke="#e23b3b" stroke-width="2.5" fill="none"/>
  <ellipse cy="-58" rx="46" ry="17" fill="#fffaf2"/><path d="M-44 -54 Q0 -34 44 -54 Q36 -41 0 -41 Q-36 -41 -44 -54Z" fill="#e6d6cc"/>
  <ellipse cy="-82" rx="32" ry="14" fill="#fffaf2"/><path d="M-30 -79 Q0 -62 30 -79 Q24 -68 0 -68 Q-24 -68 -30 -79Z" fill="#e6d6cc"/>
  <circle cy="-104" r="14" fill="#f0913f"/><path d="M0 -117 Q12 -132 24 -122 Q14 -112 0 -117Z" fill="#4f9a5f"/>`

const DARUMA = `
  <ellipse cy="2" rx="46" ry="7" fill="#000" opacity=".35"/>
  <g class="daruma"><path d="M0 -98 C46 -98 54 -52 48 -26 Q40 0 0 0 Q-40 0 -48 -26 C-54 -52 -46 -98 0 -98Z" fill="#cf3236"/>
  <ellipse cy="-60" rx="32" ry="23" fill="#fbe3cb"/>
  <path d="M-27 -72 Q-14 -84 -4 -70 M27 -72 Q14 -84 4 -70" stroke="#2a1c26" stroke-width="6" fill="none" stroke-linecap="round"/>
  <circle cx="-12" cy="-59" r="8" fill="#fff"/><circle cx="12" cy="-59" r="8" fill="#fff"/><circle cx="11" cy="-59" r="4" fill="#2a1c26"/>
  <path d="M-8 -45 Q0 -41 8 -45" stroke="#2a1c26" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M-30 -24 Q-14 -34 -8 -12 M30 -24 Q14 -34 8 -12 M0 -30 V-8" stroke="#f5cf73" stroke-width="4" fill="none" stroke-linecap="round"/></g>`

const TORII = `
  <path d="M-86 -150 Q0 -136 86 -150 L90 -166 Q0 -150 -90 -166Z" fill="#3a1520"/>
  <path d="M-82 -146 Q0 -132 82 -146 L82 -136 Q0 -122 -82 -136Z" fill="#d8432f"/>
  <path d="M-72 -108 H72 V-96 H-72Z M-7 -132 H7 V-106 H-7Z M-58 -138 H-44 L-48 0 H-64Z M58 -138 H44 L48 0 H64Z" fill="#d8432f"/>
  <path d="M-65 -14 H-47 V0 H-65Z M65 -14 H47 V0 H65Z" fill="#3a1520"/>`

// しめ縄：画面の上端にたわませて渡し、紙垂と藁の房を下げる
function shimenawa() {
  const yAt = (x: number) => 4 + 34 * (1 - ((x - W / 2) / (W / 2)) ** 2)
  let twist = ''
  for (let x = -10; x < W + 10; x += 20) {
    const y = yAt(x)
    twist += `M${x} ${(y + 10).toFixed(0)}q8 -4 14 -20`
  }
  let hung = ''
  for (let i = 0; i < 8; i++) {
    const x = 100 + i * 200
    hung += `<g transform="translate(${x} ${(yAt(x) + 8).toFixed(0)})"><path class="shide ${`h${i % 4}`}" d="M-6 0H10V20H22V42H34V68H14V46H2V24H-6Z" fill="#fffaf2"/></g>`
    if (i < 7) {
      hung += `<g transform="translate(${x + 100} ${(yAt(x + 100) + 8).toFixed(0)})"><path class="shide ${`h${(i + 2) % 4}`}" d="M-4 0L-12 40L-5 36L0 44L5 36L12 40L4 0Z" fill="#c99b52"/></g>`
    }
  }
  return `${hung}<path d="M-20 4 Q${W / 2} 72 ${W + 20} 4" stroke="#dcb569" stroke-width="22" fill="none"/><path d="${twist}" stroke="#94692e" stroke-width="3" fill="none"/>`
}

// 海に映る朝日：水平線から手前へ、太く長くなる光の帯
function glitter(cx: number) {
  const r = rng(41)
  let out = ''
  for (let i = 0; i < 16; i++) {
    const w = 26 + i * 9 + r() * 34
    out += `<rect class="tw ${pick('t', 8, r)}" x="${(cx - w / 2 + (r() - 0.5) * 40).toFixed(0)}" y="${SEA + 6 + i * 13}" width="${w.toFixed(0)}" height="4" rx="2"/>`
  }
  return `<g fill="#f7b25e" opacity=".7">${out}</g>`
}

export const NEWYEAR_SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<style>
.tw{animation:tw 4s ease-in-out infinite alternate}
@keyframes tw{from{opacity:.2}to{opacity:.95}}
.halo{animation:halo 9s ease-in-out infinite alternate}
@keyframes halo{from{transform:scale(.94)}to{transform:scale(1.07)}}
.ring{animation-delay:-5s}
.haze{animation:haze 40s ease-in-out infinite alternate}
@keyframes haze{from{transform:translateX(-50px)}to{transform:translateX(70px)}}
.z1{animation-duration:54s;animation-direction:alternate-reverse}.z2{animation-duration:47s;animation-delay:-20s}
.flock{animation:flock 80s linear infinite;animation-delay:-28s}
@keyframes flock{from{transform:translate(-800px,90px)}to{transform:translate(1500px,-120px)}}
.crane-bob{animation:bob 4s ease-in-out infinite alternate}
@keyframes bob{from{transform:translateY(-7px)}to{transform:translateY(7px)}}
.wing{transform-box:fill-box;transform-origin:70% 100%;animation:flap 1.5s ease-in-out infinite alternate}
@keyframes flap{from{transform:scaleY(1)}to{transform:scaleY(.3)}}
.kite{animation:kite 7s ease-in-out infinite alternate}
@keyframes kite{from{transform:translate(-10px,6px) rotate(-6deg)}to{transform:translate(12px,-10px) rotate(7deg)}}
.k1{animation-duration:9s;animation-delay:-4s}
.shide{transform-box:fill-box;transform-origin:20% 0%;animation:shide 4.5s ease-in-out infinite alternate}
@keyframes shide{from{transform:rotate(-5deg)}to{transform:rotate(6deg)}}
.leaf{transform-box:fill-box;transform-origin:center;animation:leaf 4s ease-in-out infinite alternate}
@keyframes leaf{from{opacity:.4;transform:rotate(0deg) scaleX(1)}to{opacity:1;transform:rotate(200deg) scaleX(.35)}}
.sea{animation:sea 14s ease-in-out infinite alternate}
@keyframes sea{from{transform:translateX(-30px)}to{transform:translateX(30px)}}
.daruma{transform-box:fill-box;transform-origin:50% 100%;animation:roll 5s ease-in-out infinite alternate}
@keyframes roll{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
${timingCss('t', 8, 3, 7, 6, 201)}${timingCss('f', 10, 2.5, 6, 6, 202)}${delayCss('c', 3, 1.5, 203)}${delayCss('h', 4, 4, 204)}
</style>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#150a20"/><stop offset=".4" stop-color="#3b1433"/><stop offset=".78" stop-color="#772a38"/><stop offset="1" stop-color="#a84e38"/></linearGradient>
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e2c3c"/><stop offset=".35" stop-color="#3a1a38"/><stop offset="1" stop-color="#170b1c"/></linearGradient>
<radialGradient id="halo"><stop offset=".1" stop-color="#ffcf7a" stop-opacity=".75"/><stop offset=".45" stop-color="#f0763f" stop-opacity=".3"/><stop offset="1" stop-color="#f0763f" stop-opacity="0"/></radialGradient>
<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdf94"/><stop offset="1" stop-color="#f4693a"/></linearGradient>
<linearGradient id="fuji" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a2b4c"/><stop offset="1" stop-color="#2b1430"/></linearGradient>
<linearGradient id="snowcap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0d0c4"/><stop offset="1" stop-color="#a86a80"/></linearGradient>
<linearGradient id="haze" x1="0" x2="1"><stop offset="0" stop-color="#f2c27a" stop-opacity="0"/><stop offset=".5" stop-color="#f2c27a" stop-opacity=".34"/><stop offset="1" stop-color="#f2c27a" stop-opacity="0"/></linearGradient>
<linearGradient id="bamboo" x1="0" x2="1"><stop offset="0" stop-color="#3f7a45"/><stop offset=".4" stop-color="#8dbb68"/><stop offset="1" stop-color="#3a7040"/></linearGradient>
<pattern id="seigaiha" width="80" height="40" patternUnits="userSpaceOnUse"><g fill="none" stroke="#f2c27a" stroke-width="1.5"><path d="M0 40a40 40 0 0 1 80 0M13 40a27 27 0 0 1 54 0M26 40a14 14 0 0 1 28 0M-40 20a40 40 0 0 1 80 0M-27 20a27 27 0 0 1 54 0M-14 20a14 14 0 0 1 28 0M40 20a40 40 0 0 1 80 0M53 20a27 27 0 0 1 54 0M66 20a14 14 0 0 1 28 0"/></g></pattern>
</defs>
<rect width="${W}" height="${SEA}" fill="url(#sky)"/>
${stars(5, 60)}
<g transform="translate(1300 392)"><circle class="halo" r="360" fill="url(#halo)"/><g fill="#ffcf7a"><circle class="halo ring" r="190" opacity=".07"/><circle r="120" opacity=".1"/></g><circle r="66" fill="url(#sun)"/></g>
<g transform="translate(170 0)"><path d="M400 ${SEA} Q880 660 1076 420 Q1090 412 1104 418 L1130 412 L1158 419 Q1172 412 1184 420 Q1380 660 1780 ${SEA}Z" fill="url(#fuji)"/>
<path d="M1076 420 Q1090 412 1104 418 L1130 412 L1158 419 Q1172 412 1184 420 Q1232 480 1284 531 L1254 520 L1240 556 L1208 512 L1186 582 L1158 520 L1132 562 L1108 516 L1078 574 L1058 516 L1022 550 L1010 520 L976 531 Q1028 480 1076 420Z" fill="url(#snowcap)"/></g>
${haze(700, 640, 1, 'z0')}${haze(1120, 670, 1.1, 'z1')}${haze(60, 520, 0.9, 'z2')}${haze(1000, 230, 0.7, 'z2')}
${kite(210, 250, 0.95, 'k0', SUN_FACE)}${kite(380, 180, 0.6, 'k1', STRIPE_FACE)}
<g class="flock" opacity=".72">${crane(760, 250, 1, 0)}${crane(610, 312, 0.72, 1)}${crane(630, 196, 0.6, 2)}</g>
<path d="M0 ${SEA} V722 Q90 690 190 712 T400 738 Q440 746 480 ${SEA}Z" fill="#2b1430"/>
<rect y="${SEA}" width="${W}" height="${H - SEA}" fill="url(#water)"/>
<g class="sea"><rect x="-80" y="${SEA + 30}" width="${W + 160}" height="${H - SEA - 30}" fill="url(#seigaiha)" opacity=".16"/></g>
${glitter(1300)}
<g transform="translate(400 822)"><g transform="scale(1 -.45)" opacity=".28">${TORII}</g>${TORII}</g>
<path d="M0 1000 V912 Q190 890 330 940 Q420 972 520 1000Z M1600 1000 V912 Q1410 890 1270 940 Q1180 972 1080 1000Z" fill="#1c0d18"/>
<path d="M0 912 Q190 890 330 940 Q420 972 520 1000 M1600 912 Q1410 890 1270 940 Q1180 972 1080 1000" stroke="#e3b04b" stroke-opacity=".6" stroke-width="2.5" fill="none"/>
<g transform="translate(125 966) scale(1.1)">${KADOMATSU}</g>
<g transform="translate(272 968)">${DARUMA}</g>
<g transform="translate(1475 966) scale(1.1)">${KADOMATSU}</g>
<g transform="translate(1322 968)">${KAGAMI_MOCHI}</g>
${goldLeaf(17, 34, 3, 5, 26, 40)}
${goldLeaf(29, 18, 6, 9, 17, 25)}
<g transform="translate(0 45)">${shimenawa()}</g>
</svg>`
