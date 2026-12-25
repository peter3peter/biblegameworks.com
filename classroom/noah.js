window.SCENE_IMG = {"ark":[1386,619],"ark_door":[132,200],"bear":[720,462],"bg_land":[1600,900],"camel":[720,576],"chicken":[608,720],"cow":[720,510],"deer":[634,720],"dog":[720,534],"donkey":[720,657],"dove":[720,712],"dove_leaf":[720,618],"eagle":[720,582],"elephant":[720,517],"f_banana":[480,454],"f_bone":[480,190],"f_bug":[472,480],"f_carrot":[408,480],"f_fish":[480,205],"f_grain":[329,480],"f_hay":[480,338],"f_leaves":[480,330],"f_meat":[480,297],"fox":[720,500],"frog":[720,502],"giraffe":[440,720],"goat":[720,630],"h_desert":[480,320],"h_farm":[480,320],"h_forest":[480,320],"h_ice":[480,320],"h_pond":[480,320],"h_savanna":[480,320],"h_sea":[480,320],"horse":[720,567],"ice":[463,480],"light":[470,480],"lion":[720,500],"lioness":[720,451],"moon":[438,480],"mountain":[480,253],"mountain_top":[1200,313],"mouse":[720,449],"noah":[330,720],"penguin":[472,720],"rabbit":[632,720],"rainbow":[480,259],"raven":[720,626],"rhino":[720,431],"seabed":[480,320],"sheep":[720,557],"star":[480,468],"stone":[480,417],"tiger":[720,463],"wood":[480,236],"zebra":[720,610]};
// 挪亚方舟的场景和动画。图是 codex 画的（games/noah/img/*.webp，2026-12-23 用户定的这一版；art/convert.py 从草稿转来），
// 没有图的（日历、雨、水、彩虹、光）仍用 SVG 代码画；ART 里的画法也留着，图缺了就用它。造方舟 → 动物进方舟（每局随机几种动物、几种问法）→ 关门 → 四十天大雨 → 停在山上 → 鸽子 → 彩虹。
// engine/game.js 调用 window.SCENE：
//   SCENE.svg              整个场景（1600×900）
//   SCENE.icon(name)       选项卡上的小图
//   SCENE.plan(G)          排出这一局的回合（每次开始新的一局）
//   SCENE.prepare(i, R)    把场景摆成第 i 回合开始时的样子（不播动画；跳题、回上一题用）
//   SCENE.enter(r, i)      这一回合开场的动画（动物走进来）→ Promise
//   SCENE.result(r, n, right) 选了第 n 个之后的动画 → Promise
//   SCENE.finale()         结尾
// 上帝不画出来，只用光表现。动物脸朝右画，脚底在 (0,0)。
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const S = 'stroke="#2b2118" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  const leg = (x, top, h, w, fill, cls) => `<g class="leg ${cls}"><rect x="${x - w / 2}" y="${top}" width="${w}" height="${h}" rx="${w / 2.4}" fill="${fill}" ${S}/></g>`;
  const legs = (xs, top, h, w, fill) => xs.map((x, k) => leg(x, top, h, w, fill, k === 0 || k === 3 ? 'a' : 'b')).join('');
  const eye = (x, y, r = 4.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2b2118"/>`;
  const FRAME = '<rect x="-95" y="-122" width="190" height="122" rx="12" fill="none" stroke="#2b2118" stroke-width="5"/>';   // the picture cards of places
  const GROUND = (y, fill) => `<path d="M-95 ${y} Q0 ${y - 12} 95 ${y} V-12 Q95 0 83 0 H-83 Q-95 0 -95 -12 Z" fill="${fill}"/>`;

  // ---------------------------------------------------------------- animals and people
  const ART = {
    giraffe: { box: [-115, -375, 285, 385], draw: () =>
      legs([-48, -30, 34, 52], -135, 135, 15, '#f2c14e') +
      `<path d="M-74 -160 Q-92 -130 -96 -104" fill="none" stroke="#c47a2c" stroke-width="6"/><circle cx="-96" cy="-100" r="7" fill="#7a4a1c"/>` +
      `<g class="bob"><ellipse cx="0" cy="-152" rx="80" ry="42" fill="#f2c14e" ${S}/>` +
      [[-34, -162, 11], [-2, -138, 13], [28, -164, 10], [-52, -140, 8], [44, -140, 9], [8, -170, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c47a2c"/>`).join('') +
      `<polygon points="36,-178 64,-160 114,-300 92,-314" fill="#f2c14e" ${S}/><circle cx="72" cy="-222" r="8" fill="#c47a2c"/><circle cx="92" cy="-266" r="7" fill="#c47a2c"/>` +
      `<g class="head"><line x1="100" y1="-336" x2="96" y2="-360" stroke="#8a5a2b" stroke-width="7"/><line x1="114" y1="-336" x2="118" y2="-360" stroke="#8a5a2b" stroke-width="7"/>` +
      `<circle cx="96" cy="-362" r="7" fill="#8a5a2b"/><circle cx="118" cy="-362" r="7" fill="#8a5a2b"/><ellipse cx="88" cy="-330" rx="13" ry="6" fill="#f2c14e" ${S}/>` +
      `<ellipse cx="112" cy="-320" rx="36" ry="19" fill="#f2c14e" ${S}/><ellipse cx="140" cy="-314" rx="14" ry="12" fill="#e2a74a" ${S}/>${eye(114, -326)}</g></g>` },
    camel: { box: [-115, -255, 280, 265], draw: () =>
      legs([-46, -28, 36, 54], -112, 112, 14, '#d6a461') +
      `<path d="M-78 -132 Q-92 -110 -94 -94" fill="none" stroke="#a87a3c" stroke-width="6"/>` +
      `<g class="bob"><ellipse cx="-6" cy="-170" rx="40" ry="32" fill="#d6a461" ${S}/><ellipse cx="0" cy="-132" rx="82" ry="40" fill="#d6a461" ${S}/>` +
      `<polygon points="50,-150 74,-132 112,-202 92,-214" fill="#d6a461" ${S}/>` +
      `<g class="head"><ellipse cx="100" cy="-226" rx="7" ry="5" fill="#d6a461" ${S}/><ellipse cx="114" cy="-212" rx="28" ry="16" fill="#d6a461" ${S}/>` +
      `<ellipse cx="138" cy="-206" rx="11" ry="10" fill="#c48f4f" ${S}/>${eye(116, -217)}</g></g>` },
    penguin: { box: [-70, -140, 140, 148], draw: () =>
      `<g class="leg a"><ellipse cx="-12" cy="-4" rx="14" ry="6" fill="#f29b2b" ${S}/></g><g class="leg b"><ellipse cx="16" cy="-4" rx="14" ry="6" fill="#f29b2b" ${S}/></g>` +
      `<g class="bob waddle"><ellipse cx="0" cy="-64" rx="40" ry="62" fill="#23262e" ${S}/><ellipse cx="8" cy="-56" rx="27" ry="47" fill="#f6f5f0"/>` +
      `<ellipse cx="-34" cy="-62" rx="10" ry="30" fill="#23262e" ${S} transform="rotate(14 -34 -62)"/>` +
      `<g class="head"><circle cx="14" cy="-102" r="8" fill="#fff"/>${eye(16, -102, 4)}<polygon points="30,-100 52,-93 30,-86" fill="#f29b2b" ${S}/></g></g>` },
    lion: { box: [-140, -180, 290, 190], draw: () => cat({ mane: true }) },
    lioness: { box: [-140, -180, 290, 190], draw: () => cat({}) },
    tiger: { box: [-140, -180, 290, 190], draw: () => cat({ tiger: true }) },
    elephant: { box: [-130, -220, 310, 230], draw: () => elephant(1) },
    rhino: { box: [-120, -165, 280, 175], draw: () =>
      legs([-56, -36, 40, 60], -58, 58, 27, '#8d9096') +
      `<g class="bob"><path d="M-92 -96 Q-108 -80 -110 -64" fill="none" stroke="#6f7278" stroke-width="6"/><ellipse cx="0" cy="-92" rx="96" ry="50" fill="#8d9096" ${S}/>` +
      `<g class="head"><ellipse cx="84" cy="-124" rx="9" ry="15" fill="#8d9096" ${S}/><ellipse cx="104" cy="-94" rx="47" ry="33" fill="#979aa0" ${S}/>` +
      `<polygon points="128,-112 152,-156 146,-108" fill="#efe6d2" ${S}/><polygon points="112,-122 120,-140 124,-118" fill="#efe6d2" ${S}/>${eye(108, -104)}</g></g>` },
    mouse: { box: [-75, -65, 135, 72], draw: () =>
      legs([-14, -4, 10, 18], -12, 12, 7, '#8e949c') +
      `<g class="bob"><path d="M-28 -18 Q-58 -8 -64 -36" fill="none" stroke="#e79aa8" stroke-width="5"/><ellipse cx="0" cy="-24" rx="32" ry="19" fill="#a9afb7" ${S}/>` +
      `<g class="head"><circle cx="20" cy="-44" r="11" fill="#a9afb7" ${S}/><circle cx="20" cy="-44" r="5" fill="#f0b6c0"/>` +
      `<circle cx="32" cy="-30" r="13" fill="#a9afb7" ${S}/><circle cx="46" cy="-28" r="3.5" fill="#e79aa8"/>${eye(36, -33, 3)}</g></g>` },
    zebra: { box: [-115, -260, 285, 270], draw: () => horse('zebra') },
    horse: { box: [-115, -260, 285, 270], draw: () => horse('horse') },
    sheep: { box: [-75, -120, 165, 130], draw: () =>
      legs([-28, -12, 16, 32], -46, 46, 10, '#2b2b2b') +
      `<g class="bob">` + [[-30, -70, 24], [-8, -84, 26], [16, -80, 25], [34, -66, 20], [0, -58, 26], [-26, -54, 20]].map(([x, y, r]) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="#f6f3ea" ${S}/>`).join('') + [[-30, -70, 24], [-8, -84, 26], [16, -80, 25], [34, -66, 20], [0, -58, 26], [-26, -54, 20]].map(([x, y, r]) =>
        `<circle cx="${x}" cy="${y}" r="${r - 5}" fill="#f6f3ea"/>`).join('') +
      `<g class="head"><ellipse cx="40" cy="-92" rx="11" ry="5" fill="#2b2b2b"/><ellipse cx="54" cy="-80" rx="17" ry="21" fill="#2b2b2b" ${S}/><circle cx="60" cy="-85" r="3.5" fill="#fff"/></g></g>` },
    noah: { box: [-75, -215, 150, 225], draw: () =>
      legs([-11, 11], -34, 34, 13, '#6b4a2b') +
      `<line x1="44" y1="-205" x2="44" y2="0" stroke="#7a5230" stroke-width="9" stroke-linecap="round"/>` +
      `<g class="bob"><path d="M-32 -146 L-44 -26 L44 -26 L32 -146 Q0 -160 -32 -146 Z" fill="#c9a46a" ${S}/><rect x="-36" y="-92" width="72" height="12" fill="#8a5a2e"/>` +
      `<path d="M28 -140 Q48 -120 44 -100" fill="none" stroke="#c9a46a" stroke-width="16" stroke-linecap="round"/>` +
      `<g class="head"><circle cx="0" cy="-170" r="24" fill="#e9c39b" ${S}/><path d="M-22 -176 Q-24 -196 0 -198 Q24 -196 22 -176" fill="#f2efe8" ${S}/>` +
      `<path d="M-19 -164 Q0 -122 19 -164 Z" fill="#f2efe8" ${S}/>${eye(-8, -174, 3.5)}${eye(9, -174, 3.5)}</g></g>` },
    // things on the cards
    wood: { box: [-90, -90, 180, 120], draw: () => [0, 1, 2].map(k =>
      `<g transform="translate(0 ${-k * 30}) rotate(${(k - 1) * 4})"><rect x="-80" y="-24" width="160" height="26" rx="5" fill="${k % 2 ? '#a8723f' : '#94612f'}" ${S}/>` +
      `<path d="M-60 -12 H-10 M10 -8 H60" stroke="#6e4520" stroke-width="3"/></g>`).join('') },
    stone: { box: [-85, -110, 170, 120], draw: () =>
      `<path d="M-70 0 L-76 -60 L-40 -96 L36 -100 L74 -64 L70 0 Z" fill="#9aa0a6" ${S}/><path d="M-20 -96 L-6 -60 L-30 -30 M30 -40 L46 -10" fill="none" stroke="#6b7076" stroke-width="4"/>` },
    ice: { box: [-80, -125, 160, 135], draw: () =>
      `<rect x="-62" y="-110" width="124" height="104" rx="14" fill="#cdeefd" fill-opacity=".9" ${S}/><path d="M-40 -90 L-10 -90 M-40 -76 L-24 -76" stroke="#fff" stroke-width="7" stroke-linecap="round"/>` +
      `<path d="M30 -40 L44 -24" stroke="#8fcbe8" stroke-width="4"/>` },
    light: { box: [-100, -200, 200, 200], draw: () =>
      `<circle cx="0" cy="-100" r="80" fill="url(#glow)"/>` + Array.from({ length: 12 }, (_, k) => {
        const a = k * Math.PI / 6; return `<line x1="${Math.cos(a) * 46}" y1="${-100 + Math.sin(a) * 46}" x2="${Math.cos(a) * 86}" y2="${-100 + Math.sin(a) * 86}" stroke="#ffd86b" stroke-width="8" stroke-linecap="round"/>`;
      }).join('') + `<circle cx="0" cy="-100" r="38" fill="#fff6c9" stroke="#f2c14e" stroke-width="5"/>` },
    // the flood, the mountain, the birds, the sign
    cal7: { box: [-85, -158, 170, 162], draw: () => cal(7) },
    cal40: { box: [-85, -158, 170, 162], draw: () => cal(40) },
    cal100: { box: [-85, -158, 170, 162], draw: () => cal(100) },
    mountain: { box: [-105, -165, 210, 170], draw: () =>
      `<polygon points="-100,0 -6,-128 88,0" fill="#6f8c5b" ${S}/><polygon points="-30,-96 -6,-128 18,-96 6,-88 -6,-100 -18,-88" fill="#f4f4ee"/>` +
      `<path d="M-46 -150 L34 -150 L26 -132 Q-6 -126 -38 -132 Z" fill="#96642f" ${S}/><rect x="-26" y="-164" width="40" height="15" fill="#b5814a" stroke="#2b2118" stroke-width="4"/>` },
    desert: { box: [-100, -128, 200, 132], draw: () =>
      `<rect x="-95" y="-122" width="190" height="122" rx="12" fill="#ffe3a0"/><circle cx="50" cy="-84" r="24" fill="#f29b2b"/>` +
      `<path d="M-95 -18 Q-40 -72 12 -30 T95 -42 V0 H-95 Z" fill="#e8b45a" ${S}/>` },
    seabed: { box: [-100, -128, 200, 132], draw: () =>
      `<rect x="-95" y="-122" width="190" height="122" rx="12" fill="#2f6fb0"/><path d="M-62 0 Q-74 -40 -56 -74 M-40 0 Q-28 -44 -46 -84" fill="none" stroke="#4caf6a" stroke-width="9" stroke-linecap="round"/>` +
      `<g transform="translate(34 -64)"><ellipse rx="32" ry="17" fill="#f29b2b" ${S}/><polygon points="-30,0 -54,-15 -54,15" fill="#f29b2b" ${S}/>${eye(16, -4, 4)}</g>` +
      `<circle cx="62" cy="-104" r="7" fill="none" stroke="#cfe8ff" stroke-width="3"/><circle cx="48" cy="-112" r="4" fill="none" stroke="#cfe8ff" stroke-width="3"/>` },
    raven: { box: [-90, -125, 180, 130], draw: () => bird('#2a2a33', '#3d3d4a', '#2a2a33', '#5a5a66') },
    dove: { box: [-90, -125, 200, 130], draw: () => bird('#f7f7f2', '#e3e3dc', '#f7f7f2', '#f29b2b',
      `<g class="leaf" opacity="0"><path d="M72 -56 q20 -16 38 -4 q-18 16 -38 4 Z" fill="#5fa83c" stroke="#2b2118" stroke-width="3"/><path d="M72 -56 l34 -2" stroke="#2b2118" stroke-width="2"/></g>`) },
    eagle: { box: [-90, -125, 180, 130], draw: () => bird('#7a4a22', '#5e3818', '#f6f3ea', '#f2c14e') },
    rainbow: { box: [-108, -108, 216, 112], draw: () => ['#e2483d', '#f39a2b', '#f4d03f', '#5fb04a', '#3a86d6', '#7b4fc0'].map((c, k) => {
      const r = 96 - k * 13; return `<path d="M${-r} 0 A${r} ${r} 0 0 1 ${r} 0" fill="none" stroke="${c}" stroke-width="13"/>`; }).join('') },
    star: { box: [-85, -165, 170, 170], draw: () => `<polygon points="${starPoints(0, -80, 76, 32)}" fill="#ffd86b" ${S}/>` },
    // a crescent: the outer circle (0,-80) r70 less the circle (32,-96) r62; the two meet at (1.5,-150) and (56.9,-39.2)
    moon: { box: [-80, -165, 150, 170], draw: () => `<path d="M1.5 -150 A70 70 0 1 0 56.9 -39.2 A62 62 0 0 1 1.5 -150 Z" fill="#ffe9a8" ${S}/>` },    // ---- more animals for the animal questions (each game draws a few of them)
    lion_m: { box: [-140, -180, 290, 190], draw: () => cat({ mane: true }) },
    donkey: { box: [-115, -285, 285, 295], size: .88, draw: () => horse('donkey') },
    bear: { box: [-115, -170, 275, 180], draw: () =>
      legs([-52, -32, 34, 54], -62, 62, 28, '#8a5a34') +
      `<g class="bob"><circle cx="-84" cy="-96" r="11" fill="#8a5a34" ${S}/><ellipse cx="0" cy="-88" rx="88" ry="52" fill="#8a5a34" ${S}/>` +
      `<g class="head"><circle cx="74" cy="-150" r="13" fill="#8a5a34" ${S}/><circle cx="112" cy="-150" r="13" fill="#8a5a34" ${S}/><circle cx="74" cy="-150" r="6" fill="#5e3b1f"/><circle cx="112" cy="-150" r="6" fill="#5e3b1f"/>` +
      `<circle cx="92" cy="-116" r="38" fill="#94623a" ${S}/><ellipse cx="122" cy="-104" rx="20" ry="15" fill="#d2a679" ${S}/><circle cx="136" cy="-108" r="6.5" fill="#2b2118"/>${eye(102, -124)}</g></g>` },
    cow: { box: [-115, -195, 270, 205], draw: () =>
      legs([-52, -34, 34, 52], -84, 84, 17, '#f6f3ea') +
      `<path d="M-80 -124 Q-96 -100 -94 -70" fill="none" stroke="#2b2118" stroke-width="5"/><circle cx="-94" cy="-66" r="8" fill="#2b2118"/>` +
      `<g class="bob"><ellipse cx="0" cy="-116" rx="86" ry="44" fill="#f6f3ea" ${S}/>` +
      `<ellipse cx="-34" cy="-126" rx="24" ry="17" fill="#2b2b2b"/><ellipse cx="20" cy="-104" rx="18" ry="12" fill="#2b2b2b"/><ellipse cx="44" cy="-138" rx="12" ry="9" fill="#2b2b2b"/>` +
      `<ellipse cx="-8" cy="-74" rx="17" ry="9" fill="#f3b2b8" ${S}/>` +
      `<g class="head"><path d="M84 -160 q-10 -18 4 -24 M112 -162 q10 -18 -4 -24" fill="none" stroke="#2b2118" stroke-width="15" stroke-linecap="round"/>` +
      `<path d="M84 -160 q-10 -18 4 -24 M112 -162 q10 -18 -4 -24" fill="none" stroke="#efe6d2" stroke-width="8" stroke-linecap="round"/>` +
      `<ellipse cx="70" cy="-146" rx="16" ry="8" fill="#f6f3ea" ${S}/><ellipse cx="98" cy="-136" rx="30" ry="32" fill="#f6f3ea" ${S}/>` +
      `<ellipse cx="110" cy="-108" rx="27" ry="18" fill="#f3b2b8" ${S}/><circle cx="102" cy="-108" r="3.5" fill="#2b2118"/><circle cx="120" cy="-108" r="3.5" fill="#2b2118"/>${eye(104, -142)}</g></g>` },
    goat: { box: [-85, -195, 195, 205], draw: () =>
      legs([-36, -20, 22, 38], -56, 56, 12, '#e9e2d4') +
      `<g class="bob"><path d="M-58 -98 l-12 -20" stroke="#2b2118" stroke-width="13" stroke-linecap="round"/><path d="M-58 -98 l-12 -20" stroke="#e9e2d4" stroke-width="6" stroke-linecap="round"/>` +
      `<ellipse cx="0" cy="-84" rx="66" ry="34" fill="#e9e2d4" ${S}/><polygon points="36,-100 58,-90 76,-140 58,-148" fill="#e9e2d4" ${S}/>` +
      `<g class="head"><path d="M60 -160 Q52 -190 30 -186" fill="none" stroke="#2b2118" stroke-width="14" stroke-linecap="round"/><path d="M60 -160 Q52 -190 30 -186" fill="none" stroke="#a8977a" stroke-width="7" stroke-linecap="round"/>` +
      `<ellipse cx="50" cy="-148" rx="16" ry="7" fill="#e9e2d4" ${S}/><ellipse cx="78" cy="-150" rx="24" ry="17" fill="#e9e2d4" ${S}/>` +
      `<polygon points="82,-136 96,-136 90,-112" fill="#e9e2d4" ${S}/>${eye(80, -156)}<circle cx="99" cy="-146" r="3" fill="#2b2118"/></g></g>` },
    deer: { box: [-90, -285, 230, 295], draw: () =>
      legs([-44, -28, 30, 46], -100, 100, 11, '#b8763c') +
      `<g class="bob"><ellipse cx="-64" cy="-130" rx="11" ry="8" fill="#fff" ${S}/><ellipse cx="0" cy="-120" rx="68" ry="32" fill="#b8763c" ${S}/>` +
      [[-30, -130], [-8, -136], [14, -128], [-18, -114], [6, -112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#f6efe2"/>`).join('') +
      `<polygon points="38,-134 60,-120 92,-186 74,-196" fill="#b8763c" ${S}/>` +
      `<g class="head"><path d="M84 -212 L74 -258 M78 -236 L60 -250 M76 -248 L86 -272 M98 -210 L112 -254 M108 -238 L126 -252 M110 -248 L104 -274" fill="none" stroke="#7a4a22" stroke-width="7" stroke-linecap="round"/>` +
      `<ellipse cx="72" cy="-202" rx="14" ry="6" fill="#b8763c" ${S}/><ellipse cx="100" cy="-196" rx="28" ry="15" fill="#b8763c" ${S}/>` +
      `<circle cx="126" cy="-192" r="5" fill="#2b2118"/>${eye(100, -202)}</g></g>` },
    rabbit: { box: [-65, -175, 135, 180], size: 1.3, draw: () =>
      `<g class="leg b"><ellipse cx="-12" cy="-6" rx="22" ry="8" fill="#e8e4de" ${S}/></g><g class="leg a"><ellipse cx="16" cy="-6" rx="14" ry="7" fill="#e8e4de" ${S}/></g>` +
      `<g class="bob"><circle cx="-42" cy="-46" r="13" fill="#fff" ${S}/><ellipse cx="0" cy="-42" rx="42" ry="34" fill="#e8e4de" ${S}/>` +
      `<g class="head"><g transform="rotate(-12 24 -128)"><ellipse cx="24" cy="-128" rx="10" ry="34" fill="#e8e4de" ${S}/><ellipse cx="24" cy="-128" rx="4" ry="24" fill="#f3b2b8"/></g>` +
      `<g transform="rotate(10 46 -126)"><ellipse cx="46" cy="-126" rx="10" ry="34" fill="#e8e4de" ${S}/><ellipse cx="46" cy="-126" rx="4" ry="24" fill="#f3b2b8"/></g>` +
      `<circle cx="38" cy="-80" r="26" fill="#e8e4de" ${S}/><circle cx="62" cy="-76" r="4.5" fill="#e79aa8"/>${eye(46, -86)}</g></g>` },
    frog: { box: [-70, -105, 140, 110], size: 1.5, draw: () =>
      `<g class="leg a"><ellipse cx="-30" cy="-12" rx="26" ry="13" fill="#5aa83a" ${S}/></g><g class="leg b"><ellipse cx="30" cy="-6" rx="13" ry="7" fill="#5aa83a" ${S}/></g>` +
      `<g class="bob"><ellipse cx="0" cy="-36" rx="50" ry="32" fill="#6cbf4a" ${S}/><ellipse cx="8" cy="-26" rx="30" ry="16" fill="#d5ecb0"/>` +
      `<g class="head"><circle cx="14" cy="-68" r="15" fill="#6cbf4a" ${S}/><circle cx="42" cy="-66" r="15" fill="#6cbf4a" ${S}/>` +
      `<circle cx="16" cy="-70" r="8" fill="#fff"/><circle cx="44" cy="-68" r="8" fill="#fff"/>${eye(18, -70, 4)}${eye(46, -68, 4)}` +
      `<path d="M30 -46 Q44 -38 52 -48" fill="none" stroke="#2b2118" stroke-width="4" stroke-linecap="round"/></g></g>` },
    dog: { box: [-100, -165, 240, 175], draw: () =>
      legs([-40, -24, 28, 44], -62, 62, 15, '#c98d4f') +
      `<path d="M-58 -94 Q-84 -110 -78 -140" fill="none" stroke="#2b2118" stroke-width="15" stroke-linecap="round"/><path d="M-58 -94 Q-84 -110 -78 -140" fill="none" stroke="#c98d4f" stroke-width="8" stroke-linecap="round"/>` +
      `<g class="bob"><ellipse cx="0" cy="-84" rx="66" ry="32" fill="#c98d4f" ${S}/>` +
      `<g class="head"><circle cx="76" cy="-120" r="31" fill="#c98d4f" ${S}/><ellipse cx="104" cy="-108" rx="22" ry="15" fill="#e8c49a" ${S}/><circle cx="124" cy="-112" r="7.5" fill="#2b2118"/>` +
      `<ellipse cx="58" cy="-114" rx="13" ry="25" fill="#8a5a30" ${S} transform="rotate(16 58 -114)"/>${eye(86, -128)}` +
      `<path d="M98 -94 q6 14 14 2" fill="#e79aa8" stroke="#2b2118" stroke-width="3"/></g></g>` },
    fox: { box: [-150, -175, 290, 185], draw: () =>
      legs([-40, -24, 28, 44], -54, 54, 11, '#3a2a20') +
      `<g transform="rotate(24 -80 -84)"><ellipse cx="-96" cy="-84" rx="46" ry="19" fill="#e8792b" ${S}/><ellipse cx="-130" cy="-84" rx="13" ry="12" fill="#fff"/></g>` +
      `<g class="bob"><ellipse cx="0" cy="-74" rx="62" ry="28" fill="#e8792b" ${S}/><ellipse cx="22" cy="-62" rx="30" ry="12" fill="#fbe9d6"/>` +
      `<g class="head"><polygon points="58,-124 66,-164 84,-132" fill="#e8792b" ${S}/><polygon points="82,-130 98,-166 106,-126" fill="#e8792b" ${S}/>` +
      `<path d="M48 -110 Q62 -140 96 -130 Q118 -116 134 -98 Q108 -84 70 -88 Q50 -94 48 -110 Z" fill="#e8792b" ${S}/>` +
      `<path d="M74 -90 Q104 -88 132 -98 Q106 -78 74 -90 Z" fill="#fbe9d6"/><circle cx="133" cy="-99" r="6" fill="#2b2118"/>${eye(90, -114)}</g></g>` },
    chicken: { box: [-75, -140, 145, 145], size: 1.3, draw: () =>
      leg(-10, -26, 26, 6, '#f2a33a', 'a') + leg(10, -26, 26, 6, '#f2a33a', 'b') +
      `<g class="bob"><polygon points="-30,-70 -64,-108 -58,-52" fill="#f6f3ea" ${S}/><ellipse cx="0" cy="-58" rx="42" ry="34" fill="#f6f3ea" ${S}/>` +
      `<path d="M-32 -66 Q-4 -84 20 -62 Q2 -38 -32 -50 Z" fill="#e2dccb" ${S}/><path d="M-20 -58 Q-2 -62 10 -56" fill="none" stroke="#2b2118" stroke-width="3"/>` +
      `<g class="head"><circle cx="28" cy="-118" r="8" fill="#e2483d"/><circle cx="38" cy="-121" r="8" fill="#e2483d"/><circle cx="47" cy="-117" r="7" fill="#e2483d"/>` +
      `<circle cx="36" cy="-96" r="20" fill="#f6f3ea" ${S}/><polygon points="54,-100 70,-94 54,-88" fill="#f29b2b" ${S}/><ellipse cx="52" cy="-80" rx="5" ry="8" fill="#e2483d"/>${eye(40, -100, 3.8)}</g></g>` },
    // ---- food to take on the ark (6:21)
    f_meat: { box: [-85, -110, 170, 115], draw: () =>
      `<path d="M-10 -40 L44 -70" stroke="#2b2118" stroke-width="22" stroke-linecap="round"/><path d="M-10 -40 L44 -70" stroke="#f6f0e0" stroke-width="12" stroke-linecap="round"/>` +
      `<circle cx="46" cy="-82" r="11" fill="#f6f0e0" ${S}/><circle cx="57" cy="-64" r="11" fill="#f6f0e0" ${S}/>` +
      `<ellipse cx="-30" cy="-36" rx="48" ry="32" fill="#b5532e" ${S} transform="rotate(-22 -30 -36)"/><path d="M-58 -40 q20 -16 40 -14" fill="none" stroke="#e0855c" stroke-width="6" stroke-linecap="round"/>` },
    f_leaves: { box: [-85, -150, 175, 155], draw: () =>
      `<path d="M-60 -6 Q0 -40 60 -100" fill="none" stroke="#7a4a22" stroke-width="7" stroke-linecap="round"/>` +
      [[-34, -22, -40], [-6, -42, 30], [14, -58, -36], [36, -76, 34], [56, -98, -4]].map(([x, y, r]) =>
        `<ellipse cx="${x}" cy="${y - 18}" rx="14" ry="26" fill="#5fa83c" stroke="#2b2118" stroke-width="4" transform="rotate(${r} ${x} ${y})"/>`).join('') },
    f_hay: { box: [-90, -110, 180, 115], draw: () =>
      `<rect x="-78" y="-92" width="156" height="88" rx="12" fill="#e8c55a" ${S}/>` +
      [-60, -38, -16, 6, 28, 50].map(x => `<path d="M${x} -84 l8 70" stroke="#c49a2e" stroke-width="4"/>`).join('') +
      `<rect x="-76" y="-56" width="152" height="12" fill="#8a5a2e"/><path d="M-66 -94 l-8 -10 M-40 -94 l-4 -12 M20 -94 l6 -12 M60 -94 l10 -8" stroke="#c49a2e" stroke-width="5" stroke-linecap="round"/>` },
    f_fish: { box: [-90, -80, 180, 85], draw: () =>
      `<g transform="translate(10 -38)"><polygon points="-48,0 -84,-24 -84,24" fill="#5b9bd5" ${S}/><ellipse rx="54" ry="27" fill="#5b9bd5" ${S}/>` +
      `<path d="M-6 -24 q10 24 0 48" fill="none" stroke="#2b2118" stroke-width="3"/>${eye(30, -6, 5)}</g>` },
    f_carrot: { box: [-80, -135, 160, 140], draw: () =>
      `<g transform="rotate(-20 16 -50)"><path d="M10 -88 q-14 -30 -34 -30 M14 -90 q0 -30 14 -34 M18 -88 q20 -22 40 -18" fill="none" stroke="#4caf50" stroke-width="9" stroke-linecap="round"/>` +
      `<polygon points="-10,-90 42,-86 10,-4" fill="#f08a24" ${S}/><path d="M2 -70 h14 M6 -50 h12 M8 -30 h8" stroke="#c4661a" stroke-width="4"/></g>` },
    f_bug: { box: [-75, -100, 150, 105], draw: () =>
      `<path d="M-30 -20 l-16 14 M0 -16 l0 16 M30 -20 l16 14" stroke="#2b2118" stroke-width="5" stroke-linecap="round"/>` +
      `<ellipse cx="0" cy="-40" rx="40" ry="26" fill="#3d3d4a" ${S}/><ellipse cx="-14" cy="-64" rx="24" ry="14" fill="#cfe8ff" fill-opacity=".85" ${S} transform="rotate(-20 -14 -64)"/>` +
      `<ellipse cx="14" cy="-66" rx="24" ry="14" fill="#cfe8ff" fill-opacity=".85" ${S} transform="rotate(20 14 -66)"/><circle cx="42" cy="-42" r="15" fill="#3d3d4a" ${S}/>` +
      `<circle cx="47" cy="-46" r="5.5" fill="#fff"/>${eye(48, -46, 2.6)}` },
    f_bone: { box: [-90, -80, 180, 85], draw: () =>
      `<g transform="translate(0 -36) rotate(-14)">` + [[-58, -12], [-58, 12], [58, -12], [58, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="#f6f0e0" ${S}/>`).join('') +
      `<rect x="-56" y="-11" width="112" height="22" fill="#f6f0e0" ${S}/><rect x="-58" y="-8" width="116" height="16" fill="#f6f0e0"/></g>` },
    f_grain: { box: [-80, -140, 160, 145], draw: () =>
      [-24, 0, 24].map((dx, k) => `<g transform="translate(${dx} 0) rotate(${(k - 1) * 14})"><path d="M0 0 V-74" stroke="#a8823a" stroke-width="5"/>` +
        [0, 1, 2, 3, 4].map(j => { const x = j % 2 ? 7 : -7, y = -78 - j * 10; return `<ellipse cx="${x}" cy="${y}" rx="7" ry="11" fill="#e8c55a" stroke="#2b2118" stroke-width="3" transform="rotate(${j % 2 ? 24 : -24} ${x} ${y})"/>`; }).join('') +
        '</g>').join('') },
    f_banana: { box: [-85, -115, 170, 120], draw: () =>
      [-18, 0, 18].map(r => `<path d="M-50 -76 Q-40 -8 50 -14 Q-12 -30 -36 -82 Z" fill="#f6d33c" ${S} transform="rotate(${r} -44 -80)"/>`).join('') +
      `<rect x="-52" y="-100" width="14" height="22" rx="4" fill="#7a5a2e" stroke="#2b2118" stroke-width="4"/>` },
    // ---- where they live
    h_savanna: { box: [-100, -128, 200, 132], draw: () =>
      `<rect x="-95" y="-122" width="190" height="122" rx="12" fill="#ffe7a6"/><circle cx="-54" cy="-88" r="18" fill="#f29b2b"/>` + GROUND(-34, '#d9c25a') +
      `<path d="M30 -32 L26 -74" stroke="#6e4520" stroke-width="7"/><ellipse cx="26" cy="-80" rx="50" ry="14" fill="#5f8f3a" ${S}/>` + FRAME },
    h_desert: { box: [-100, -128, 200, 132], draw: () => ART.desert.draw() + FRAME },
    h_forest: { box: [-100, -128, 200, 132], draw: () =>
      `<rect x="-95" y="-122" width="190" height="122" rx="12" fill="#d7efff"/>` + GROUND(-30, '#7cb85a') +
      [[-52, -22, 1], [6, -26, 1.25], [58, -20, .95]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-14" width="10" height="16" fill="#6e4520"/>` +
        `<polygon points="-26,-12 0,-46 26,-12" fill="#2f7a3a" ${S}/><polygon points="-20,-34 0,-68 20,-34" fill="#2f7a3a" ${S}/></g>`).join('') + FRAME },
    h_ice: { box: [-100, -128, 200, 132], draw: () =>
      `<rect x="-95" y="-122" width="190" height="122" rx="12" fill="#bfe3f7"/>` +
      `<path d="M-95 -34 L-46 -34 L-24 -70 L4 -34 L95 -34 V-12 Q95 0 83 0 H-83 Q-95 0 -95 -12 Z" fill="#f4fbff" stroke="#2b2118" stroke-width="4" stroke-linejoin="round"/>` +
      `<polygon points="30,-34 54,-90 78,-34" fill="#e6f6ff" stroke="#2b2118" stroke-width="4" stroke-linejoin="round"/>` +
      [[-62, -94], [-8, -104], [76, -104], [-60, -56]].map(([x, y]) => `<path d="M${x - 9} ${y} h18 M${x} ${y - 9} v18 M${x - 6} ${y - 6} l12 12 M${x + 6} ${y - 6} l-12 12" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`).join('') + FRAME },
    h_pond: { box: [-100, -128, 200, 132], draw: () =>
      `<rect x="-95" y="-122" width="190" height="122" rx="12" fill="#d7efff"/>` + GROUND(-50, '#7cb85a') +
      `<ellipse cx="6" cy="-26" rx="70" ry="18" fill="#3b7cc2" stroke="#2b2118" stroke-width="4"/><ellipse cx="-16" cy="-28" rx="15" ry="5" fill="#5fa83c"/><ellipse cx="30" cy="-21" rx="12" ry="4" fill="#5fa83c"/>` +
      `<path d="M-76 -40 v-52 M-66 -40 v-40 M76 -40 v-48" stroke="#4c8a34" stroke-width="5" stroke-linecap="round"/>` +
      `<ellipse cx="-76" cy="-94" rx="5" ry="13" fill="#7a4a22"/><ellipse cx="76" cy="-90" rx="5" ry="13" fill="#7a4a22"/>` + FRAME },
    h_farm: { box: [-100, -128, 200, 132], draw: () =>
      `<rect x="-95" y="-122" width="190" height="122" rx="12" fill="#d7efff"/>` + GROUND(-30, '#8cc46d') +
      `<rect x="-62" y="-80" width="72" height="58" fill="#c8453a" ${S}/><polygon points="-72,-78 -26,-110 20,-78" fill="#8a2f28" ${S}/>` +
      `<rect x="-40" y="-58" width="28" height="36" fill="#f6f0e0" stroke="#2b2118" stroke-width="4"/><path d="M-40 -58 l28 36 M-12 -58 l-28 36" stroke="#2b2118" stroke-width="3"/>` +
      `<path d="M28 -48 H88 M28 -34 H88" stroke="#fff" stroke-width="5"/>` + [32, 52, 72, 88].map(x => `<path d="M${x} -56 V-20" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`).join('') + FRAME },
    h_sea: { box: [-100, -128, 200, 132], draw: () =>
      `<rect x="-95" y="-122" width="190" height="122" rx="12" fill="#d7efff"/>` +
      `<path d="M-95 -72 q24 -12 48 0 t48 0 t48 0 t46 0 V-12 Q95 0 83 0 H-83 Q-95 0 -95 -12 Z" fill="#3b7cc2"/>` +
      `<path d="M-78 -42 q20 -10 40 0 M2 -28 q20 -10 40 0 M36 -54 q20 -10 40 0" fill="none" stroke="#9cc9f0" stroke-width="5" stroke-linecap="round"/>` + FRAME },
  };

  function cal(n) {
    return `<rect x="-72" y="-142" width="144" height="138" rx="14" fill="#fffdf6" ${S}/><rect x="-72" y="-142" width="144" height="38" rx="12" fill="#e2483d" ${S}/>` +
      `<circle cx="-36" cy="-142" r="7" fill="#2b2118"/><circle cx="36" cy="-142" r="7" fill="#2b2118"/>` +
      `<text x="0" y="-30" text-anchor="middle" font-size="${n > 99 ? 58 : 72}" font-weight="900" fill="#2b2118" font-family="sans-serif">${n}</text>`;
  }
  function starPoints(cx, cy, R, r) {
    return Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? r : R; return `${(cx + Math.cos(a) * d).toFixed(1)},${(cy + Math.sin(a) * d).toFixed(1)}`; }).join(' ');
  }
  function bird(body, wing, head, beak, extra = '') {   // faces right, flies at y≈-45; the wing flaps while .flying
    return `<g class="bob"><polygon points="-38,-46 -82,-62 -78,-28" fill="${body}" ${S}/><ellipse cx="0" cy="-44" rx="48" ry="22" fill="${body}" ${S}/>` +
      `<g class="wing"><path d="M-16 -54 Q-34 -114 20 -100 Q14 -74 16 -52 Z" fill="${wing}" ${S}/></g>` +
      `<g class="head"><circle cx="42" cy="-58" r="18" fill="${head}" ${S}/><polygon points="56,-63 80,-56 56,-49" fill="${beak}" ${S}/>${eye(47, -62, 3.6)}${extra}</g></g>`;
  }

  function cat({ mane = false, tiger = false }) {
    const fur = tiger ? '#f08a24' : '#e3a740', face = tiger ? '#f39a3c' : '#e8b04f';
    const stripes = tiger ? [-52, -28, -4, 20, 44].map(x => `<path d="M${x} -118 q8 18 0 36" fill="none" stroke="#2b2118" stroke-width="7"/>`).join('') : '';
    return legs([-55, -36, 40, 58], -72, 72, 19, fur) +
      `<path d="M-78 -92 Q-122 -104 -120 -62" fill="none" stroke="${fur}" stroke-width="9" stroke-linecap="round"/>` +
      (tiger ? '' : `<circle cx="-120" cy="-58" r="10" fill="#a5521b"/>`) +
      `<g class="bob"><ellipse cx="0" cy="-84" rx="82" ry="40" fill="${fur}" ${S}/>${stripes}` +
      `<g class="head">` + (mane ? `<circle cx="84" cy="-114" r="54" fill="#a5521b" ${S}/>` + Array.from({ length: 10 }, (_, k) => {
        const a = k * Math.PI / 5; return `<circle cx="${84 + Math.cos(a) * 52}" cy="${-114 + Math.sin(a) * 52}" r="14" fill="#a5521b"/>`;
      }).join('') : '') +
      `<circle cx="74" cy="-138" r="10" fill="${face}" ${S}/><circle cx="106" cy="-140" r="10" fill="${face}" ${S}/><circle cx="90" cy="-110" r="32" fill="${face}" ${S}/>` +
      (tiger ? `<path d="M74 -132 l10 8 M104 -134 l-8 8 M90 -140 v10" stroke="#2b2118" stroke-width="5"/>` : '') +
      `<ellipse cx="110" cy="-99" rx="17" ry="13" fill="${tiger ? '#fff' : '#f3d39a'}" ${S}/><circle cx="122" cy="-104" r="5.5" fill="#6b3a1a"/>${eye(98, -118)}</g></g>`;
  }
  function elephant(s) {
    return `<g transform="scale(${s})">` + legs([-62, -36, 46, 72], -78, 78, 31, '#9aa3ad') +
      `<g class="bob"><path d="M-98 -124 Q-114 -100 -112 -80" fill="none" stroke="#7d858f" stroke-width="7"/><ellipse cx="0" cy="-122" rx="102" ry="70" fill="#9aa3ad" ${S}/>` +
      `<g class="head"><circle cx="106" cy="-142" r="52" fill="#a3acb6" ${S}/>` +
      `<path d="M138 -122 Q160 -80 150 -36 L168 -34 Q176 -84 152 -134 Z" fill="#a3acb6" ${S}/><path d="M128 -110 Q150 -100 160 -116" fill="none" stroke="#fffdf4" stroke-width="9" stroke-linecap="round"/>` +
      `<ellipse cx="80" cy="-140" rx="36" ry="50" fill="#8b939c" ${S}/>${eye(122, -152, 5)}</g></g></g>`;
  }
  function horse(kind) {
    const zebra = kind === 'zebra', donkey = kind === 'donkey';
    const fur = zebra ? '#fbfbf7' : donkey ? '#a39d96' : '#9b6232', dark = zebra ? '#222' : donkey ? '#55504b' : '#4a2c16';
    const ears = donkey ? `<ellipse cx="90" cy="-248" rx="9" ry="27" fill="${fur}" ${S} transform="rotate(-16 90 -248)"/><ellipse cx="104" cy="-246" rx="9" ry="27" fill="${fur}" ${S} transform="rotate(8 104 -246)"/>`
      : `<polygon points="90,-226 96,-248 104,-226" fill="${fur}" ${S}/>`;
    const stripes = zebra ? [-52, -34, -16, 2, 20, 38].map(x => `<path d="M${x} -158 q-7 20 0 40" fill="none" stroke="#222" stroke-width="8"/>`).join('') +
      `<path d="M62 -150 l18 -6 M72 -170 l18 -6 M82 -190 l16 -6" stroke="#222" stroke-width="7"/>` : '';
    const legStripes = zebra ? [-50, -32, 38, 56].map(x => `<path d="M${x - 7} -70 h14 M${x - 7} -46 h14" stroke="#222" stroke-width="6"/>`).join('') : '';
    return legs([-50, -32, 38, 56], -106, 106, 15, fur) + legStripes +
      `<path d="M-78 -128 Q-98 -100 -96 -72" fill="none" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>` +
      `<g class="bob"><ellipse cx="0" cy="-124" rx="80" ry="40" fill="${fur}" ${S}/>${stripes}` +
      `<polygon points="46,-142 72,-128 104,-206 80,-218" fill="${fur}" ${S}/>${zebra ? `<path d="M64 -150 l18 -6 M74 -172 l18 -6 M84 -194 l16 -6" stroke="#222" stroke-width="7"/>` : ''}` +
      `<path d="M50 -150 Q66 -190 82 -222" fill="none" stroke="${dark}" stroke-width="12" stroke-linecap="round"/>` +
      `<g class="head">${ears}<ellipse cx="108" cy="-212" rx="31" ry="17" fill="${fur}" ${S}/>` +
      `<ellipse cx="132" cy="-204" rx="13" ry="12" fill="${zebra ? '#333' : donkey ? '#e6e1da' : '#7a4a22'}" ${S}/>${eye(108, -216)}</g></g>`;
  }

  // ---------------------------------------------------------------- pictures
  // The codex drafts (2026-12-23), as games/noah/img/<name>.webp; tools/build.py writes their sizes into window.SCENE_IMG.
  // A picture takes the place of the drawing: as big as fits in the drawing's box, centred, standing on y = 0, facing right.
  // Whatever has no picture (the calendars) is still drawn here.
  const IMGDIR = '/img/classroom/noah/', IMG = window.SCENE_IMG || {};
  const ALIAS = { lion_m: 'lion', desert: 'h_desert' };
  const pic = name => { const n = ALIAS[name] || name; return IMG[n] ? n : null; };
  const ROUND = new Set(['h_savanna', 'h_desert', 'h_forest', 'h_ice', 'h_pond', 'h_farm', 'h_sea', 'seabed']);   // pictures of places: rounded corners
  function rect(name, file = pic(name)) {
    const [iw, ih] = IMG[file], [bx, by, bw] = ART[name].box, bh = -by;
    const k = Math.min(bw / iw, bh / ih), w = iw * k, h = ih * k;
    return [bx + (bw - w) / 2, -h + 2, w, h];
  }
  function image(name, file = pic(name)) {
    const [x, y, w, h] = rect(name, file);
    return `<image href="${IMGDIR}${file}.webp" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="none"` +
      (ROUND.has(file) ? ' style="clip-path: inset(0 round 7%)"' : '') + '/>';
  }
  // where the head is on each picture (share of its width and height, facing right): the food goes there, the thought bubble starts there
  // (checked on the redrawn pictures of 2026-12-25)
  const HEAD = { lion: [.86, .25], lioness: [.88, .2], elephant: [.84, .3], giraffe: [.86, .08], camel: [.88, .1], penguin: [.7, .15],
    zebra: [.9, .22], horse: [.9, .2], sheep: [.86, .25], bear: [.9, .25], cow: [.9, .25], donkey: [.9, .3], goat: [.88, .24],
    deer: [.84, .34], rabbit: [.86, .45], frog: [.8, .22], dog: [.9, .2], fox: [.9, .3], chicken: [.85, .2], noah: [.52, .12] };

  const draw = name => pic(name) ? `<g class="bob"><g class="sprite">${image(name)}</g></g>` : ART[name].draw();
  const ICON = name => {
    if (pic(name)) { const [x, y, w, h] = rect(name); return `<svg viewBox="${x} ${y} ${w} ${h}" aria-hidden="true">${image(name)}</svg>`; }
    const [x, y, w, h] = ART[name].box; return `<svg viewBox="${x} ${y} ${w} ${h}" aria-hidden="true">${SCENE_DEFS}${draw(name)}</svg>`;
  };
  Object.keys(IMG).forEach(n => { const i = new Image(); i.src = `${IMGDIR}${n}.webp`; });    // load them all before the class needs them

  // ---------------------------------------------------------------- the scene
  const SCENE_DEFS = `<defs><radialGradient id="glow"><stop offset="0" stop-color="#fffbe0" stop-opacity="1"/><stop offset="1" stop-color="#ffe58a" stop-opacity="0"/></radialGradient></defs>`;
  // the ark picture in the scene; its door (cut out as ark_door by art/convert.py) and the six windows, in the picture's pixels,
  // measured on the redrawn ark of 2026-12-25 (1386×619): measure again when the ark picture changes
  const [AW, AH] = IMG.ark, ARK = { x: 885, y: 395, k: .5, w: AW * .5, h: AH * .5, bottom: Math.round(395 + AH * .5) };
  const WINS = [330, 476, 621, 763, 908, 1053], PANE = { y: 205, w: 54, h: 63 }, HINGE = 282;
  const DOOR = { x: 1058, y: 690 };      // where the animals go in and come out, in the scene (under the door)
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">` + [[0, 0, 60], [60, -24, 70], [130, 0, 58], [70, 24, 56], [-50, 18, 44], [180, 22, 44]].map(([cx, cy, r]) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}"/>`).join('') + '</g>';
  const RAINBOW = ['#e2483d', '#f39a2b', '#f4d03f', '#5fb04a', '#3a86d6', '#7b4fc0'];
  const svg = `<svg id="world" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc4ef"/><stop offset="1" stop-color="#e2f4ff"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#fffbe0" stop-opacity="1"/><stop offset="1" stop-color="#ffe58a" stop-opacity="0"/></radialGradient>
<radialGradient id="winglow"><stop offset="0" stop-color="#fff1b0" stop-opacity=".9"/><stop offset="1" stop-color="#ffd56b" stop-opacity="0"/></radialGradient>
<linearGradient id="beamg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe6" stop-opacity="0"/><stop offset=".5" stop-color="#fffbe6" stop-opacity=".75"/><stop offset="1" stop-color="#fff3b0" stop-opacity=".9"/></linearGradient>
<clipPath id="arkclip"><rect id="arkcut" x="${ARK.x - 40}" y="0" width="${ARK.w + 80}" height="1000"/></clipPath>
<linearGradient id="fadeup" gradientUnits="userSpaceOnUse" x1="0" y1="470" x2="0" y2="560"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
<mask id="behindhills"><rect width="1600" height="900" fill="url(#fadeup)"/></mask></defs>
<image href="${IMGDIR}bg_land.webp" width="1600" height="900" preserveAspectRatio="xMidYMid slice"/>
<g id="sun"><circle cx="1380" cy="130" r="110" fill="url(#glow)"/><circle cx="1380" cy="130" r="58" fill="#ffe27a"/></g>
<g id="rainbow" opacity=".9" mask="url(#behindhills)">${RAINBOW.map((c, k) => { const r = 700 - k * 30; return `<path class="arc" d="M${800 - r} 860 A${r} ${r} 0 0 1 ${800 + r} 860" fill="none" stroke="${c}" stroke-width="30"/>`; }).join('')}</g>
<g id="hills"></g>
<g id="clouds" fill="#dfe5ec">${cloud(80, 120, 1.2)}${cloud(520, 80, 1)}${cloud(900, 150, 1.3)}${cloud(1300, 90, 1.1)}${cloud(300, 220, .9)}${cloud(1150, 230, .8)}</g>
<rect id="gloom" width="1600" height="900" fill="#1e2640" opacity="0"/>
<g id="mountain" opacity="0"><image href="${IMGDIR}mountain_top.webp" x="${ARK.x + ARK.w / 2 - 560}" y="${ARK.bottom - 18}" width="1120" height="${1120 * IMG.mountain_top[1] / IMG.mountain_top[0]}"/></g>
<g id="land"></g>
<g id="arkpos"><g id="ark">
 <g id="arkghost" opacity=".3" style="filter: grayscale(1) brightness(1.2)"><image href="${IMGDIR}ark.webp" x="${ARK.x}" y="${ARK.y}" width="${ARK.w}" height="${ARK.h}"/></g>
 <g id="arkbuilt" clip-path="url(#arkclip)"><g transform="translate(${ARK.x} ${ARK.y}) scale(${ARK.k})">
  <image href="${IMGDIR}ark.webp" width="${AW}" height="${AH}"/>
  ${WINS.map(c => `<g class="win"><circle cx="${c}" cy="${PANE.y + PANE.h / 2}" r="66" fill="url(#winglow)" class="halo"/><rect x="${c - PANE.w / 2}" y="${PANE.y}" width="${PANE.w}" height="${PANE.h}" rx="4" fill="transparent" class="pane"/></g>`).join('')}
  <path id="doorway" d="M285 600 V472 A61 61 0 0 1 407 472 V600 Z" fill="#26150a"/>
  <g id="door"><image href="${IMGDIR}ark_door.webp" x="280" y="405" width="${IMG.ark_door[0]}" height="${IMG.ark_door[1]}"/></g>
 </g></g>
 <g id="ramp"></g>
</g></g>
<g id="actors"></g>
<g id="front"></g>
<g id="water" transform="translate(0 1000)"><g class="waves">
 <path d="M-400 0 ${'q100 -26 200 0 t200 0 '.repeat(12)}V1000 H-400 Z" fill="#3b7cc2" fill-opacity=".94" stroke="#1f5a99" stroke-width="5"/>
 <path d="M-300 34 ${'q100 -16 200 0 t200 0 '.repeat(12)}" fill="none" stroke="#9cc9f0" stroke-width="6" opacity=".6"/></g></g>
<polygon id="beam" points="1202,-40 1342,-40 1114,692 1000,692" fill="url(#beamg)" opacity="0"/>
<g id="rain" opacity="0">${Array.from({ length: 110 }, (_, k) => {
  const x = (k * 151) % 1640 - 20, d = ((k * 37) % 100) / 100;
  return `<line x1="${x}" y1="-40" x2="${x - 10}" y2="0" stroke="#d7e8ff" stroke-width="4" stroke-linecap="round" style="animation-delay:-${d}s"/>`;
}).join('')}</g>
<g id="days" opacity="0"><rect x="90" y="226" width="400" height="136" rx="22" fill="#f7e7c1" stroke="#4e3218" stroke-width="8"/>
 <text id="daytext" x="290" y="318" text-anchor="middle" font-size="74" font-weight="900" fill="#4e3218"></text></g>
<g id="fx"></g>
</svg>`;

  // ---------------------------------------------------------------- moving things
  const $ = id => document.getElementById(id);
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function tween(ms, f, e = ease) {
    return new Promise(done => {
      const t0 = performance.now();
      const step = now => { const t = Math.min(1, (now - t0) / ms); f(e(t)); t < 1 ? requestAnimationFrame(step) : done(); };
      requestAnimationFrame(step);
    });
  }
  const lerp = (a, b, t) => a + (b - a) * t;
  class Actor {
    constructor(name, x, y = 694, s = .9, dir = 1, layer = 'actors') {
      this.name = name; this.x = x; this.y = y; this.s = s; this.dir = dir; this.o = 1;
      this.el = document.createElementNS(NS, 'g'); this.el.setAttribute('class', 'actor');
      this.el.innerHTML = `<g class="flip">${draw(name)}</g>`;
      $(layer).appendChild(this.el); this.place();
    }
    place() {
      this.el.setAttribute('transform', `translate(${this.x} ${this.y}) scale(${this.s})`);
      this.el.firstChild.setAttribute('transform', `scale(${this.dir} 1)`); this.el.setAttribute('opacity', this.o);
    }
    face(dir) { this.dir = dir; this.place(); }
    top() { return this.y - this.el.firstChild.getBBox().height * this.s; }
    async walk(x, y = this.y, ms = 1200, s = this.s, o = this.o) {
      const [x0, y0, s0, o0] = [this.x, this.y, this.s, this.o];
      if (x !== x0) this.face(x > x0 ? 1 : -1);
      this.el.classList.add('walking');
      await tween(ms, t => { this.x = lerp(x0, x, t); this.y = lerp(y0, y, t); this.s = lerp(s0, s, t); this.o = lerp(o0, o, t); this.place(); }, t => t);
      this.el.classList.remove('walking');
    }
    async fly(points, ms) {         // through the points, with a gentle rise and fall on each stretch
      this.el.classList.add('flying');
      for (const [x, y] of points) {
        const [x0, y0] = [this.x, this.y]; this.face(x >= x0 ? 1 : -1);
        await tween(ms / points.length, t => { this.x = lerp(x0, x, t); this.y = lerp(y0, y, t) - Math.sin(t * Math.PI) * 34; this.place(); }, t => t);
      }
      this.el.classList.remove('flying');
    }
    async act(cls, ms) { this.el.classList.add(cls); await wait(ms); this.el.classList.remove(cls); }
    async hop(h, ms) { const y0 = this.y; await tween(ms, t => { this.y = y0 - Math.sin(t * Math.PI) * h; this.place(); }, t => t); this.y = y0; this.place(); }
    head() {                        // the middle of the head, in the scene
      const h = this.el.querySelector('.head');
      let cx, cy;
      if (h) { const b = h.getBBox(); cx = b.x + b.width / 2; cy = b.y + b.height / 2; }
      else { const b = this.el.querySelector('image').getBBox(), [fx, fy] = HEAD[this.name] || [.85, .22]; cx = b.x + b.width * fx; cy = b.y + b.height * fy; }
      return [this.x + this.dir * cx * this.s, this.y + cy * this.s];
    }
    remove() { this.el.remove(); }
  }
  function pop(text, x, y, color = '#e2483d') {         // a heart, a note or a question mark that rises and fades
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = text === '?' ? `<circle r="34" fill="#fff" stroke="#2b2118" stroke-width="5"/><text y="16" text-anchor="middle" font-size="48" font-weight="900" fill="#2b2118" font-family="sans-serif">?</text>`
      : text === '♪' ? `<g fill="${color}" stroke="#2b2118" stroke-width="3.5"><ellipse cx="-8" cy="12" rx="13" ry="10" transform="rotate(-20 -8 12)"/><rect x="2" y="-32" width="7" height="44"/><path d="M9 -32 q20 4 22 22 q-8 -9 -22 -9 Z"/></g>`
      : `<path d="M0 14 C-34 -10 -22 -40 0 -24 C22 -40 34 -10 0 14 Z" fill="${color}" stroke="#2b2118" stroke-width="4"/>`;
    $('fx').appendChild(g);
    return tween(1100, t => { g.setAttribute('transform', `translate(${x} ${y - t * 60}) scale(${Math.min(1, t * 4)})`); g.setAttribute('opacity', t < .7 ? 1 : 1 - (t - .7) / .3); }).then(() => g.remove());
  }
  function thing(markup) { const g = document.createElementNS(NS, 'g'); g.innerHTML = markup; $('fx').appendChild(g); return g; }
  function bubbles(x, y) {
    for (let k = 0; k < 9; k++) {
      const g = thing(`<circle r="${6 + (k % 3) * 4}" fill="none" stroke="#dff0ff" stroke-width="4"/>`), dx = (k - 4) * 26;
      wait(k * 90).then(() => tween(900, t => { g.setAttribute('transform', `translate(${x + dx + Math.sin(t * 9 + k) * 8} ${y - t * 230})`); g.setAttribute('opacity', 1 - t); }, t => t)).then(() => g.remove());
    }
  }
  const sfx = (name, ...a) => window.SFX && window.SFX[name] && window.SFX[name](...a);

  // ---------------------------------------------------------------- state of the world
  let clouds = 0, noah = null, first = null, second = null, out = [], lying = [], rounds = [];
  function setClouds(p, ms = 900) {
    const from = clouds; clouds = Math.max(0, Math.min(1, p));
    return tween(ms, t => {
      const v = lerp(from, clouds, t);
      $('clouds').setAttribute('transform', `translate(${lerp(-260, 60, v)} ${lerp(-40, 30, v)})`);
      $('clouds').setAttribute('fill', `rgb(${lerp(223, 96, v)},${lerp(229, 104, v)},${lerp(236, 122, v)})`);
      $('gloom').setAttribute('opacity', v * .38); $('sun').setAttribute('opacity', 1 - v * .8);
      $('clouds').setAttribute('opacity', Math.min(1, v * 2.5));     // the background has its own fair-weather clouds; these are the storm
    });
  }
  const show = (id, on) => $(id).setAttribute('opacity', typeof on === 'number' ? on : on ? 1 : 0);
  function doorOpen(s) {      // 1 shut; below 0 swung open to the left (the hinge is the door's left edge)
    $('door').setAttribute('transform', `translate(${HINGE} 0) scale(${s} 1) translate(${-HINGE} 0)`); show('doorway', s < .98);
  }
  function built(p) {        // 0 only the faint outline of the ark, 1 built; in between it rises from the keel
    $('arkcut').setAttribute('y', ARK.bottom - (ARK.bottom - ARK.y + 8) * p); show('arkghost', p < 1 ? .3 : 0);
  }
  function windows(n) { document.querySelectorAll('#ark .win').forEach((w, k) => w.classList.toggle('lit', k < n)); }
  function rain(on) { $('rain').classList.toggle('on', on); show('rain', on); }
  // ark when floating / resting on the mountain; water high (over every hill: the highest of the redrawn background is at y 394) / gone down
  const FLOAT = -262, REST = -90, HIGH = 385, LOW = 700;
  function mountainAt(y) { $('mountain').setAttribute('transform', `translate(0 ${y})`); }
  function setWater(y) { $('water').setAttribute('transform', `translate(0 ${y})`); }
  function arkAt(y, r = 0) { $('arkpos').setAttribute('transform', `translate(0 ${y}) rotate(${r} 1250 600)`); }
  function floating(on) { $('ark').classList.toggle('floating', on); }
  function rainbowAt(p) {
    document.querySelectorAll('#rainbow .arc').forEach(a => { const L = a.getTotalLength(); a.style.strokeDasharray = L; a.style.strokeDashoffset = L * (1 - p); });
  }
  function days(text) { $('daytext').textContent = text; show('days', !!text); }

  // ---------------------------------------------------------------- this game's rounds
  // The story rounds come in order. In the 'animals' place, `count` animals from the bank, each with one kind of question it has:
  // find its mate (pair), what to take for it to eat (food, 6:21) or where it lives (home). An animal is in a game once, and is
  // then never a wrong choice in another round. The choices are shuffled (not the days of rain).
  // ?seed=7 plays the same game again; ?a=lion-pair,frog-food asks for those animals and questions (to check them).
  function plan(G) {
    const q = new URLSearchParams(location.search), W = G.words, B = G.bank;
    let s = +q.get('seed') || 0;
    const rand = s ? () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296 : Math.random;
    const mix = list => { const a = [...list]; for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(rand() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
    // {a} the name (Chinese, Japanese); {one} "the lion", {many} "the lions", {bare} the plural as the mention needs it
    const form = (k, a) => (W[k] && W[k][a]) || null;
    const say = (t, a) => t.replace('{a}', W.names[a]).replace('{one}', form('one', a) || W.names[a])
      .replace('{many}', form('many', a) || form('one', a) || W.names[a]).replace('{bare}', form('bare', a) || form('many', a) || W.names[a]);
    const TYPES = ['pair', 'food', 'home'], EXTRA = ['mouse', 'rhino', 'tiger', 'penguin', 'sheep', 'frog', 'camel'];
    const out = [];
    for (const r of G.rounds) {
      if (r.kind !== 'animals') {
        if (r.keep) { out.push(r); continue; }
        const order = mix(r.icons.map((_, k) => k));
        out.push(Object.assign({}, r, { icons: order.map(k => r.icons[k]), options: order.map(k => r.options[k]), answer: order.indexOf(r.answer) }));
        continue;
      }
      const asked = (q.get('a') || '').split(',').map(x => x.split('-')).filter(([a]) => B[a]).slice(0, r.count);
      const chosen = asked.concat(mix(Object.keys(B).filter(a => !asked.some(([b]) => b === a))).slice(0, r.count - asked.length).map(a => [a]));
      const inGame = new Set(chosen.map(([a]) => a)), wants = mix(TYPES.concat(mix(TYPES)));
      chosen.forEach(([a, want], k) => {
        const b = B[a], has = TYPES.filter(t => t === 'pair' || b[t]);
        const type = has.includes(want) ? want : has.includes(wants[k]) ? wants[k] : mix(has)[0];
        let right, wrong, prefix = '', names = W.names;
        if (type === 'pair') {
          const free = d => d !== a && !inGame.has(d);
          right = b.mate; wrong = mix(b.decoys.filter(free)).concat(mix(EXTRA.filter(d => free(d) && !b.decoys.includes(d)))).slice(0, 2);
        } else {
          right = b[type][0]; wrong = mix(b[type][1]).slice(0, 2);
          prefix = type === 'food' ? 'f_' : 'h_'; names = type === 'food' ? W.foods : W.homes;
        }
        const all = [right].concat(wrong), order = mix([0, 1, 2]);
        out.push({ kind: 'animal', type, animal: a, mate: b.mate, answer: order.indexOf(0),
          icons: order.map(n => prefix + all[n]), options: order.map(n => names[all[n]]),
          q: say(W.ask[type === 'pair' && b.sexed ? 'pair_sexed' : type], a),
          verse: b.verse || G.typeVerse[type], lead: b.verse ? say(W.mention, a) : '' });
      });
    }
    return out;
  }

  const actor = (name, x, s, y = 694, dir = 1, layer = 'actors') => new Actor(name, x, y, s * (ART[name].size || 1), dir, layer);

  const SCENE = {
    svg, icon: ICON, plan,
    prepare(i, R) {      // the world at the start of round i, without animation
      clear(); rounds = R;
      const r = R[i] || {}, k = r.kind, at = kind => R.findIndex(x => x.kind === kind);
      const door = at('door'), flood = k === 'mountain' || k === 'dove', after = door >= 0 && i > door;
      built(i > 0 || k !== 'build' ? 1 : 0);
      windows(after ? 99 : R.slice(0, i).filter(x => x.kind === 'animal').length);   // a window lights up for each pair
      doorOpen(after ? 1 : -0.85);
      show('hills', !flood); show('land', !flood); show('mountain', flood || k === 'rainbow');
      setWater(k === 'mountain' ? HIGH : k === 'dove' ? LOW : 1000); mountainAt(flood ? REST : 0);
      arkAt(k === 'mountain' ? FLOAT : k === 'dove' ? REST : 0); floating(k === 'mountain');
      rain(k === 'rain'); sfx('rain', k === 'rain');
      rainbowAt(0); show('beam', 0); days('');
      $('sun').removeAttribute('transform'); $('arkghost').setAttribute('transform', '');
      const sky = { rain: 1, mountain: .72, dove: .5, rainbow: .38 }[k];
      setClouds(sky !== undefined ? sky : Math.min(.85, i / Math.max(1, door) * .85), 1);
      if (!after) { noah = new Actor('noah', 735, 694, .9, -1, 'front'); if (k === 'build') noah.face(1); }
    },
    async enter(r) {
      if (r.kind === 'animal') {
        first = actor(r.animal, -260, .9);
        if (r.type === 'pair') await first.walk(470, 694, 1500);
        else { second = actor(r.mate, -500, .86); await Promise.all([first.walk(470, 694, 1500), second.walk(250, 694, 1500)]); }
        await first.act('nod', 650);
      }
      else if (r.kind === 'door') { noah.face(1); await noah.act('nod', 600); }
      else if (r.kind === 'build') await noah.act('nod', 500);
      else if (r.kind === 'rainbow') await comeOut();
      else await wait(400);
    },
    async result(r, name, right) {
      if (r.kind === 'animal') return ({ pair, food: feed, home: dream })[r.type](name, right, r);
      return ({ build, door, rain: flood, mountain, dove: birds, rainbow: sign })[r.kind](name, right, r);
    },
    async finale() { rainbowAt(1); show('sun', 1); await setClouds(0, 600); },   // the ending sits under the rainbow
    stop() { sfx('rain', false); },
  };

  function clear() {
    $('actors').innerHTML = ''; $('front').innerHTML = ''; $('fx').innerHTML = ''; lying.forEach(e => e.remove()); lying = [];
    first = null; second = null; noah = null; out = []; sfx('rain', false);
  }

  // ---- 6:14 build the ark
  async function build(name, right) {
    if (name === 'stone') {
      const g = thing(draw('stone')); lying.push(g);
      await tween(700, t => g.setAttribute('transform', `translate(1220 ${lerp(-140, 512, t * t)})`), t => t);
      sfx('thud'); const f = $('arkghost');
      await tween(500, t => f.setAttribute('transform', `translate(${Math.sin(t * 30) * 10 * (1 - t)} 0)`), t => t);
      await tween(900, t => g.setAttribute('transform', `translate(${lerp(1220, 860, t)} ${lerp(462, 640, t)}) rotate(${-t * 160}) translate(0 50)`));
      sfx('thud', .5);
      return setClouds(clouds + .08);
    }
    if (name === 'ice') {
      const g = thing(draw('ice')); lying.push(g);
      await tween(1000, t => g.setAttribute('transform', `translate(${lerp(-150, 960, t)} 690)`));
      sfx('drip'); await wait(300);
      await tween(1300, t => g.setAttribute('transform', `translate(960 690) scale(${1 + t * .6} ${1 - t * .9})`));
      return setClouds(clouds + .08);
    }
    for (let k = 1; k <= 6; k++) {                // six planks fly in, and the ark rises a sixth each time
      const g = thing(draw('wood')), y = ARK.bottom - (k - .5) * ARK.h / 6;
      await tween(420, t => g.setAttribute('transform', `translate(${lerp(-160, ARK.x + ARK.w / 2, t)} ${lerp(560, y, t) - Math.sin(t * Math.PI) * 120}) scale(.45)`));
      g.remove(); sfx('hammer');
      await tween(200, t => built((k - 1 + t) / 6));
    }
    doorOpen(-0.85); windows(0);
    sfx('chime'); await noah.act('nod', 600);
  }

  // ---- the animals: two ways to be glad and two ways to be sad, one of each at random every time
  async function cheer(list) {
    if (Math.random() < .5) {                    // hop, hop, hearts
      for (let k = 0; k < 2; k++) { sfx('hop'); await Promise.all(list.map((a, j) => wait(j * 90).then(() => a.hop(70, 380)))); }
      sfx('chime'); list.forEach(a => pop('♥', a.x, a.top() - 30));
      await Promise.all(list.map(a => a.act('nod', 600)));
    } else {                                     // a little dance: turn about four times, notes in the air
      sfx('tune');
      list.forEach((a, j) => { pop('♪', a.x - 50, a.top() - 10, '#3a86d6'); wait(420 + j * 150).then(() => pop('♪', a.x + 40, a.top() - 40, '#7b4fc0')); });
      for (let k = 0; k < 4; k++) { list.forEach(a => a.face(-a.dir)); await Promise.all(list.map(a => a.hop(28, 240))); }
      sparkle(list[0].x, list[0].top() - 20); if (list[1]) sparkle(list[1].x, list[1].top() - 20);
      await wait(500);
    }
  }
  async function sulk(list) {
    if (Math.random() < .5) {                    // shake the head, a question mark
      sfx('boing'); pop('?', list[0].x, list[0].top() - 40);
      await Promise.all(list.map(a => a.act('shake', 1100)));
    } else {                                     // a small rain cloud over the head, droop
      sfx('sad');
      const a = list[0], x = a.x + a.dir * 30, y = a.top() - 70;
      const g = thing(`<g fill="#7d8597" stroke="#2b2118" stroke-width="4"><circle cx="-34" cy="0" r="26"/><circle cx="4" cy="-14" r="32"/><circle cx="40" cy="0" r="24"/></g>` +
        `<rect x="-58" y="-6" width="120" height="30" rx="15" fill="#7d8597"/><path d="M-58 20 H62" stroke="#2b2118" stroke-width="4"/>` +
        [-36, -10, 16, 42].map(dx => `<line class="drop" x1="${dx}" y1="34" x2="${dx - 4}" y2="50" stroke="#5b9bd5" stroke-width="5" stroke-linecap="round"/>`).join(''));
      const drops = [...g.querySelectorAll('.drop')];
      await Promise.all([...list.map(b => b.act('droop', 1600)), tween(1600, t => {
        g.setAttribute('transform', `translate(${x} ${y}) scale(${Math.min(1, t * 6)})`); g.setAttribute('opacity', t < .85 ? 1 : (1 - t) / .15);
        drops.forEach((d, k) => d.setAttribute('transform', `translate(0 ${((t * 4 + k * .27) % 1) * 46})`));
      }, t => t)]);
      g.remove();
    }
  }
  function sparkle(x, y) {
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3, g = thing(`<polygon points="${starPoints(0, 0, 16, 7)}" fill="#ffd86b" stroke="#2b2118" stroke-width="3"/>`);
      tween(700, t => { g.setAttribute('transform', `translate(${x + Math.cos(a) * 70 * t} ${y + Math.sin(a) * 70 * t}) scale(${1 - t * .6})`); g.setAttribute('opacity', 1 - t * t); }).then(() => g.remove());
    }
  }
  async function board(a, b) {                    // the two of them walk up the ramp and in
    const go = async (x, delay) => { await wait(delay); await x.walk(860, 694, 900 + (x === b ? 500 : 0)); await x.walk(DOOR.x, DOOR.y, 900, x.s * .6, 0); x.remove(); };
    await Promise.all([go(a, 0), go(b, 250)]);
    windows(document.querySelectorAll('#ark .win.lit').length + 1); sfx('ding');
  }

  // ---- 6:19, 7:9 two of every kind
  async function pair(name, right) {
    const mate = actor(name, -260, .86); first.face(1);
    await mate.walk(250, 694, 1300);
    if (!right) {
      first.face(-1); await sulk([first, mate]);
      await mate.walk(-280, 694, 1100); mate.remove(); first.face(1);
      return setClouds(clouds + .06);
    }
    await cheer([first, mate]); return board(first, mate);
  }
  // ---- 6:21 take every kind of food: it shows up big over the animal (so the whole room sees it), then floats to its mouth
  async function feed(name, right) {
    const a = first, [hx, hy] = a.head(), g = thing(draw(name)), mx = hx + 30, my = hy + 36;
    const sx = Math.min(1150, hx + 80), sy = Math.max(240, hy - 180);
    sfx('pop');
    await tween(380, t => g.setAttribute('transform', `translate(${sx} ${sy}) scale(${t < .8 ? t * 1.1 : .88 - (t - .8) * .15})`));
    await wait(450);
    await tween(650, t => g.setAttribute('transform', `translate(${lerp(sx, mx, t)} ${lerp(sy, my, t)}) scale(${lerp(.85, .5, t)})`));
    if (right) {
      sfx('munch');
      await Promise.all([a.act('munch', 1000), tween(1000, t => g.setAttribute('transform', `translate(${mx} ${my}) scale(${.5 * (1 - t)})`))]);
      g.remove(); await cheer([a, second]); return board(a, second);
    }
    await a.act('nod', 400);
    await tween(500, t => g.setAttribute('transform', `translate(${mx - t * 50} ${lerp(my, 694, t * t)}) rotate(${-t * 90}) scale(.5)`), t => t);
    sfx('thud', .4); lying.push(g);
    await sulk([a, second]);
    await tween(400, t => g.setAttribute('opacity', 1 - t));
    return setClouds(clouds + .06);
  }
  // ---- where they live: a thought bubble over the animals shows the place (above them, away from Noah, so it is theirs)
  async function dream(name, right) {
    const a = first, [hx, hy] = a.head(), cx = 330, cy = Math.max(215, Math.min(300, Math.min(a.top(), second.top()) - 165));
    const g = thing([.15, .42, .7].map((t, k) => `<circle class="dot" cx="${lerp(hx, cx + 95, t)}" cy="${lerp(hy - 40, cy + 105, t)}" r="${8 + k * 6}" fill="#fff" stroke="#2b2118" stroke-width="4" opacity="0"/>`).join('') +
      `<g class="bub" transform="translate(${cx} ${cy}) scale(0)"><circle r="135" fill="#fff" stroke="#2b2118" stroke-width="6"/><g transform="scale(1.18) translate(0 62)">${draw(name)}</g></g>`);
    const dots = [...g.querySelectorAll('.dot')], bub = g.querySelector('.bub');
    for (const d of dots) { d.setAttribute('opacity', 1); await wait(140); }
    sfx('pop'); await tween(420, t => bub.setAttribute('transform', `translate(${cx} ${cy}) scale(${t < .8 ? t * 1.3 : 1.04 - (t - .8) * .2})`));
    await wait(500);
    await (right ? cheer([a, second]) : sulk([a, second]));
    await tween(400, t => g.setAttribute('opacity', 1 - t)); g.remove();
    if (right) return board(a, second);
    return setClouds(clouds + .06);
  }

  // ---- 7:16 the LORD shut him in
  async function door(name, right) {
    if (!right) {
      await noah.walk(860, 694, 700); await noah.walk(DOOR.x - 70, DOOR.y, 700, noah.s * .92);
      for (let k = 0; k < 2; k++) { await tween(260, t => doorOpen(-0.85 + Math.sin(t * Math.PI) * .25)); sfx('thud', .3); }
      await noah.act('shake', 900); await noah.walk(860, 694, 600, .9); await noah.walk(735, 694, 500); noah.face(1);
      return;
    }
    await noah.walk(860, 694, 700);
    await noah.walk(DOOR.x, DOOR.y, 900, .55, 0); noah.remove(); noah = null;
    sfx('shine'); await tween(700, t => show('beam', t));
    await tween(900, t => doorOpen(lerp(-0.85, 1, t)));
    sfx('thunk'); windows(99);
    await tween(700, t => show('beam', 1 - t));
    rain(true); sfx('rain', true); await setClouds(1, 1400);
  }

  // ---- 7:12, 7:17 forty days of rain; the water lifts the ark
  async function flood(name, right, r) {
    const say = n => r.unit.replace('{n}', n), count = (to, ms) => tween(ms, t => days(say(Math.round(t * to))), t => t);
    if (!right) {
      const to = name === 'cal7' ? 7 : 100;
      await count(to, to === 7 ? 1300 : 2400);
      sfx('boing'); pop('?', 290, 190);
      await tween(500, t => $('days').setAttribute('transform', `translate(${Math.sin(t * 30) * 12 * (1 - t)} 0)`), t => t);
      await wait(500); days(''); return;
    }
    await Promise.all([count(40, 4200), tween(4200, t => {
      setWater(lerp(1000, HIGH, t)); arkAt(FLOAT * Math.max(0, (t - .45) / .55));
      show('land', 1 - Math.min(1, t * 1.6)); show('hills', 1 - t);
    }, t => t)]);
    floating(true); sfx('chime');
    await tween(1200, t => show('rain', 1 - t)); rain(false); sfx('rain', false);
    await setClouds(.72, 1200);
  }

  // ---- 8:4 the ark came to rest on the mountains
  async function mountain(name, right) {
    if (name === 'desert') {
      const sun = $('sun'); sfx('boing');
      await tween(800, t => sun.setAttribute('transform', `translate(1380 130) scale(${1 + t * 1.4}) translate(-1380 -130)`));
      show('sun', 1);
      await tween(700, t => arkAt(FLOAT, Math.sin(t * 6 * Math.PI) * 3), t => t);
      pop('?', 1250, 200);
      await tween(700, t => sun.setAttribute('transform', `translate(1380 130) scale(${2.4 - t * 1.4}) translate(-1380 -130)`));
      show('sun', 1 - clouds * .8); return;
    }
    if (name === 'seabed') {
      floating(false); sfx('boing');
      await tween(1000, t => arkAt(lerp(FLOAT, 130, t)));
      bubbles(1250, 560); await wait(800);
      await tween(800, t => arkAt(lerp(130, FLOAT, t)));
      floating(true); pop('?', 1250, 200); return;
    }
    floating(false); sfx('chime');
    show('mountain', 1); mountainAt(REST);
    await Promise.all([tween(3200, t => setWater(lerp(HIGH, LOW, t))), tween(2800, t => arkAt(lerp(FLOAT, REST, t)))]);
    sfx('thunk'); await setClouds(.6, 800);
  }

  // ---- 8:7, 8:11 the raven flew back and forth; the dove came back with an olive leaf
  async function birds(name, right) {
    const roof = ARK.y + 14 + REST, b = new Actor(name, ARK.x + ARK.w / 2, roof, .8, -1, 'fx');
    if (name === 'raven') {
      await b.fly([[760, 220], [1080, 150], [420, 250], [900, 190], [1250, roof]], 3600);
      pop('?', 1250, roof - 90); await b.act('shake', 900); b.remove(); return;
    }
    if (name === 'eagle') { await b.fly([[760, 130], [-220, -60]], 1800); pop('?', 620, 230); await wait(700); b.remove(); return; }
    await b.fly([[640, 210], [-220, 250]], 1700); await wait(500);
    if (pic('dove')) b.el.querySelector('.sprite').innerHTML = image('dove', 'dove_leaf'); else b.el.querySelector('.leaf').setAttribute('opacity', 1);
    await b.fly([[560, 190], [1250, roof]], 2000);
    sfx('chime'); pop('♥', 1250, roof - 80); await b.act('nod', 700);
  }

  // ---- 8:16–19 out of the ark: this game's animals, two by two; 9:13 the rainbow
  async function comeOut() {
    sfx('thunk'); await tween(800, t => doorOpen(lerp(1, -0.85, t)));
    // where each pair stands: one row for up to four pairs; more stand in two rows, every other pair further back on the hill
    const pairs = rounds.filter(x => x.kind === 'animal'), two = pairs.length > 4;
    const spot = k => {
      if (!two) return { x: 160 + k * 145, y: 672, s: .66 };
      const back = k % 2 === 1, j = Math.floor(k / 2);
      return back ? { x: 100 + j * 190, y: 620, s: .56 } : { x: 190 + j * 190, y: 684, s: .66 };
    };
    const at = pairs.map((_, k) => spot(k)), order = pairs.map((_, k) => k).sort((a, b) => at[a].y - at[b].y);   // the back row first, so it is drawn behind
    const make = (name, s) => { const a = actor(name, DOOR.x, s * .7, DOOR.y, -1); a.o = 0; a.place(); return a; };
    const mates = [], firsts = [];
    order.forEach(k => { mates[k] = make(pairs[k].mate, at[k].s * .85); });
    order.forEach(k => { firsts[k] = make(pairs[k].animal, at[k].s); });
    noah = new Actor('noah', DOOR.x, DOOR.y, .5, -1, 'front'); noah.o = 0; noah.place();
    const walkOut = async (a, x, y, delay) => {
      await wait(delay); const s = a.s / .7;
      await a.walk(860, 694, 800, s, 1); await a.walk(x, y, 900); a.face(1);
    };
    const n = (async () => { await wait(pairs.length * 300 + 200); await noah.walk(860, 694, 900, .9, 1); await noah.walk(740, 694, 500); noah.face(-1); })();
    await Promise.all(pairs.map((p, k) => Promise.all([walkOut(firsts[k], at[k].x, at[k].y, k * 300), walkOut(mates[k], at[k].x - 60 * at[k].s / .66, at[k].y - 12, k * 300 + 150)])));
    await n;
    out = firsts.concat(mates);
  }
  async function sign(name, right) {
    if (name === 'star') {
      const g = thing(`<polygon points="${starPoints(0, 0, 54, 23)}" fill="#ffd86b" stroke="#2b2118" stroke-width="5"/>`);
      await tween(700, t => g.setAttribute('transform', `translate(560 200) scale(${t}) rotate(${t * 40})`));
      await tween(700, t => g.setAttribute('opacity', 1 - t));
      g.remove(); pop('?', 560, 170); return;
    }
    if (name === 'moon') {
      const g = thing(draw('moon'));
      await tween(1500, t => g.setAttribute('transform', `translate(${lerp(1480, 1180, t)} ${lerp(760, 300, t)}) scale(.8)`));
      await tween(600, t => g.setAttribute('opacity', 1 - t));
      g.remove(); pop('?', 1180, 230); return;
    }
    sfx('shine'); setClouds(0, 1800); show('sun', 1);
    await tween(2000, t => rainbowAt(t));
    sfx('chime'); out.slice(0, out.length / 2).forEach(a => pop('♥', a.x, a.top() - 30)); if (noah) pop('♥', noah.x, noah.top() - 30);
    await Promise.all(out.map(a => a.act('nod', 700)));
  }

  window.SCENE = SCENE;
})();
