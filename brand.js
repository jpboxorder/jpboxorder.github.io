// 店ごとの見た目（注文ページ index.html と 作る画面 make.html で共通）
// ・デザインは「色・字の形・背景の模様・角の丸さ」だけ。商品の並び・ボタンの場所・コピーの仕組みは全員同じ
// ・AIや人が出した値は、ここで必ず確かめてから使う（#rrggbb 以外の色・知らない字の形は捨てる）
// ・字と背景の色の差（コントラスト比）が 4.5 に届かない組み合わせは、字の色を白か黒に寄せて直す
(function (root) {
  const HEX = /^#[0-9a-f]{6}$/i;
  const FONTS = {
    sans: { css: "'Noto Sans JP','Noto Sans KR',system-ui,sans-serif", g: '' },
    round: { css: "'M PLUS Rounded 1c','Noto Sans KR',system-ui,sans-serif", g: 'M+PLUS+Rounded+1c:wght@800' },
    serif: { css: "'Shippori Mincho','Noto Serif KR',serif", g: 'Shippori+Mincho:wght@800' },
    elegant: { css: "'Cormorant Garamond','Shippori Mincho',serif", g: 'Cormorant+Garamond:wght@700&family=Shippori+Mincho:wght@800' },
    bold: { css: "'Bebas Neue','Oswald','Noto Sans JP',sans-serif", g: 'Bebas+Neue&family=Oswald:wght@700' },
    pop: { css: "'Dela Gothic One','Noto Sans JP',sans-serif", g: 'Dela+Gothic+One' }
  };
  const PATTERNS = ['none', 'stars', 'dots', 'stripes', 'grid'];
  const RADIUS = { sharp: 3, normal: 10, round: 18 };

  const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  function lum(h) { return rgb(h).map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0); }
  function cr(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function mix(a, b, t) { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); }
  function sat(h) { const c = rgb(h), mx = Math.max(...c), mn = Math.min(...c); return mx ? (mx - mn) / mx : 0; }
  // 背景に乗せる字：白と黒の読みやすい方
  function onColor(bg) { return cr('#ffffff', bg) >= cr('#000000', bg) ? '#ffffff' : '#000000'; }
  // 色の字（値段など）：背景との差が足りなければ白か黒に少しずつ寄せる
  function readable(fg, bg, min) {
    min = min || 4.5;
    let f = fg, k = 0;
    const to = lum(bg) > 0.18 ? '#000000' : '#ffffff';
    while (cr(f, bg) < min && k < 30) { f = mix(f, to, 0.1); k++; }
    return cr(f, bg) >= min ? f : onColor(bg);
  }
  const col = (v, d) => (typeof v === 'string' && HEX.test(v.trim())) ? v.trim().toLowerCase() : d;

  // 生のデザイン（AI・自動・人）→ 使える形。足りない色は今のPokeParcelの色で埋める
  function normalize(raw) {
    raw = raw && typeof raw === 'object' ? raw : {};
    const bg = col(raw.bg, '#0a0907');
    const card = col(raw.card, mix(bg, onColor(bg), 0.06));
    const accent = col(raw.accent, '#f2c14e');
    const button = col(raw.button, '#d7261e');
    const band = col(raw.band, bg);
    const t = {
      name: String(raw.name || '').replace(/[<>&"']/g, '').slice(0, 20),
      bg, card, band, button, accent,
      font: FONTS[raw.font] ? raw.font : 'sans',
      pattern: PATTERNS.includes(raw.pattern) ? raw.pattern : 'none',
      radius: RADIUS[raw.radius] ? raw.radius : 'normal'
    };
    t.txt = onColor(bg);
    t.cardTxt = onColor(card);
    t.sub = readable(mix(t.txt, bg, 0.25), bg);
    t.price = readable(accent, card);
    t.head = readable(accent, bg);
    t.bandTxt = onColor(band);
    t.bandAccent = readable(accent, band);
    t.btnTxt = onColor(button);
    t.accTxt = onColor(accent);
    t.line = col(raw.line, mix(bg, accent, lum(bg) > 0.4 ? 0.45 : 0.35));
    return t;
  }
  // いちばん弱い字と背景の組み合わせの差（4.5以上なら読みやすい）
  function weakest(t) {
    return Math.min(cr(t.txt, t.bg), cr(t.cardTxt, t.card), cr(t.price, t.card), cr(t.head, t.bg), cr(t.bandTxt, t.band), cr(t.btnTxt, t.button), cr(t.accTxt, t.accent), cr(t.sub, t.bg));
  }
  function patternCss(t) {
    const p = lum(t.bg) > 0.4 ? mix(t.bg, '#000000', 0.07) : mix(t.bg, '#ffffff', 0.09);
    switch (t.pattern) {
      case 'stars': return `radial-gradient(1.3px 1.3px at 20px 30px,${p},transparent),radial-gradient(1px 1px at 120px 80px,${p},transparent),radial-gradient(1.6px 1.6px at 260px 50px,${mix(p, t.accent, 0.5)},transparent),radial-gradient(1px 1px at 330px 140px,${p},transparent),radial-gradient(1.2px 1.2px at 70px 160px,${p},transparent),radial-gradient(1px 1px at 200px 120px,${p},transparent)`;
      case 'dots': return `radial-gradient(${p} 1.6px,transparent 1.8px)`;
      case 'stripes': return `repeating-linear-gradient(135deg,${p} 0 10px,transparent 10px 20px)`;
      case 'grid': return `linear-gradient(${p} 1px,transparent 1px),linear-gradient(90deg,${p} 1px,transparent 1px)`;
      default: return 'none';
    }
  }
  const PSIZE = { stars: '390px 200px', dots: '18px 18px', stripes: 'auto', grid: '22px 22px', none: 'auto' };
  // 注文ページの見た目を上書きするCSS（今のページのCSSのあとに足す）
  function css(t) {
    const r = RADIUS[t.radius], f = FONTS[t.font].css;
    const glass = a => { const c = rgb(t.bg); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
    return `:root{--bg:${t.bg};--card:${t.card};--line:${t.line};--gold:${t.accent};--sub:${t.sub};--txt:${t.txt};--red:${t.button}}
html,body{background-color:${t.bg};color:${t.txt}}
body{background-image:${patternCss(t)};background-size:${PSIZE[t.pattern]};background-attachment:fixed}
.head{background:${glass(0.96)}}.tools{background:${t.band};border-bottom:1px solid ${t.line}}
.top{background:${t.band};padding-bottom:10px;border-bottom:2px solid ${t.line}}
.top img{border-radius:50%;object-fit:cover}
.top b{color:${t.bandAccent};font-family:${f}}.top span,.top h1 small{color:${mix(t.bandTxt, t.band, 0.15)}}.top h1{color:${t.bandAccent}}
h2,.sheet h3{font-family:${f}}h2{color:${t.head}}.sheet h3{color:${readable(t.accent, mix(t.bg, onColor(t.bg), 0.04))}}
.seg button{color:${t.bandTxt}}.seg button.on,.nav button.on,.b.p{background:${t.accent};color:${t.accTxt};border-color:${t.accent}}
.cur{color:${t.cardTxt}}
.steps div,.nav button,.c,.rc,.sg,.b,.sheet ul{color:${t.cardTxt}}.steps div{border-color:${t.line}}.steps i{color:${t.price}}
.c .pr,.sg .pr,.ptag,.bar .t b,.sheet .sum b,.q.n,.again,.bar .lk,.sheet .ln .nm2 small,.note b{color:${t.price}}
.ptag{background:${t.card}}.lab{color:${t.cardTxt}}.fx,.sg .pr small,.sgn{color:${readable(t.sub, t.card)}}
.q{background:${t.card};color:${t.cardTxt};border-color:${t.line}}
.tag{background:${t.button};color:${t.btnTxt}}.red{background:${t.button};color:${t.btnTxt}}
.c,.rc,.sg,.steps div,.note,.msg,.sheet ul{border-radius:${r}px}.b,.q{border-radius:${Math.min(r, 12)}px}
.bar{background:${glass(0.97)};border-top-color:${t.line}}.bar button{border-radius:${Math.min(r + 2, 25)}px}.bar .t span{color:${t.sub}}
.sheet .in{background:${mix(t.bg, onColor(t.bg), 0.04)};border-top-color:${t.accent};color:${onColor(mix(t.bg, onColor(t.bg), 0.04))}}
.sheet .ln{border-bottom-color:${t.line}}.sheet .x,.sheet .fxl{color:${t.sub}}
.nav,.srch{border-color:${t.line}}.srch input{background:${t.card};color:${t.cardTxt}}
.toast{background:${t.accent};color:${t.accTxt}}
.note,.msg{color:${t.sub};border-color:${t.line}}`;
  }
  function fontUrl(t) { const g = FONTS[t.font] && FONTS[t.font].g; return g ? 'https://fonts.googleapis.com/css2?family=' + g + '&display=swap' : ''; }

  // ===== AIを使わない：ロゴの色から3案 =====
  // pix：[[r,g,b],…]（ロゴの丸の中の点）→ よく出る色6つ
  function palette(pix) {
    if (!pix.length) return [];
    let cs = [0, 1, 2, 3, 4, 5].map(i => pix[Math.floor(i * pix.length / 6)].slice());
    for (let it = 0; it < 12; it++) {
      const s = cs.map(() => [0, 0, 0, 0]);
      for (const p of pix) {
        let bi = 0, bd = 1e9;
        cs.forEach((c, i) => { const d = (c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2 + (c[2] - p[2]) ** 2; if (d < bd) { bd = d; bi = i; } });
        s[bi][0] += p[0]; s[bi][1] += p[1]; s[bi][2] += p[2]; s[bi][3]++;
      }
      cs = s.map((v, i) => v[3] ? [v[0] / v[3], v[1] / v[3], v[2] / v[3], v[3]] : cs[i]);
    }
    return cs.map(c => ({ h: hex(c.slice(0, 3)), n: c[3] || 0 })).sort((a, b) => b.n - a.n);
  }
  // pick：販売員がロゴをタップして選んだ色（あれば、ボタンと値段の色にする）
  function autoThemes(pal, pick) {
    if (!pal.length) return [];
    const byL = [...pal].sort((a, b) => lum(a.h) - lum(b.h));
    const dark = byL[0].h, light = byL[byL.length - 1].h;
    const big = pal.filter(p => p.n > pal[0].n * 0.03);
    const bySat = [...big].sort((a, b) => sat(b.h) * Math.sqrt(b.n) - sat(a.h) * Math.sqrt(a.n));
    const acc = col(pick, bySat[0].h);
    const acc2 = (bySat.find(p => p.h !== acc && p.h !== dark) || bySat[0]).h;
    const deep = mix(dark, '#000000', 0.55);
    return [
      { name: 'ロゴの暗い色', bg: deep, card: mix(deep, '#ffffff', 0.06), band: deep, button: acc, accent: acc, pattern: 'none', radius: 'normal', font: 'sans' },
      { name: '白い背景', bg: '#ffffff', card: '#ffffff', band: dark, button: pick ? acc : dark, accent: pick ? acc : dark, pattern: 'none', radius: 'normal', font: 'sans' },
      { name: 'ロゴの明るい色', bg: mix(light, '#ffffff', 0.6), card: '#ffffff', band: acc2, button: pick ? acc : dark, accent: pick ? acc : dark, pattern: 'dots', radius: 'round', font: 'round' }
    ].map(normalize);
  }

  const api = { normalize, weakest, css, fontUrl, palette, autoThemes, cr, FONTS, PATTERNS, RADIUS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PPBrand = api;
})(typeof window !== 'undefined' ? window : globalThis);
