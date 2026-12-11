/* ==========================================================================
   ART — illustrated "studio shots" drawn as SVG.
   Every product has an `art` spec; art(spec) returns a complete <svg>.
   To use real photography instead, give a product a `photo` URL in DATA.
   ========================================================================== */
const ART = (() => {
  let UID = 0;
  const uid = p => `${p}${++UID}`;
  const f1 = n => Math.round(n * 10) / 10;
  const pt = P => `${f1(P[0])} ${f1(P[1])}`;
  const rgb = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
  const shade = (h, a) => mix(h, a < 0 ? '#26140E' : '#FFFBF4', Math.abs(a));
  const ey = (x, cx, cy, rx, ry) => cy + ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
  const lerp = (P, Q, t) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t];
  function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hsh(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  const g = (inner, tx = 0, ty = 0, s = 1, rot = 0) => `<g transform="translate(${f1(tx)} ${f1(ty)})${rot ? ` rotate(${f1(rot)})` : ''}${s !== 1 ? ` scale(${s})` : ''}">${inner}</g>`;

  const cyl = (id, c) => `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${shade(c, -.24)}"/><stop offset=".3" stop-color="${shade(c, .1)}"/><stop offset=".52" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -.3)}"/></linearGradient>`;
  const rad = (id, c, { cx = .38, cy = .32, r = .75, lt = .22, dk = -.22 } = {}) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${shade(c, lt)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, dk)}"/></radialGradient>`;

  function shadow(cx, cy, rx, ry, op = .3) {
    const id = uid('sh');
    return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="#40251F" stop-opacity="${op}"/><stop offset=".55" stop-color="#40251F" stop-opacity="${f1(op * .4 * 100) / 100}"/><stop offset="1" stop-color="#40251F" stop-opacity="0"/></radialGradient></defs><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;
  }
  function plate(cx, cy, rx, ry, c = '#FFFDF8', rim) {
    return `<ellipse cx="${cx}" cy="${cy + 5}" rx="${rx}" ry="${ry}" fill="${shade(c, -.13)}"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="${cx}" cy="${cy}" rx="${f1(rx * .86)}" ry="${f1(ry * .76)}" fill="none" stroke="${rim || shade(c, -.08)}" stroke-width="1.5"/>`;
  }

  /* ---------- small garnishes ---------- */
  function rosette(x, y, c, r = 11) {
    return g(`<ellipse cy="${f1(r * .55)}" rx="${f1(r * 1.05)}" ry="${f1(r * .42)}" fill="${shade(c, -.32)}" opacity=".45"/><circle r="${r}" fill="${c}"/><path d="M${f1(-r * .62)} ${f1(r * .1)} A${f1(r * .6)} ${f1(r * .55)} 0 1 1 ${f1(r * .35)} ${f1(r * .45)}" fill="none" stroke="${shade(c, -.2)}" stroke-width="${f1(r * .16)}" stroke-linecap="round"/><circle cx="${f1(-r * .35)}" cy="${f1(-r * .42)}" r="${f1(r * .28)}" fill="#fff" opacity=".4"/>`, x, y);
  }
  function strawberry(x, y, s = 1, rot = 0) {
    const seeds = [[-4, -4], [3, -6], [5, 1], [-5, 4], [0, 8], [1, -1], [-2, 11], [4, 8], [-7, -1]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx=".9" ry="1.4" fill="#F6D58E"/>`).join('');
    return g(`<path d="M0 -12 C11 -13 15 -2 9 7 C5 13 1 16 0 16 C-1 16 -5 13 -9 7 C-15 -2 -11 -13 0 -12Z" fill="#C8354A"/><path d="M-6 -7 C-3 -10 3 -10 6 -7" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none" stroke-linecap="round"/>${seeds}<path d="M0 -11 L-10 -16 L-3 -12 L-6 -20 L0 -13 L6 -20 L3 -12 L10 -16Z" fill="#5E8A3A"/>`, x, y, s, rot);
  }
  function strawberryHalf(x, y, s = 1, rot = 0) {
    return g(`<path d="M0 -10 C9 -10 11 0 6 7 C3 10 0 11 0 11 C0 11 -3 10 -6 7 C-11 0 -9 -10 0 -10Z" fill="#D2394C"/><path d="M0 -6 C5 -6 6 0 3 5 C1 7 0 7 0 7 C0 7 -1 7 -3 5 C-6 0 -5 -6 0 -6Z" fill="#F7C5C7"/>`, x, y, s, rot);
  }
  function cherry(x, y, s = 1) {
    return g(`<path d="M0 -6 C2 -16 8 -20 12 -22" stroke="#5E7A35" stroke-width="2" fill="none" stroke-linecap="round"/><circle r="8" fill="#A81C2E"/><circle cx="-2.6" cy="-2.8" r="2.4" fill="#fff" opacity=".55"/>`, x, y, s);
  }
  function biscuit(x, y, rot = 0, s = 1) {
    return g(`<rect x="-15" y="-30" width="30" height="26" rx="4" fill="#B5702F"/><rect x="-12" y="-27" width="24" height="20" rx="3" fill="none" stroke="#93561F" stroke-width="1.3"/><path d="M-7 -21h14M-7 -16h14M-7 -11h14" stroke="#93561F" stroke-width="1" opacity=".6"/>`, x, y, s, rot);
  }
  function shard(x, y, rot, s = 1, c = '#2A1510') {
    return g(`<path d="M-10 0 L-4 -40 L13 -31 L10 0Z" fill="${c}"/><path d="M-4 -40 L13 -31 L6 -29Z" fill="#fff" opacity=".18"/><path d="M-4 -40 L-10 0" stroke="#fff" stroke-opacity=".12" stroke-width="1.5"/>`, x, y, s, rot);
  }
  function flake(x, y, rot, s = 1) { return g(`<path d="M-3 -2 L2 -3 L4 1 L0 3 L-4 1Z" fill="#D6AE63"/>`, x, y, s, rot); }
  function rose(x, y, r, c) {
    return g(`<circle r="${r}" fill="${c}"/><path d="M${f1(-r * .58)} ${f1(r * .1)} A${f1(r * .56)} ${f1(r * .52)} 0 1 1 ${f1(r * .32)} ${f1(r * .46)} M${f1(-r * .26)} 0 A${f1(r * .25)} ${f1(r * .25)} 0 1 1 ${f1(r * .12)} ${f1(r * .2)}" fill="none" stroke="${shade(c, -.25)}" stroke-width="${f1(r * .12)}" stroke-linecap="round"/><circle cx="${f1(-r * .3)}" cy="${f1(-r * .36)}" r="${f1(r * .26)}" fill="#fff" opacity=".3"/>`, x, y);
  }
  const leaf = (x, y, rot, s = 1) => g(`<path d="M0 0 Q9 -8 19 0 Q9 8 0 0Z" fill="#7D8B5A"/><path d="M2 0 H16" stroke="#5F6C42" stroke-width=".8"/>`, x, y, s, rot);
  const rim = (n, cx, cy, rx, ry, off = 0) => Array.from({ length: n }, (_, i) => { const t = off + i * 2 * Math.PI / n; return { x: cx + rx * Math.cos(t), y: cy + ry * Math.sin(t) }; });

  /* ---------- backdrop ---------- */
  function backdrop(w, h, bg, table, tableY) {
    const id = uid('bd'), tb = table || shade(bg, -.075), ty = f1(tableY ?? h * .66);
    return `<defs><radialGradient id="${id}" cx=".5" cy=".28" r=".85"><stop offset="0" stop-color="${shade(bg, .42)}"/><stop offset="1" stop-color="${bg}"/></radialGradient></defs><rect width="${w}" height="${h}" fill="url(#${id})"/><rect y="${ty}" width="${w}" height="${f1(h - ty)}" fill="${tb}"/><rect y="${ty}" width="${w}" height="1.5" fill="#fff" opacity=".4"/>`;
  }

  /* ---------- whole cake ---------- */
  function cake(o) {
    const cx = 200, top = 196, bot = 300, rx = 116, ry = 22;
    const gb = uid('g'), gd = uid('g'), gt = uid('g');
    const topC = o.top || o.drip || o.frost;
    let s = `<defs>${cyl(gb, o.frost)}${o.drip ? cyl(gd, o.drip) : ''}${rad(gt, topC, { cx: .45, cy: .4, r: .7, lt: .12, dk: -.12 })}</defs>`;
    if (!o.noPlate) s += shadow(200, 326, 182, 26) + plate(200, 312, 152, 27);
    s += `<path d="M${cx - rx} ${top} V${bot} A${rx} ${ry} 0 0 0 ${cx + rx} ${bot} V${top} Z" fill="url(#${gb})"/>`;
    if (o.comb) for (const y of [232, 262]) s += `<path d="M${cx - rx + 2} ${y} A${rx} ${ry} 0 0 0 ${cx + rx - 2} ${y}" fill="none" stroke="${shade(o.frost, -.14)}" stroke-width="2" opacity=".6"/>`;
    if (o.crumbs) {
      const r = rng(hsh(o.crumbs + o.frost));
      for (let i = 0; i < 110; i++) { const x = cx - rx + 6 + r() * (2 * rx - 12); const y = ey(x, cx, bot, rx, ry) - 3 - Math.pow(r(), 1.7) * 44; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.4 + r() * 2.4)}" fill="${shade(o.crumbs, (r() - .5) * .35)}"/>`; }
    }
    if (o.beads) for (let x = cx - rx + 7; x <= cx + rx - 6; x += 12.5) { const y = ey(x, cx, bot, rx, ry) - 4; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="5.6" fill="${shade(o.beads, -.25 * Math.abs(x - cx) / rx)}"/><circle cx="${f1(x - 1.6)}" cy="${f1(y - 1.8)}" r="1.6" fill="#fff" opacity=".5"/>`; }
    if (o.drip) {
      s += `<path d="M${cx - rx} ${top} A${rx} ${ry} 0 0 0 ${cx + rx} ${top} V${top + 13} A${rx} ${ry} 0 0 1 ${cx - rx} ${top + 13} Z" fill="url(#${gd})"/>`;
      const r = rng(hsh(o.drip));
      for (let x = cx - rx + 9; x < cx + rx - 6; x += 13 + r() * 11) {
        const y = ey(x, cx, top, rx, ry) + 6, e = Math.abs(x - cx) / rx, L = 12 + r() * 40 * (1 - e * .4), w = 9 + r() * 5;
        s += `<rect x="${f1(x - w / 2)}" y="${f1(y)}" width="${f1(w)}" height="${f1(L + 7)}" rx="${f1(w / 2)}" fill="${shade(o.drip, -.3 * e)}"/><rect x="${f1(x - w / 2 + 2.4)}" y="${f1(y + 5)}" width="2" height="${f1(Math.max(2, L - 6))}" rx="1" fill="#fff" opacity=".2"/>`;
      }
    }
    s += `<ellipse cx="${cx}" cy="${top}" rx="${rx}" ry="${ry}" fill="url(#${gt})"/>`;
    s += `<path d="M${cx - rx + 4} ${top + 2} A${rx - 4} ${ry - 3} 0 0 0 ${cx + rx - 4} ${top + 2}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2"/>`;
    return s + cakeDeco(o, cx, top, rx, ry);
  }
  function cakeDeco(o, cx, top, rx, ry) {
    const back = [], front = [], r = rng(hsh(o.deco + o.frost));
    let mid = '';
    const ros = o.rosette;
    if (ros) for (const p of rim(o.rosN || 11, cx, top - 5, rx - 16, ry - 5, .3)) {
      let el = rosette(p.x, p.y, ros, o.rosR || 11.5);
      if (o.deco === 'biscoff' && p.y < top - 5) el = biscuit(p.x, p.y + 4, (p.x - cx) / 9, .85) + el;
      if (o.deco === 'pineapple' && p.y >= top - 5) el += cherry(p.x, p.y - 9, .85);
      if (o.deco === 'choc' && p.y >= top - 5) el += `<circle cx="${f1(p.x + 2)}" cy="${f1(p.y - 8)}" r="2.2" fill="#C49A55"/>`;
      (p.y < top - 5 ? back : front).push({ y: p.y, el });
    }
    const ctr = cx, cy = top;
    if (o.deco === 'choc') {
      mid += shard(ctr - 30, cy + 4, -14, .95) + shard(ctr + 8, cy + 6, 10, 1.05) + shard(ctr + 34, cy + 2, 26, .8);
      mid += `<circle cx="${ctr - 8}" cy="${cy + 2}" r="10" fill="#2A1510"/><circle cx="${ctr - 11}" cy="${cy - 1}" r="3" fill="#fff" opacity=".25"/>`;
      for (let i = 0; i < 9; i++) mid += flake(ctr - 50 + r() * 100, cy - 10 + r() * 16, r() * 180, 1 + r());
    }
    if (o.deco === 'biscoff') {
      for (let i = 0; i < 26; i++) mid += `<rect x="${f1(ctr - 60 + r() * 120)}" y="${f1(cy - 9 + r() * 16)}" width="${f1(4 + r() * 6)}" height="${f1(3 + r() * 4)}" rx="1.4" fill="${shade('#B5702F', (r() - .5) * .3)}"/>`;
      mid += `<path d="M${ctr - 70} ${cy - 2} q12 -8 24 0 t24 0 t24 0 t24 0 t24 0" fill="none" stroke="#A9652A" stroke-width="3" stroke-linecap="round" opacity=".9"/>`;
    }
    if (o.deco === 'redvelvet') {
      for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()); mid += `<circle cx="${f1(ctr + Math.cos(a) * d * 52)}" cy="${f1(cy + Math.sin(a) * d * 10)}" r="${f1(1.6 + r() * 2.6)}" fill="${shade('#9B2335', (r() - .5) * .3)}"/>`; }
      mid += strawberry(ctr - 14, cy - 8, 1.2, -14) + strawberry(ctr + 18, cy - 5, 1.05, 18);
    }
    if (o.deco === 'pineapple') {
      for (let i = 0; i < 9; i++) mid += g(`<path d="M-8 4 L0 -7 L8 4Z" fill="#F2C14E" stroke="#E0A92E" stroke-width="1" stroke-linejoin="round"/>`, ctr - 48 + r() * 96, cy - 3 + r() * 10, 1 + r() * .4, r() * 60 - 30);
      mid += cherry(ctr, cy - 6, 1.1);
    }
    if (o.deco === 'tres') {
      for (let i = 0; i < 160; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()); mid += `<circle cx="${f1(ctr + Math.cos(a) * d * 96)}" cy="${f1(cy + Math.sin(a) * d * 17)}" r="${f1(.7 + r() * 1.1)}" fill="#9A6130" opacity=".55"/>`; }
      for (const p of rim(9, cx, top - 2, rx - 18, ry - 6, .2)) (p.y < top - 2 ? back : front).push({ y: p.y, el: strawberryHalf(p.x, p.y - 4, 1, (p.x - cx) / 6) });
    }
    const srt = a => a.sort((m, n) => m.y - n.y).map(q => q.el).join('');
    return srt(back) + mid + srt(front);
  }

  /* ---------- slice ---------- */
  function slice(o) {
    const A = [96, 208], Ab = [96, 298], C = [300, 236], Cb = [300, 324], B = [284, 170], Bb = [284, 258];
    const coat = o.frost, topC = o.top || o.drip || coat;
    const sp = o.sponge || '#E8C48A', cr = o.cream || '#FFF6E6';
    const layers = o.layers || [sp, cr, sp, cr, sp];
    let s = shadow(208, 332, 172, 24) + plate(205, 320, 158, 28);
    s += `<path d="M${pt(C)} Q326 202 ${pt(B)} L${pt(Bb)} Q326 290 ${pt(Cb)} Z" fill="${shade(coat, -.16)}"/>`;
    s += `<path d="M${pt(A)} L${pt(C)} Q326 202 ${pt(B)} Z" fill="${topC}"/>`;
    const bands = [[coat, .07], ...layers.map(c => [c, .93 / layers.length])];
    let t = 0;
    bands.forEach(([c, h]) => {
      const a = lerp(A, Ab, t), b = lerp(C, Cb, t), c2 = lerp(C, Cb, t + h), d = lerp(A, Ab, t + h);
      s += `<path d="M${pt(a)} L${pt(b)} L${pt(c2)} L${pt(d)}Z" fill="${c}" stroke="${c}" stroke-width=".6"/>`; t += h;
    });
    const r = rng(hsh(layers.join()));
    for (let i = 0; i < 80; i++) { const u = r(), v = .09 + r() * .89; const P = lerp(lerp(A, Ab, v), lerp(C, Cb, v), u); s += `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="${f1(.7 + r() * 1.3)}" fill="#000" opacity=".08"/>`; }
    s += `<path d="M${pt(A)} L${pt(C)}" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>`;
    if (o.drip) {
      s += `<path d="M${pt(A)} L${pt(C)} L${C[0]} ${C[1] + 10} L${A[0]} ${A[1] + 8}Z" fill="${o.drip}"/>`;
      for (const u of [.12, .34, .58, .8]) { const P = lerp(A, C, u); s += `<rect x="${f1(P[0] - 4.5)}" y="${f1(P[1] + 4)}" width="9" height="${f1(12 + u * 22)}" rx="4.5" fill="${o.drip}"/>`; }
    }
    const ros = o.rosette || shade(coat, .06);
    s += rosette(244, 196, ros, 10) + rosette(266, 186, ros, 12.5);
    if (o.deco === 'choc') s += shard(262, 186, 16, .75) + flake(232, 206, 30, 1.6) + flake(210, 214, 80, 1.3);
    if (o.deco === 'redvelvet') s += strawberry(262, 168, 1.15, 12);
    if (o.deco === 'biscoff') s += biscuit(266, 192, 8, .9);
    if (o.deco === 'pineapple') s += cherry(264, 176, 1.1);
    if (o.deco === 'tres') s += strawberryHalf(262, 178, 1.3, 10);
    return s;
  }

  /* ---------- cupcake ---------- */
  function cupcake(o, solo = true) {
    const gl = uid('g'), gf = uid('g');
    let s = `<defs>${cyl(gl, o.liner)}${rad(gf, o.frost, { cx: .35, cy: .3, r: .8, lt: .25, dk: -.16 })}</defs>`;
    if (solo) s += shadow(200, 322, 104, 15);
    s += `<path d="M136 238 L264 238 L249 318 Q200 327 151 318 Z" fill="url(#${gl})"/>`;
    for (let i = 1; i < 10; i++) s += `<path d="M${f1(136 + i * 12.8)} 240 L${f1(151 + i * 9.8)} 318" stroke="${shade(o.liner, -.22)}" stroke-width="1.6" opacity=".5"/>`;
    s += `<path d="M132 238 Q200 212 268 238 Q200 254 132 238Z" fill="${o.sponge || '#E3B77C'}"/>`;
    [[228, 74, 20], [206, 63, 19], [186, 51, 17], [168, 39, 14], [154, 25, 11]].forEach(([cy, rx, ry]) => {
      s += `<ellipse cx="200" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${gf})"/><path d="M${f1(200 - rx * .86)} ${cy + 3} Q200 ${f1(cy + ry * 1.15)} ${f1(200 + rx * .86)} ${cy - 2}" fill="none" stroke="${shade(o.frost, -.2)}" stroke-width="2" opacity=".55" stroke-linecap="round"/>`;
    });
    s += `<path d="M190 150 Q201 120 211 148 Z" fill="${o.frost}"/>`;
    const r = rng(hsh(o.frost + o.liner));
    if (o.topping === 'strawberry') s += strawberry(214, 136, 1.45, 14);
    if (o.topping === 'redcrumbs') { for (let i = 0; i < 34; i++) s += `<circle cx="${f1(170 + r() * 60)}" cy="${f1(150 + r() * 46)}" r="${f1(1.4 + r() * 2.2)}" fill="${shade('#9B2335', (r() - .5) * .3)}"/>`; s += g(`<path d="M0 4 C-10 -4 -6 -12 0 -6 C6 -12 10 -4 0 4Z" fill="#782F3A"/>`, 203, 136, 1.5); }
    if (o.topping === 'hazelnut') {
      s += `<path d="M150 196 q12 10 24 0 t24 0 t24 0 t24 0" fill="none" stroke="#3A1F17" stroke-width="3.5" stroke-linecap="round"/>`;
      s += `<ellipse cx="203" cy="136" rx="12" ry="13" fill="#9A6235"/><path d="M191 132 Q203 118 215 132 Q203 128 191 132Z" fill="#6E4122"/><ellipse cx="199" cy="138" rx="3" ry="5" fill="#fff" opacity=".2"/>`;
    }
    if (o.topping === 'sprinkles') for (let i = 0; i < 30; i++) s += g(`<rect x="-4" y="-1.4" width="8" height="2.8" rx="1.4" fill="${['#C49A55', '#782F3A', '#FFF9F0'][i % 3]}"/>`, 160 + r() * 80, 150 + r() * 70, 1, r() * 180);
    return s;
  }
  function cupcakes(o) {
    return shadow(200, 330, 175, 18) + g(cupcake(o, false), -40, 40, .8) + g(cupcake(o, false), 120, 40, .8) + g(cupcake(o, false), 22, 14, .92);
  }

  /* ---------- croissant ---------- */
  function croissant(o) {
    const gid = uid('g'), base = '#D99A45';
    let s = `<defs><radialGradient id="${gid}" cx=".42" cy=".32" r=".78"><stop offset="0" stop-color="#F7D08A"/><stop offset=".5" stop-color="${base}"/><stop offset="1" stop-color="#8E4C17"/></radialGradient></defs>`;
    if (!o.noShadow) s += shadow(200, 300, 162, 22);
    [[88, 266, -56, 24, 30], [316, 266, 56, 24, 30], [132, 238, -30, 36, 46], [272, 238, 30, 36, 46], [202, 224, 0, 48, 58]].forEach(([x, y, a, rx, ry]) => {
      const ridges = [-.45, 0, .45].map(k => `<path d="M${f1(rx * k)} ${f1(-ry * .9)} Q${f1(rx * k - rx * .2)} 0 ${f1(rx * k)} ${f1(ry * .9)}" fill="none" stroke="#7A3F12" stroke-opacity=".28" stroke-width="2"/>`).join('');
      s += g(`<ellipse rx="${rx}" ry="${ry}" fill="url(#${gid})"/>${ridges}<ellipse cx="${f1(-rx * .2)}" cy="${f1(-ry * .5)}" rx="${f1(rx * .38)}" ry="${f1(ry * .16)}" fill="#fff" opacity=".22"/>`, x, y, 1, a);
    });
    if (o.choc) {
      s += `<ellipse cx="78" cy="276" rx="7" ry="9" fill="#2E1712"/><ellipse cx="326" cy="276" rx="7" ry="9" fill="#2E1712"/>`;
      for (const [y0, amp, ph] of [[214, 9, 0], [232, 11, 1.6], [250, 8, 3.1]]) {
        let d = ''; for (let x = 96; x <= 306; x += 6) d += (x === 96 ? 'M' : 'L') + x + ' ' + f1(y0 + Math.sin(x / 11 + ph) * amp + Math.abs(x - 200) * .18);
        s += `<path d="${d}" stroke="#3A1F17" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
    }
    if (o.almond) {
      const r = rng(77);
      for (let i = 0; i < 22; i++) s += g(`<ellipse rx="7" ry="3.6" fill="#F3E2C4" stroke="#D7B98A" stroke-width=".8"/>`, 110 + r() * 180, 196 + r() * 44, 1, r() * 180);
      for (let i = 0; i < 90; i++) s += `<circle cx="${f1(100 + r() * 200)}" cy="${f1(178 + r() * 70)}" r="${f1(.6 + r())}" fill="#fff" opacity=".85"/>`;
    }
    return s;
  }
  function croissants(o) {
    return shadow(200, 316, 180, 22) + g(croissant({ ...o, noShadow: true }), 110, 8, .62) + g(croissant({ ...o, noShadow: true }), -10, 60, .82, -6);
  }

  /* ---------- patties ---------- */
  function patty(o) {
    const gid = uid('g');
    const one = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2C67A"/><stop offset=".6" stop-color="#DE9C45"/><stop offset="1" stop-color="#B87224"/></linearGradient></defs>
      <path d="M142 252 L298 234 L298 266 L142 286Z" fill="#F3D59A" stroke="#F3D59A" stroke-width="14" stroke-linejoin="round"/>
      ${[1, 2, 3, 4].map(k => `<path d="M140 ${258 + k * 6} L300 ${240 + k * 6}" stroke="#D9A35A" stroke-width="1.6" opacity=".75"/>`).join('')}
      <path d="M112 214 L142 252 L142 286 L112 250Z" fill="#EBC27C" stroke="#EBC27C" stroke-width="14" stroke-linejoin="round"/>
      <path d="M112 214 L268 198 L298 234 L142 252Z" fill="url(#${gid})" stroke="#E4A957" stroke-width="14" stroke-linejoin="round"/>
      <path d="M150 230 L252 218 M160 240 L268 228" stroke="#A8641F" stroke-width="2.2" opacity=".5" stroke-linecap="round"/>
      <path d="M128 212 L250 200" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>`;
    return shadow(205, 300, 165, 22) + g(one, 70, -36, .78) + g(one, -14, 14, 1);
  }

  /* ---------- donut ---------- */
  function donut(o, cx = 200, cy = 212) {
    const dough = o.dough || '#D9964A', gd = uid('g'), gg = uid('g');
    let s = `<defs>${rad(gd, dough, { cx: .4, cy: .3, r: .8, lt: .25, dk: -.2 })}${rad(gg, o.glaze, { cx: .4, cy: .28, r: .85, lt: .2, dk: -.18 })}</defs>`;
    s += `<ellipse cx="${cx}" cy="${cy + 18}" rx="126" ry="70" fill="${shade(dough, -.28)}"/><ellipse cx="${cx}" cy="${cy}" rx="126" ry="70" fill="url(#${gd})"/>`;
    let d = '';
    for (let i = 0; i <= 120; i++) {
      const t = i / 120 * 2 * Math.PI, rr = 1 + .045 * Math.sin(6 * t + 1) + .03 * Math.sin(11 * t + .4);
      let x = cx + 112 * rr * Math.cos(t), y = cy - 4 + 60 * rr * Math.sin(t);
      if (Math.sin(t) > 0) y += Math.sin(t) * Math.max(0, Math.sin(7 * t + .8)) * 13;
      d += (i ? 'L' : 'M') + f1(x) + ' ' + f1(y);
    }
    s += `<path d="${d}Z" fill="url(#${gg})"/>`;
    s += `<ellipse cx="${cx}" cy="${cy - 5}" rx="44" ry="22" fill="url(#${gd})"/><ellipse cx="${cx}" cy="${cy - 3}" rx="30" ry="14" fill="${shade(dough, -.55)}"/>`;
    s += `<path d="M${cx - 84} ${cy - 28} Q${cx - 42} ${cy - 56} ${cx + 8} ${cy - 57}" stroke="#fff" stroke-opacity=".35" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    const r = rng(hsh(o.glaze));
    if (o.sprinkles) for (let i = 0; i < 52; i++) {
      const t = r() * 2 * Math.PI, rr = .48 + r() * .42;
      s += g(`<rect x="-5.5" y="-1.8" width="11" height="3.6" rx="1.8" fill="${o.sprinkles[i % o.sprinkles.length]}"/>`, cx + 112 * rr * Math.cos(t), cy - 4 + 60 * rr * Math.sin(t), 1, r() * 180);
    }
    if (o.drizzle) s += `<path d="M${cx - 96} ${cy - 18} L${cx - 70} ${cy + 30} L${cx - 44} ${cy - 46} L${cx - 14} ${cy + 46} L${cx + 16} ${cy - 50} L${cx + 46} ${cy + 44} L${cx + 74} ${cy - 40} L${cx + 98} ${cy + 18}" fill="none" stroke="${o.drizzle}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" opacity=".95"/>`;
    return s;
  }
  const donutSolo = o => shadow(200, 296, 160, 24) + donut(o);
  const donuts = o => shadow(200, 340, 160, 22) + g(donut(o, 200, 212), 20, 76, .9) + g(donut(o, 200, 212), 20, 34, .9) + g(donut(o, 200, 212), 20, -8, .9);

  /* ---------- bread ---------- */
  function bread(o) {
    const gid = uid('g'), crust = o.crust || '#B86B2E';
    let s = shadow(200, 314, 172, 24), r = rng(hsh(o.type + crust));
    if (o.type === 'boule') {
      s += `<defs>${rad(gid, crust, { cx: .45, cy: .25, r: .8, lt: .3, dk: -.32 })}</defs>`;
      s += `<path d="M66 300 C62 196 128 152 200 152 C272 152 338 196 334 300 Q200 322 66 300Z" fill="url(#${gid})"/>`;
      s += `<path d="M116 214 C160 170 248 168 294 214 C248 194 162 194 116 214Z" fill="#EFD3A0"/><path d="M116 214 C160 170 248 168 294 214" stroke="#7A3D16" stroke-width="3" fill="none" opacity=".55"/>`;
      s += `<path d="M140 254 Q200 238 262 254" stroke="#7A3D16" stroke-opacity=".25" stroke-width="2.5" fill="none"/>`;
      for (let i = 0; i < 130; i++) s += `<circle cx="${f1(110 + r() * 180)}" cy="${f1(166 + r() * 70)}" r="${f1(.6 + r() * 1.4)}" fill="#fff" opacity="${f1(.25 + r() * .4)}"/>`;
    } else {
      s += `<defs>${rad(gid, crust, { cx: .45, cy: .2, r: .9, lt: .28, dk: -.25 })}</defs>`;
      s += `<path d="M104 314 L108 226 L292 226 L296 314 Q200 322 104 314Z" fill="${o.seeds ? '#C79058' : '#EBC387'}"/><path d="M104 314 L108 226 L132 226 L128 316Z" fill="#000" opacity=".06"/><path d="M272 226 L292 226 L296 314 L276 316Z" fill="#000" opacity=".1"/>`;
      s += `<path d="M100 234 C96 176 150 166 166 184 C182 160 218 160 234 184 C250 166 304 176 300 234 Q200 248 100 234Z" fill="url(#${gid})"/>`;
      s += `<path d="M120 196 Q140 176 160 186 M182 174 Q200 166 220 174" stroke="#fff" stroke-opacity=".35" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      if (o.seeds) for (let i = 0; i < 60; i++) s += g(`<ellipse rx="${f1(2 + r() * 2.5)}" ry="${f1(1.2 + r())}" fill="${['#EAD7AE', '#5A4632', '#D9C089'][i % 3]}"/>`, 112 + r() * 176, 180 + r() * 44, 1, r() * 180);
    }
    if (o.slices) {
      const sl = (x, y, rot) => g(`<path d="M-40 40 L-42 -12 C-46 -40 -12 -46 0 -34 C12 -46 46 -40 42 -12 L40 40Z" fill="#F4DDAE" stroke="#A9612A" stroke-width="6" stroke-linejoin="round"/>${Array.from({ length: 14 }, (_, i) => `<ellipse cx="${f1(-30 + r() * 60)}" cy="${f1(-28 + r() * 62)}" rx="${f1(1.5 + r() * 2)}" ry="${f1(1 + r() * 1.4)}" fill="#D9B87C"/>`).join('')}`, x, y, .9, rot);
      s += sl(110, 312, -16) + sl(160, 322, -4);
    }
    return s;
  }

  /* ---------- cookie ---------- */
  function cookieOne(o, cx, cy, R) {
    const r = rng(hsh(o.dough + cx + cy)), ph = r() * 6, gid = uid('g');
    const path = (dy, k) => { let d = ''; for (let i = 0; i <= 48; i++) { const t = i / 48 * 2 * Math.PI, rr = R * k * (1 + .045 * Math.sin(5 * t + ph) + .025 * Math.sin(9 * t + ph * 2)); d += (i ? 'L' : 'M') + f1(cx + rr * Math.cos(t)) + ' ' + f1(cy + dy + rr * .6 * Math.sin(t)); } return d + 'Z'; };
    let s = `<defs>${rad(gid, o.dough, { cx: .45, cy: .35, r: .75, lt: .18, dk: -.22 })}</defs><path d="${path(14, 1)}" fill="${shade(o.dough, -.3)}"/><path d="${path(0, 1)}" fill="url(#${gid})"/>`;
    for (let i = 0; i < 6; i++) { const x = cx - R * .6 + r() * R * 1.2, y = cy - R * .35 + r() * R * .7; s += `<path d="M${f1(x)} ${f1(y)} q${f1(8 + r() * 10)} ${f1(-4 + r() * 8)} ${f1(18 + r() * 12)} ${f1(-2 + r() * 6)}" stroke="${shade(o.dough, .25)}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>`; }
    if (o.chips) for (let i = 0; i < 15; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * .8, x = cx + Math.cos(a) * d * R, y = cy + Math.sin(a) * d * R * .6, k = 6 + r() * 6;
      let p = ''; for (let j = 0; j < 6; j++) { const t = j / 6 * Math.PI * 2, rr = k * (.7 + r() * .5); p += (j ? 'L' : 'M') + f1(x + rr * Math.cos(t)) + ' ' + f1(y + rr * .7 * Math.sin(t)); }
      s += `<path d="${p}Z" fill="${o.chips}"/><circle cx="${f1(x - 2)}" cy="${f1(y - 2)}" r="1.6" fill="#fff" opacity=".22"/>`;
    }
    if (o.salt) for (let i = 0; i < 8; i++) s += g(`<path d="M-2.5 -2 L2.5 -1.5 L2 2 L-2 2Z" fill="#fff" opacity=".9"/>`, cx - R * .5 + r() * R, cy - R * .3 + r() * R * .6, 1, r() * 90);
    if (o.nank) {
      for (let i = 0; i < 9; i++) { const t = i / 9 * Math.PI * 2 + r() * .3; s += `<path d="M${f1(cx + Math.cos(t) * R * .2)} ${f1(cy + Math.sin(t) * R * .12)} L${f1(cx + Math.cos(t) * R * .72)} ${f1(cy + Math.sin(t) * R * .43)}" stroke="${shade(o.dough, .32)}" stroke-width="2.4" stroke-linecap="round"/>`; }
      s += g(`<ellipse rx="11" ry="4.5" fill="#8DAA4E"/><ellipse rx="6" ry="2" fill="#B5C978"/>`, cx, cy - 2, 1, -20);
    }
    return s;
  }
  function cookies(o) {
    let s = shadow(200, 318, 180, 24);
    if (o.stack) return s + cookieOne(o, 200, 268, 104) + cookieOne(o, 200, 236, 102) + cookieOne(o, 204, 204, 100);
    return s + cookieOne(o, 262, 208, 84) + cookieOne(o, 180, 250, 104);
  }

  /* ---------- jar desserts ---------- */
  function jar(o, cx = 200) {
    const top = 150, bot = 318, w = 124, x0 = cx - w / 2, cid = uid('c');
    let s = shadow(cx, 324, 98, 14);
    s += `<defs><clipPath id="${cid}"><rect x="${x0 + 4}" y="${top}" width="${w - 8}" height="${bot - top - 4}" rx="18"/></clipPath></defs>`;
    let inner = '', y = bot - 4; const H = bot - top - 26, tot = o.layers.reduce((a, l) => a + l[1], 0);
    o.layers.forEach(([c, h], i) => {
      const hh = H * h / tot, yt = y - hh;
      let d = `M${x0} ${f1(y + 2)} L${x0} ${f1(yt)}`;
      for (let k = 0; k <= 8; k++) d += ` L${f1(x0 + k * w / 8)} ${f1(yt + Math.sin(k * 1.3 + i) * 2.6)}`;
      inner += `<path d="${d} L${x0 + w} ${f1(y + 2)}Z" fill="${c}"/>`; y = yt;
    });
    const last = o.layers[o.layers.length - 1][0];
    inner += `<ellipse cx="${cx}" cy="${f1(y)}" rx="${w / 2 - 4}" ry="9" fill="${shade(last, .06)}"/>`;
    s += `<g clip-path="url(#${cid})">${inner}</g>`;
    const r = rng(hsh(last + cx));
    if (o.top === 'cocoa') {
      s += `<ellipse cx="${cx}" cy="${f1(y)}" rx="${w / 2 - 6}" ry="8" fill="#5A3426"/>`;
      for (let i = 0; i < 40; i++) s += `<circle cx="${f1(cx - 50 + r() * 100)}" cy="${f1(y - 6 + r() * 12)}" r="${f1(.6 + r())}" fill="#3A1F17"/>`;
      s += g(`<ellipse rx="7" ry="5" fill="#3A1F17"/><path d="M-6 0 Q0 -2 6 0" stroke="#7A4A35" stroke-width="1.2" fill="none"/>`, cx + 14, y - 4, 1, -20);
      s += leaf(cx - 20, y - 4, -150, .9);
    }
    if (o.top === 'berry') s += `<ellipse cx="${cx}" cy="${f1(y)}" rx="${w / 2 - 6}" ry="8" fill="#B52E44"/>` + strawberry(cx + 6, y - 12, 1.5, 12) + leaf(cx - 26, y - 4, -160, .9);
    s += `<rect x="${x0 + 2}" y="${top}" width="${w - 4}" height="${bot - top - 2}" rx="20" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-opacity=".85" stroke-width="3"/>`;
    s += `<ellipse cx="${cx}" cy="${top}" rx="${w / 2 - 2}" ry="8" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="3"/>`;
    s += `<rect x="${x0 + 12}" y="${top + 20}" width="7" height="${bot - top - 60}" rx="3.5" fill="#fff" opacity=".45"/>`;
    return s;
  }
  const jars = o => g(jar(o), 96, 46, .74) + g(jar(o), -46, 4, 1);

  /* ---------- bowl mithai ---------- */
  function bowl(o) {
    const cx = 200, cy = 226, rx = 118, ry = 32, gc = uid('g'), gl = uid('g'), cer = '#FBF3E6';
    let s = shadow(200, 334, 160, 22);
    s += `<defs>${rad(gc, cer, { cx: .35, cy: .15, r: .95, lt: .3, dk: -.14 })}<linearGradient id="${gl}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(o.liquid, -.12)}"/><stop offset="1" stop-color="${shade(o.liquid, .1)}"/></linearGradient></defs>`;
    s += `<ellipse cx="${cx}" cy="${cy + 100}" rx="54" ry="10" fill="${shade(cer, -.22)}"/>`;
    s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${shade(cer, -.1)}"/><ellipse cx="${cx}" cy="${cy + 5}" rx="${rx - 10}" ry="${ry - 6}" fill="url(#${gl})"/>`;
    const r = rng(hsh(o.type));
    if (o.type === 'gulab') {
      const gb = uid('g');
      s += `<defs><radialGradient id="${gb}" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#B8582F"/><stop offset=".55" stop-color="#7E2F1C"/><stop offset="1" stop-color="#4E1A10"/></radialGradient></defs>`;
      [[152, 220, 25], [250, 222, 25], [201, 212, 26], [174, 238, 26], [230, 240, 26]].forEach(([x, y, k]) => { s += `<circle cx="${x}" cy="${y}" r="${k}" fill="url(#gb)"/><ellipse cx="${x - 8}" cy="${y - 10}" rx="7" ry="4" fill="#fff" opacity=".35" transform="rotate(-25 ${x - 8} ${y - 10})"/>`.replace('url(#gb)', `url(#${gb})`); });
      for (let i = 0; i < 16; i++) s += g(`<ellipse rx="4" ry="1.6" fill="#8DAA4E"/>`, 160 + r() * 90, 204 + r() * 30, 1, r() * 180);
    }
    if (o.type === 'rasmalai') {
      [[160, 226], [240, 228], [200, 216], [178, 242], [226, 242]].forEach(([x, y]) => { s += `<ellipse cx="${x}" cy="${y + 5}" rx="30" ry="11" fill="#E9D7B4"/><ellipse cx="${x}" cy="${y}" rx="30" ry="11" fill="#FBF3E1"/><ellipse cx="${x - 6}" cy="${y - 3}" rx="12" ry="3.5" fill="#fff" opacity=".7"/>`; });
      for (let i = 0; i < 18; i++) s += g(`<ellipse rx="4" ry="1.5" fill="#8DAA4E"/>`, 150 + r() * 100, 210 + r() * 34, 1, r() * 180);
      for (let i = 0; i < 12; i++) s += g(`<path d="M-5 0 Q0 -2 5 0" stroke="#E0791E" stroke-width="1.2" fill="none"/>`, 150 + r() * 100, 210 + r() * 34, 1, r() * 180);
      s += g(`<path d="M-9 -5 L8 -7 L11 4 L-6 7Z" fill="#DCD8D0" opacity=".9"/>`, 204, 214, 1, 10);
    }
    s += `<path d="M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy} C${cx + rx - 4} ${cy + 70} ${cx + 60} ${cy + 98} ${cx} ${cy + 98} C${cx - 60} ${cy + 98} ${cx - rx + 4} ${cy + 70} ${cx - rx} ${cy} Z" fill="url(#${gc})"/>`;
    s += `<path d="M${cx - rx + 6} ${cy + 18} Q${cx} ${cy + 64} ${cx + rx - 6} ${cy + 18}" stroke="#C49A55" stroke-width="2.5" fill="none"/><path d="M${cx - rx + 14} ${cy + 30} Q${cx} ${cy + 74} ${cx + rx - 14} ${cy + 30}" stroke="#782F3A" stroke-width="1.5" stroke-dasharray="2 7" stroke-linecap="round" fill="none"/>`;
    s += `<path d="M${cx - rx + 2} ${cy + 2} A${rx - 2} ${ry - 2} 0 0 0 ${cx + rx - 2} ${cy + 2}" stroke="#fff" stroke-opacity=".7" stroke-width="2" fill="none"/>`;
    return s;
  }

  /* ---------- tiered celebration cake ---------- */
  function tiered(o) {
    let s = shadow(200, 338, 172, 22) + plate(200, 324, 150, 24, '#FFFDF8');
    const tiers = o.tiers === 3 ? [[110, 234, 312], [80, 168, 234], [52, 112, 168]] : [[108, 216, 314], [74, 140, 216]];
    tiers.forEach(([rx, top, bot]) => {
      const ry = f1(rx * .19), id = uid('g');
      s += `<defs>${cyl(id, o.frost)}</defs><path d="M${200 - rx} ${top} V${bot} A${rx} ${ry} 0 0 0 ${200 + rx} ${bot} V${top}Z" fill="url(#${id})"/><ellipse cx="200" cy="${top}" rx="${rx}" ry="${ry}" fill="${shade(o.frost, .1)}"/>`;
      if (o.band) { const y = bot - 14; s += `<path d="M${200 - rx} ${y - 6} A${rx} ${ry} 0 0 0 ${200 + rx} ${y - 6} V${y} A${rx} ${ry} 0 0 1 ${200 - rx} ${y}Z" fill="${o.band}"/>`; }
      for (let x = 200 - rx + 6; x <= 200 + rx - 5; x += 9) s += `<circle cx="${f1(x)}" cy="${f1(ey(x, 200, bot, rx, ry) - 3)}" r="3.6" fill="${o.pearl || '#FFFDF8'}"/>`;
    });
    const fl = o.flowers || '#E9B9A4';
    const spots = o.tiers === 3 ? [[146, 176, 13], [128, 196, 10], [164, 190, 9], [258, 244, 14], [276, 262, 11], [240, 262, 9], [112, 300, 12]] : [[142, 150, 14], [124, 170, 11], [164, 168, 10], [262, 228, 15], [282, 248, 11], [244, 248, 10]];
    spots.forEach(([x, y, k], i) => { s += leaf(x - k, y + 4, 160 + i * 9) + leaf(x + k - 4, y + 6, 10 - i * 7); });
    spots.forEach(([x, y, k], i) => { s += rose(x, y, k, i % 3 === 2 ? shade(fl, .35) : fl); });
    const topY = tiers[tiers.length - 1][1], r = rng(hsh(o.topper));
    if (o.topper === 'candles') [-20, 0, 20].forEach((dx, i) => { const x = 200 + dx, y = topY - 2 + Math.abs(dx) * .1; s += `<rect x="${x - 3.5}" y="${f1(y - 40)}" width="7" height="40" rx="2" fill="${i === 1 ? '#C49A55' : '#FFF9F0'}" stroke="#E9B9A4" stroke-width="1"/><path d="M${x} ${f1(y - 58)} C${x + 7} ${f1(y - 48)} ${x + 4} ${f1(y - 42)} ${x} ${f1(y - 42)} C${x - 4} ${f1(y - 42)} ${x - 7} ${f1(y - 48)} ${x} ${f1(y - 58)}Z" fill="#F2B84B"/><circle cx="${x}" cy="${f1(y - 47)}" r="2.5" fill="#FFF2C9"/>`; });
    if (o.topper === 'heart') s += `<path d="M200 ${topY - 2} V${topY - 30}" stroke="#C49A55" stroke-width="2"/>` + g(`<path d="M0 12 C-18 0 -14 -16 0 -7 C14 -16 18 0 0 12Z" fill="#782F3A"/><path d="M-8 -6 C-6 -9 -3 -9 -1 -6" stroke="#fff" stroke-opacity=".4" stroke-width="2" fill="none"/>`, 200, topY - 40, 1.4);
    if (o.topper === 'gold') {
      for (let i = 0; i < 14; i++) s += flake(170 + r() * 60, topY - 6 + r() * 12, r() * 180, 1.6 + r());
      s += `<path d="M200 ${topY - 4} C196 ${topY - 26} 186 ${topY - 34} 176 ${topY - 38} M200 ${topY - 4} C204 ${topY - 26} 214 ${topY - 34} 224 ${topY - 38} M200 ${topY - 4} V${topY - 44}" stroke="#C49A55" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="200" cy="${topY - 46}" r="4" fill="#C49A55"/><circle cx="175" cy="${topY - 39}" r="3" fill="#C49A55"/><circle cx="225" cy="${topY - 39}" r="3" fill="#C49A55"/>`;
    }
    return s;
  }

  /* ---------- scene helpers ---------- */
  function tray() {
    let s = shadow(200, 318, 190, 26) + `<path d="M26 270 L374 270 L352 320 L48 320Z" fill="#3B2A24"/><path d="M26 270 L374 270 L370 262 L30 262Z" fill="#59413A"/><path d="M48 320 L352 320 L352 326 L48 326Z" fill="#2A1C18"/>`;
    s += g(croissant({ noShadow: true }), 20, 150, .42) + g(croissant({ noShadow: true }), 128, 146, .42) + g(croissant({ noShadow: true }), 236, 150, .42);
    s += g(croissant({ noShadow: true }), 66, 194, .44) + g(croissant({ noShadow: true }), 180, 192, .44);
    return s;
  }
  function doughBoard() {
    const r = rng(42), gid = uid('g');
    let s = shadow(200, 322, 190, 24);
    s += `<rect x="40" y="228" width="320" height="96" rx="20" fill="#A87446" transform="rotate(-4 200 276)"/><rect x="40" y="222" width="320" height="96" rx="20" fill="#C99A68" transform="rotate(-4 200 270)"/>`;
    for (let i = 0; i < 5; i++) s += `<path d="M60 ${238 + i * 16} Q200 ${226 + i * 16 + r() * 8} 340 ${224 + i * 16}" stroke="#A97A4C" stroke-width="1.2" fill="none" opacity=".6" transform="rotate(-4 200 270)"/>`;
    s += `<defs>${rad(gid, '#F6E7CF', { cx: .4, cy: .3, r: .8, lt: .3, dk: -.12 })}</defs><ellipse cx="190" cy="250" rx="86" ry="46" fill="url(#${gid})"/><path d="M130 236 Q190 218 248 236" stroke="#E4CFAD" stroke-width="3" fill="none" opacity=".8"/>`;
    for (let i = 0; i < 140; i++) s += `<circle cx="${f1(60 + r() * 280)}" cy="${f1(220 + r() * 90)}" r="${f1(.6 + r() * 1.6)}" fill="#fff" opacity="${f1(.4 + r() * .5)}"/>`;
    s += g(`<rect x="-150" y="-13" width="300" height="26" rx="13" fill="#D9B07A"/><rect x="-150" y="-13" width="300" height="9" rx="4.5" fill="#fff" opacity=".2"/><rect x="-200" y="-7" width="52" height="14" rx="7" fill="#B98552"/><rect x="148" y="-7" width="52" height="14" rx="7" fill="#B98552"/>`, 214, 316, .8, -12);
    return s;
  }
  function emptyPlate() {
    const r = rng(9);
    let s = shadow(200, 300, 170, 26) + plate(200, 270, 150, 40) + `<ellipse cx="200" cy="270" rx="118" ry="28" fill="none" stroke="#EADBC2" stroke-width="1.5"/>`;
    for (let i = 0; i < 18; i++) s += `<circle cx="${f1(150 + r() * 110)}" cy="${f1(258 + r() * 24)}" r="${f1(1.2 + r() * 2.4)}" fill="${['#5A3426', '#B98250', '#F3E0C4'][i % 3]}"/>`;
    s += g(`<rect x="-4" y="-70" width="8" height="120" rx="4" fill="#CDB69A"/><path d="M-12 -110 V-80 Q0 -66 12 -80 V-110 M-4 -110 V-84 M4 -110 V-84" stroke="#CDB69A" stroke-width="5" fill="none" stroke-linecap="round"/>`, 330, 250, .8, 24);
    return s;
  }

  const DRAW = { cake, slice, cupcake: o => cupcake(o, true), cupcakes, croissant, croissants, patty, donut: donutSolo, donuts, bread, cookie: cookies, jar: o => jar(o), jars, bowl, tiered, tray, dough: doughBoard, empty: emptyPlate };

  /** Render a product art spec into a full SVG. w/h let wide tiles crop gracefully. */
  function art(o, { w = 400, h = 400, label = '', lift = 0, scale = 1 } = {}) {
    const bg = o.bg || '#F4E5C8', tx = (w - 400) / 2 + 200 * (1 - scale), ty = (h - 400) / 2 - lift + 200 * (1 - scale);
    const body = (DRAW[o.k] || cake)(o);
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" ${label ? `role="img" aria-label="${label.replace(/"/g, '&quot;')}"` : 'aria-hidden="true"'}>${backdrop(w, h, bg, o.table, ty + 264 * scale)}<g transform="translate(${f1(tx)} ${f1(ty)})${scale !== 1 ? ` scale(${scale})` : ''}">${body}</g></svg>`;
  }

  /** Second view for hover / thumbnails. */
  function altSpec(o) {
    const swap = { cake: 'slice', cupcake: 'cupcakes', croissant: 'croissants', donut: 'donuts', jar: 'jars' };
    const dark = rgb(o.bg || '#F4E5C8').reduce((a, b) => a + b) < 300;
    const bg = dark ? mix(o.bg, '#782F3A', .45) : mix(o.bg || '#F4E5C8', '#E9B9A4', .38);
    const n = { ...o, bg, table: undefined };
    if (swap[o.k]) n.k = swap[o.k];
    if (o.k === 'bread') n.slices = true;
    if (o.k === 'cookie') n.stack = true;
    return n;
  }

  /* ---------- hero scene ---------- */
  function hero() {
    const W = 480, H = 600, a = uid('g'), b = uid('g'), r = rng(5);
    let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Chocolate fudge cake on a cake stand, with a cupcake, croissant and donut on a marble counter">`;
    s += `<defs><radialGradient id="${a}" cx=".62" cy=".32" r=".85"><stop offset="0" stop-color="#FFF7EA"/><stop offset=".6" stop-color="#F4E5C8"/><stop offset="1" stop-color="#E6CDA6"/></radialGradient><linearGradient id="${b}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8F1E6"/><stop offset="1" stop-color="#E9DAC3"/></linearGradient></defs>`;
    s += `<rect width="${W}" height="${H}" fill="url(#${a})"/>`;
    // back shelf
    s += `<rect x="0" y="236" width="${W}" height="10" fill="#D9BF96"/><rect x="0" y="246" width="${W}" height="6" fill="#C4A57A" opacity=".6"/>`;
    s += g(jar({ layers: [['#C8955A', 2], ['#FBF1DC', 4], ['#C2344A', 1]], top: 'berry' }), 20, 104, .42);
    s += g(jar({ layers: [['#B98250', 2], ['#F6EBD9', 2], ['#B98250', 2], ['#F6EBD9', 2.4]], top: 'cocoa' }), 76, 104, .42);
    s += g(bread({ type: 'boule' }), 336, 108, .4);
    // counter
    s += `<rect y="430" width="${W}" height="170" fill="url(#${b})"/><rect y="430" width="${W}" height="2" fill="#fff" opacity=".75"/>`;
    s += `<path d="M0 470 C80 462 140 500 230 486 S380 520 480 500" stroke="#D8C6A8" stroke-width="1.2" fill="none" opacity=".7"/><path d="M40 560 C120 540 200 578 300 552 S420 566 480 548" stroke="#D8C6A8" stroke-width="1" fill="none" opacity=".6"/>`;
    // stand
    s += shadow(300, 446, 128, 14, .38);
    s += `<ellipse cx="300" cy="442" rx="54" ry="10" fill="#E9DFCF"/><path d="M286 378 C286 404 272 424 262 440 L338 440 C328 424 314 404 314 378Z" fill="#FFFDF8"/><path d="M296 380 C296 404 288 424 282 438" stroke="#fff" stroke-width="3" opacity=".7" fill="none"/>`;
    s += `<ellipse cx="300" cy="378" rx="150" ry="24" fill="#E3D6C1"/><ellipse cx="300" cy="372" rx="150" ry="24" fill="#FFFDF8"/><ellipse cx="300" cy="372" rx="150" ry="24" fill="none" stroke="#C49A55" stroke-width="1.6"/>`;
    s += g(cake({ frost: '#4B2A20', drip: '#2B1510', top: '#2E1712', rosette: '#5A3327', deco: 'choc', comb: true, noPlate: true }), 100, 70);
    // counter items
    s += g(donutSolo({ glaze: '#EFA3B2', sprinkles: ['#FFF9F0', '#C49A55', '#782F3A', '#8DAA4E'] }), -6, 352, .5);
    s += g(cupcake({ liner: '#E9B9A4', frost: '#F4B9C1', sponge: '#E7BE84', topping: 'strawberry' }), 2, 300, .62);
    s += g(croissant({ choc: true }), 214, 372, .56);
    s += strawberry(214, 540, 1.3, -20) + strawberry(238, 552, 1.1, 30) + strawberryHalf(196, 556, 1.2, 70);
    for (let i = 0; i < 26; i++) s += `<circle cx="${f1(150 + r() * 120)}" cy="${f1(500 + r() * 80)}" r="${f1(.6 + r() * 1.2)}" fill="#fff" opacity=".8"/>`;
    return s + '</svg>';
  }

  /* ---------- about scene ---------- */
  function about() {
    const W = 480, H = 600, a = uid('g'), r = rng(11);
    let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Baker's counter with a sourdough loaf, a jar of wheat, dough on a wooden board and a rolling pin">`;
    s += `<defs><radialGradient id="${a}" cx=".4" cy=".25" r=".9"><stop offset="0" stop-color="#FBE9DE"/><stop offset="1" stop-color="#E7C3AF"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${a})"/>`;
    for (let x = 0; x < W; x += 40) s += `<path d="M${x} 0 V380" stroke="#fff" stroke-opacity=".18" stroke-width="1"/>`;
    s += `<rect y="380" width="${W}" height="220" fill="#B98656"/><rect y="380" width="${W}" height="3" fill="#D7A976"/>`;
    for (let i = 0; i < 8; i++) s += `<path d="M0 ${400 + i * 26} Q240 ${392 + i * 26 + r() * 10} ${W} ${398 + i * 26}" stroke="#A47447" stroke-width="1.2" fill="none" opacity=".55"/>`;
    // wheat jar
    s += shadow(120, 386, 70, 10, .35) + `<path d="M74 250 L166 250 L160 378 Q120 386 80 378Z" fill="#F4E8D6"/><path d="M74 250 L166 250" stroke="#C49A55" stroke-width="3"/><path d="M80 300 Q120 312 162 300" stroke="#782F3A" stroke-width="1.5" stroke-dasharray="2 6" stroke-linecap="round" fill="none"/>`;
    [[96, -14], [110, -6], [124, 2], [136, 10], [148, 18]].forEach(([x, rot]) => {
      let st = `<path d="M0 0 V-150" stroke="#C9A25E" stroke-width="2"/>`;
      for (let k = 0; k < 7; k++) st += `<ellipse cx="-5" cy="${-150 + k * 9}" rx="4" ry="7" fill="#D9B46C" transform="rotate(-25 -5 ${-150 + k * 9})"/><ellipse cx="5" cy="${-146 + k * 9}" rx="4" ry="7" fill="#C9A25E" transform="rotate(25 5 ${-146 + k * 9})"/>`;
      s += g(st, x, 254, 1, rot);
    });
    s += g(bread({ type: 'boule' }), 214, 152, .66);
    s += g(doughBoard(), 30, 210, 1.05);
    s += g(`<ellipse rx="20" ry="25" fill="#F5E9D6"/><ellipse cx="-6" cy="-9" rx="5" ry="7" fill="#fff" opacity=".6"/>`, 70, 548) + g(`<ellipse rx="20" ry="25" fill="#E2B98E"/><ellipse cx="-6" cy="-9" rx="5" ry="7" fill="#fff" opacity=".4"/>`, 108, 560);
    return s + '</svg>';
  }

  return { art, altSpec, hero, about, shade, mix };
})();
