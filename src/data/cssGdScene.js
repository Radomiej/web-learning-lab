import { fullDocument } from './fullDocument.js';
import { gameUiFontFaceCss } from './gameUiTheme.js';

// Decorative artwork stays outside the learner's selectors and works offline.
const skyline = `<svg aria-hidden="true" viewBox="0 0 400 124" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#101833"/><stop offset="1" stop-color="#ac6772"/></linearGradient>
    <radialGradient id="halo"><stop stop-color="#ffce87" stop-opacity=".5"/><stop offset="1" stop-color="#ffce87" stop-opacity="0"/></radialGradient>
    <path id="pine" d="M0 0l-6 15h3l-6 10h4l-7 11h24L5 25h4L3 15h3Z"/>
  </defs>
  <path fill="url(#sky)" d="M0 0H400V124H0Z"/>
  <circle cx="238" cy="58" r="75" fill="url(#halo)"/><circle cx="238" cy="58" r="32" fill="#ffe1a3"/>
  <path fill="#ffeabb" d="M68 20l1 4 4 1-4 1-1 4-1-4-4-1 4-1ZM141 12v5h1v-5ZM327 32l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/>
  <path fill="#433758" d="M0 55L29 69 88 38 144 81 165 67 246 90 300 51 318 67 384 29 400 51V124H0Z"/>
  <path fill="#20213e" d="M0 48L89 85 120 67 176 95 264 90 309 70 336 87 400 53V124H0Z"/>
  <g fill="#0b1020">
    <path d="M0 76L90 106 133 102 172 80 172 61H169L178 41 187 61H184V68H192V40H189L200 14 211 40H208V62H217V54H214L223 35 232 54H229V83L272 104 317 98 400 71V124H0Z"/>
    ${[2,19,40,55,78,101,135,270,300,322,355,377,397].map(x => `<use href="#pine" transform="translate(${x} ${46 + Math.min(x,400-x)*.47 - x%17}) scale(1.6)"/>`).join('')}
  </g>
  <path stroke="#ffca70" stroke-width="2" d="M198 46v6m4-6v6m20 7v5m-44 2v5m21 0v9m4-9v9"/>
</svg>`;

const scene = `${gameUiFontFaceCss}
body { margin:0; background-color:#07090d; color:#d8d2c4; font:15px system-ui,sans-serif; }
body::before { content:""; background:center 43% / cover url("data:image/svg+xml,${encodeURIComponent(skyline)}"); display:block; width:100%; height:clamp(84px,27vh,144px); }
main { margin:auto; max-width:760px; padding:16px 14px 26px; text-align:center; }
main::before { content:"◆   K R Ó L E S T W O    A S T E R   ◆"; font:600 10px system-ui; color:#dbad6c; white-space:pre; }
h1 { margin:8px 0 14px; font-family:Cinzel,serif; font-size:clamp(25px,8vw,40px); line-height:1.14; color:#e8c76a; }
h2 { margin:0 0 10px; font-size:18px; }
p { margin:8px 0; }
.tagline, .hint, .loading { color:#bdb297; font-size:14px; }
.menu { display:flex; flex-wrap:wrap; gap:9px; justify-content:center; margin:18px auto; }
.menu a { border:1px solid #937336; border-radius:5px; font-weight:600; }
.inventory { max-width:360px; margin:16px auto; list-style:none; padding:0; color:#948d89; }
.item { display:flex; align-items:center; gap:14px; padding:10px 14px; background:#151c2d; margin:6px 0; border-radius:6px; font-size:17px; }
.item::before { content:"⚔"; font-size:24px; width:32px; }
.rare::before { content:"◈"; }
#legendary::before { content:"✦"; }
.quest,.panel,.feed { max-width:360px; margin:12px auto; text-align:left; border:1px solid #614f35; }
.quest,.feed { padding:18px; background:#151c2d; border-radius:8px; }
.reward { border-top:1px solid #614f35; padding-top:14px; font-size:13px; font-weight:700; letter-spacing:1px; }
.cards { display:flex; flex-wrap:wrap; justify-content:center; }
.card { border-radius:8px; background-image:linear-gradient(145deg,#dcab5321,transparent); }
.card::before { content:"☾"; font-size:25px; }
.card:nth-child(2)::before { content:"♨"; }
.card:last-child::before { content:"♞"; }
.card p,.card::before,.panel h2 { color:#e5b961; }
.card h2 { margin:6px 0; }
.stat { border-bottom:3px solid #ed7567; }
.stat + .stat { border-color:#64acf1; }
.badge { color:white; font-size:11px; font-weight:700; }
.btn { display:inline-block; padding:12px 24px; color:#fff2cf; background-color:#a03a2c; text-decoration:none; }
.btn:focus-visible { transform:translateY(-2px); }
.loading { margin:18px; }
`;

// These defaults expose the missing property. Student rules load last.
const faults = [
  '',
  'body { background-color:#cbc5be; color:#505665; } h1,.tagline { color:inherit; } .menu a { color:#af8bd2; padding:3px; }',
  '',
  'h1 { font-size:17px; } .desc { line-height:15px; }',
  '',
  '.panel::before { content:""; display:block; margin:-4px -6px 12px; height:7px; background:#ce9651; }',
  'a:hover { transform:translateY(-7px); }',
];

export function cssGdProject(order, task, rules) {
  const html = fullDocument(task.html, 'Kroniki Smoka');
  return { entry:'index.html', files:{
    'index.html':html.replace('href="styles.css">', 'href="scena.css">\n  <link rel="stylesheet" href="styles.css">'),
    'styles.css':rules,
    'scena.css':scene + faults[order],
    'script.js':'',
  }};
}
