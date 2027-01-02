/* 에너지 체인 모니터 · 작은 SVG 도형 (색은 CSS 토큰, 방향색은 변화 숫자에만) */
(function (root) {
'use strict';
const M = root.MonitorModel;
const isNum = v => typeof v === 'number' && isFinite(v);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const f = (v, d) => isNum(v) ? M.fnum(v, d) : '—';
const fs = (v, d) => isNum(v) ? M.fsg(v, d) : '—';
const tOf = M.tOf;
function ext(vals, pad) { const a = vals.filter(isNum); if (!a.length) return [0, 1]; let lo = Math.min(...a), hi = Math.max(...a); if (lo === hi) { lo -= 1; hi += 1; } const p = (hi - lo) * (pad == null ? 0.06 : pad); return [lo - p, hi + p]; }
const sc = (d, r) => v => r[0] + (v - d[0]) / (d[1] - d[0] || 1) * (r[1] - r[0]);
function ticks(lo, hi, n) { const step0 = (hi - lo) / (n || 4); const p = Math.pow(10, Math.floor(Math.log10(step0))); const m = step0 / p; const step = (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p; const out = []; for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(10)); return out; }
const dg = v => Math.abs(v) >= 1000 ? 0 : Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2;
const pathOf = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('');
const segPaths = pts => { const out = []; let cur = []; for (const p of pts) { if (p && isNum(p[1])) cur.push(p); else if (cur.length) { out.push(cur); cur = []; } } if (cur.length) out.push(cur); return out.map(pathOf).join(''); };
const dirCls = v => !isNum(v) || v === 0 ? '' : v > 0 ? 'up' : 'dn';
const arrow = v => !isNum(v) ? '' : v > 0 ? '▲' : v < 0 ? '▼' : '·';

/* 행 안 위치 띠: 범위 · 순위 · 비율 · 배수 · 구간 */
function strip(pos, w, h) {
  w = w || 92; h = h || 14; if (!pos) return '<svg class="strip" width="' + w + '" height="' + h + '"></svg>';
  const y = h / 2; let s = '';
  if (pos.kind === 'band') {
    const d = ext([pos.min, pos.max, pos.cur, pos.prev], 0.04); const x = sc(d, [3, w - 3]);
    s += `<line class="st-bar" x1="${x(pos.min)}" x2="${x(pos.max)}" y1="${y}" y2="${y}"/><line class="st-avg" x1="${x(pos.avg)}" x2="${x(pos.avg)}" y1="${y - 4}" y2="${y + 4}"/>`;
    if (isNum(pos.prev)) s += `<circle class="st-prev" cx="${x(pos.prev)}" cy="${y}" r="3"/>`;
    s += `<circle class="st-cur" cx="${x(pos.cur)}" cy="${y}" r="3.4"/>`;
  } else if (pos.kind === 'rank') {
    const x = v => 3 + (pos.N > 1 ? (pos.N - v) / (pos.N - 1) : 0.5) * (w - 6);
    const xm = sc([pos.min, pos.max], [3, w - 3]);
    s += `<line class="st-rail" x1="3" x2="${w - 3}" y1="${y}" y2="${y}"/><line class="st-avg" x1="${xm(pos.med)}" x2="${xm(pos.med)}" y1="${y - 4}" y2="${y + 4}"/><circle class="st-cur" cx="${xm(pos.cur)}" cy="${y}" r="3.4"/>`;
  } else if (pos.kind === 'ratio') {
    const mx = Math.max(125, pos.cur * 1.05); const x = sc([0, mx], [3, w - 3]);
    s += `<rect class="st-fill" x="3" y="${y - 3}" width="${Math.max(0, x(pos.cur) - 3)}" height="6"/><line class="st-ref" x1="${x(100)}" x2="${x(100)}" y1="1" y2="${h - 1}"/>`;
  } else if (pos.kind === 'multiple') {
    const lg = Math.log10; const d = [lg(0.5), lg(Math.max(2, pos.cur * 1.3))]; const x = v => sc(d, [3, w - 3])(lg(v));
    s += `<line class="st-rail" x1="3" x2="${w - 3}" y1="${y}" y2="${y}"/><line class="st-ref" x1="${x(1)}" x2="${x(1)}" y1="1" y2="${h - 1}"/><circle class="st-cur" cx="${x(pos.cur)}" cy="${y}" r="3.4"/>`;
  } else return '';
  return `<svg class="strip" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`;
}

/* 작은 선 */
function spark(pts, w, h, opt) {
  opt = opt || {}; w = w || 90; h = h || 22; const a = (pts || []).filter(p => p && isNum(p[1])); if (a.length < 2) return `<svg class="spark" width="${w}" height="${h}"></svg>`;
  const xs = a.map((p, i) => typeof p[0] === 'string' ? tOf(p[0]) : i); const ys = a.map(p => opt.log ? Math.log10(p[1]) : p[1]);
  const x = sc([Math.min(...xs), Math.max(...xs)], [1, w - 3]), y = sc(ext(ys.concat(opt.zero ? [0] : []), 0.08), [h - 2, 2]);
  let z = ''; if (opt.zero) { const yz = y(0); z = `<line class="ax-zero" x1="0" x2="${w}" y1="${yz}" y2="${yz}"/>`; }
  const P = a.map((p, i) => [x(xs[i]), y(ys[i])]);
  return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${z}<path class="ln-main" d="${pathOf(P)}"/><circle class="st-cur" cx="${P[P.length - 1][0]}" cy="${P[P.length - 1][1]}" r="2.2"/></svg>`;
}

/* 여러 선 (날짜·월 축). v.roomy: 아래 여백을 넓혀 맨 아래 세로 눈금 글자가 가로 날짜 글자에 닿지 않게 하고,
 * 끝 라벨을 글자 높이(16px)만큼 띄우며 그림 아래로 밀리면 위로 올린다. 지금은 ⑨ EU LNG 터미널 그림(euGas)만 쓴다 */
function lines(v, W, H) {
  W = W || 500; H = H || 200; const pad = {l: 38, r: 64, t: 8, b: v.roomy ? 26 : 20};
  /* 끝 라벨 자리: 가장 긴 라벨 길이만큼(최대 120px) */
  const endLen = Math.max(0, ...(v.series || []).map(s => { const p = (s.pts || []).filter(q => isNum(q[1])); return p.length ? (s.name + ' ' + f(p[p.length - 1][1], dg(p[p.length - 1][1]))).length : 0; }));
  pad.r = Math.min(120, Math.max(64, endLen * 6.4 + 10));
  const ser = v.series.map(s => ({...s, pts: (s.pts || []).filter(p => isNum(p[1])).map(p => [tOf(p[0]), v.log ? Math.log10(p[1]) : p[1], p[1]])})).filter(s => s.pts.length);
  if (!ser.length) return '<p class="miss">미수집</p>';
  const xs = ser.flatMap(s => s.pts.map(p => p[0])), ys = ser.flatMap(s => s.pts.map(p => p[1])).concat(v.zero ? [0] : []);
  const xd = [Math.min(...xs), Math.max(...xs)], yd = ext(ys, 0.06);
  const x = sc(xd, [pad.l, W - pad.r]), y = sc(yd, [H - pad.b, pad.t]);
  let g = '';
  const tk = ticks(yd[0], yd[1], 4); const st = tk.length > 1 ? Math.abs(tk[1] - tk[0]) : 1; const td = st >= 1 ? 0 : st >= 0.1 ? 1 : 2;
  for (const t of tk) { g += `<line class="grid" x1="${pad.l}" x2="${W - pad.r}" y1="${y(t)}" y2="${y(t)}"/><text class="ax" x="${pad.l - 4}" y="${y(t) + 3}" text-anchor="end">${v.log ? f(Math.pow(10, t), 0) : f(t, td)}</text>`; }
  if (v.zero && yd[0] < 0 && yd[1] > 0) g += `<line class="ax-zero" x1="${pad.l}" x2="${W - pad.r}" y1="${y(0)}" y2="${y(0)}"/>`;
  const span = xd[1] - xd[0]; const dd = new Date(xd[0]); const n = 5;
  for (let i = 0; i <= n; i++) { const t = xd[0] + span * i / n; const d = new Date(t).toISOString(); const lab = span > 400 * 864e5 ? d.slice(2, 4) + '.' + (+d.slice(5, 7)) : (+d.slice(5, 7)) + '.' + (+d.slice(8, 10)); g += `<text class="ax" x="${x(t)}" y="${H - 5}" text-anchor="middle">${lab}</text>`; }
  let ly = [];
  ser.forEach((s, i) => { const P = s.pts.map(p => [x(p[0]), y(p[1])]); g += `<path class="${s.alt ? 'ln-alt' : 'ln-main'}${s.dash ? ' dash' : ''}" d="${pathOf(P)}"/>`; const L = P[P.length - 1]; ly.push({y: L[1], x: L[0], t: s.name + ' ' + f(s.pts[s.pts.length - 1][2], dg(s.pts[s.pts.length - 1][2]))}); });
  const gap = v.roomy ? 16 : 11;
  ly.sort((a, b) => a.y - b.y); for (let i = 1; i < ly.length; i++) if (ly[i].y - ly[i - 1].y < gap) ly[i].y = ly[i - 1].y + gap;
  if (v.roomy && ly.length) { const over = ly[ly.length - 1].y - (H - pad.b - 3); if (over > 0) ly.forEach(l => { l.y -= over; }); }
  ly.forEach(l => { g += `<text class="lab" x="${W - pad.r + 4}" y="${l.y + 3}">${esc(l.t)}</text>`; });
  /* v.src: 그림 아래 자료 줄(인용 조건이 있는 원천). 글자로 두어 툴팁이 없는 휴대폰에서도 보인다 */
  return `<figure class="chart"><figcaption>${esc(v.title || '')}</figcaption><svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMinYMin meet">${g}</svg>${v.src ? `<p class="src-t">${esc(v.src)}</p>` : ''}</figure>`;
}

/* 달력 겹침 + 같은 기간 범위 (M3) */
function calband(v, W, H) {
  W = W || 500; H = H || 200; const pad = {l: 40, r: 52, t: 8, b: 20};
  const N = v.x === 'week' ? 53 : 12;
  const band = (v.band || []).slice(0, N);
  const all = []; band.forEach(b => b && all.push(b[0], b[2])); (v.cur || []).forEach(x => isNum(x) && all.push(x)); (v.prev || []).forEach(x => isNum(x) && all.push(x)); if (v.partial) all.push(v.partial.v); if (v.zero) all.push(0);
  const yd = ext(all, 0.05); const x = sc([0, N - 1], [pad.l, W - pad.r]), y = sc(yd, [H - pad.b, pad.t]);
  let g = '';
  for (const t of ticks(yd[0], yd[1], 4)) g += `<line class="grid" x1="${pad.l}" x2="${W - pad.r}" y1="${y(t)}" y2="${y(t)}"/><text class="ax" x="${pad.l - 4}" y="${y(t) + 3}" text-anchor="end">${f(t, dg(t))}</text>`;
  if (v.zero && yd[0] < 0) g += `<line class="ax-zero" x1="${pad.l}" x2="${W - pad.r}" y1="${y(0)}" y2="${y(0)}"/>`;
  const up = [], dn = [], av = [];
  band.forEach((b, i) => { if (b && isNum(b[0])) { up.push([x(i), y(b[2])]); dn.push([x(i), y(b[0])]); av.push([x(i), y(b[1])]); } });
  if (up.length) g += `<path class="band" d="${pathOf(up)}L${dn.slice().reverse().map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L')}Z"/><path class="avg dash" d="${pathOf(av)}"/>`;
  const L = arr => (arr || []).slice(0, N).map((val, i) => isNum(val) ? [x(i), y(val)] : null);
  if (v.prev) g += `<path class="ln-alt" d="${segPaths(L(v.prev))}"/>`;
  if (v.cur) g += `<path class="ln-main thick" d="${segPaths(L(v.cur))}"/>`;
  const lastI = (v.cur || []).map((q, i) => isNum(q) ? i : -1).filter(i => i >= 0).pop();
  if (lastI != null) g += `<circle class="st-cur" cx="${x(lastI)}" cy="${y(v.cur[lastI])}" r="3.5"/>`;
  if (v.partial) { const i = +v.partial.m.slice(5, 7) - 1; g += `<circle class="st-prev" cx="${x(i)}" cy="${y(v.partial.v)}" r="3.5"/><text class="lab" x="${x(i) + 5}" y="${y(v.partial.v) - 5}">${(+v.partial.m.slice(5, 7))}월(${v.partial.n}일)</text>`; }
  const labs = v.x === 'week' ? [1, 10, 20, 30, 40, 50] : [1, 3, 5, 7, 9, 11];
  labs.forEach(k => g += `<text class="ax" x="${x(k - 1)}" y="${H - 5}" text-anchor="middle">${k}${v.x === 'week' ? '주' : '월'}</text>`);
  const key = `<span class="key">${v.noBand ? '' : '<i class="k-band"></i>범위 <i class="k-avg"></i>평균 '}<i class="k-main"></i>${esc(v.curLabel || '')} ${v.prev ? '<i class="k-alt"></i>' + esc(v.prevLabel || '') : ''}</span>`;
  return `<figure class="chart"><figcaption>${esc(v.title)} ${key}</figcaption><svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMinYMin meet">${g}</svg></figure>`;
}

/* 부호 있는 쌓기 막대 + 합계 눈금 (M6) */
function signedStack(items, W, unit, d) {
  W = W || 500; d = d == null ? 2 : d; const rowH = 46, H = items.length * rowH + 18, l = 124, r = W - 16;
  const all = items.flatMap(it => { let p = 0, n = 0; it.parts.forEach(s => { if (s.v > 0) p += s.v; else n += s.v; }); return [p, n, it.total]; });
  const m = Math.max(...all.map(Math.abs).filter(isNum), 1e-9) * 1.1; const x = sc([-m, m], [l, r]);
  let g = `<line class="ax-zero" x1="${x(0)}" x2="${x(0)}" y1="4" y2="${H - 18}"/>`;
  items.forEach((it, i) => {
    const yy = 8 + i * rowH; let p = 0, n = 0;
    g += `<text class="lab b" x="0" y="${yy + 13}">${esc(it.name)}</text>`;
    (it.note ? String(it.note).split(' · ') : []).slice(0, 2).forEach((t, j) => g += `<text class="ax" x="0" y="${yy + 25 + j * 11}">${esc(t)}</text>`);
    it.parts.forEach((s, k) => { if (!isNum(s.v)) return; const a = s.v >= 0 ? p : n; const b = a + s.v; if (s.v >= 0) p = b; else n = b; const x0 = Math.min(x(a), x(b)), w = Math.abs(x(b) - x(a)); g += `<rect class="seg seg${k}" x="${x0}" y="${yy + 2}" width="${Math.max(w, 0.8)}" height="16"/>`; if (w > 34) g += `<text class="seglab${k === 1 ? ' inv' : ''}" x="${x0 + w / 2}" y="${yy + 14}" text-anchor="middle">${fs(s.v, d)}</text>`; });
    if (isNum(it.total)) g += `<line class="tot" x1="${x(it.total)}" x2="${x(it.total)}" y1="${yy - 2}" y2="${yy + 24}"/><text class="lab ${dirCls(it.total)}" x="${Math.max(l, Math.min(r, x(it.total)))}" y="${yy + 34}" text-anchor="${x(it.total) < l + 60 ? 'start' : x(it.total) > r - 60 ? 'end' : 'middle'}">합계 ${arrow(it.total)}${f(Math.abs(it.total), d)}</text>`;
  });
  [-m * 0.9, 0, m * 0.9].forEach(t => g += `<text class="ax" x="${x(t)}" y="${H - 4}" text-anchor="middle">${fs(t, d >= 2 ? 1 : 0)}</text>`);
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMinYMin meet">${g}</svg>`;
}

/* 비율 막대 (100 기준) */
function ratioBars(bars, W) {
  W = W || 500; const rowH = 22, H = bars.length * rowH + 18, l = 96, r = W - 60;
  const mx = Math.max(125, ...bars.map(b => b.v).filter(isNum)) * 1.02; const x = sc([0, mx], [l, r]);
  let g = '';
  bars.forEach((b, i) => {
    const yy = 4 + i * rowH; g += `<text class="lab${b.b ? ' b' : ''}" x="0" y="${yy + 12}">${esc(b.name)}</text>`;
    if (b.miss) g += `<rect class="hatch" x="${l}" y="${yy + 2}" width="${r - l}" height="13"/><text class="ax" x="${l + 6}" y="${yy + 12}">${esc(b.miss)}</text>`;
    else if (isNum(b.v)) g += `<rect class="${b.light ? 'bar-l' : 'bar'}" x="${l}" y="${yy + 2}" width="${x(b.v) - l}" height="13"/><text class="lab num" x="${x(b.v) + 4}" y="${yy + 12}">${f(b.v, 0)}%</text>`;
  });
  g += `<line class="st-ref" x1="${x(100)}" x2="${x(100)}" y1="0" y2="${H - 14}"/><text class="ax" x="${x(100)}" y="${H - 3}" text-anchor="middle">100 = 전년 같은 달</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMinYMin meet">${g}</svg>`;
}

/* 월 막대 (부호) */
function mbars(v, W, H) {
  W = W || 500; H = H || 160; const pad = {l: 40, r: 8, t: 10, b: 20}; const a = v.bars.filter(b => isNum(b[1])); if (!a.length) return '<p class="miss">미수집</p>';
  const yd = ext(a.map(b => b[1]).concat([0]), 0.1); const y = sc(yd, [H - pad.b, pad.t]); const bw = (W - pad.l - pad.r) / a.length;
  let g = ''; for (const t of ticks(yd[0], yd[1], 4)) g += `<line class="grid" x1="${pad.l}" x2="${W - pad.r}" y1="${y(t)}" y2="${y(t)}"/><text class="ax" x="${pad.l - 4}" y="${y(t) + 3}" text-anchor="end">${f(t, dg(t))}</text>`;
  g += `<line class="ax-zero" x1="${pad.l}" x2="${W - pad.r}" y1="${y(0)}" y2="${y(0)}"/>`;
  a.forEach((b, i) => { const x0 = pad.l + i * bw + 2; g += `<rect class="${i === a.length - 1 ? 'bar' : 'bar-l'}" x="${x0}" y="${Math.min(y(0), y(b[1]))}" width="${bw - 4}" height="${Math.abs(y(b[1]) - y(0))}"/>`; if (i % Math.ceil(a.length / 8) === 0 || i === a.length - 1) g += `<text class="ax" x="${x0 + bw / 2 - 2}" y="${H - 5}" text-anchor="middle">${b[0].slice(2, 4)}.${+b[0].slice(5, 7)}</text>`; });
  const L = a[a.length - 1]; g += `<text class="lab b" x="${W - pad.r}" y="${pad.t + 2}" text-anchor="end">${b2(L)}</text>`;
  function b2(L) { return (+L[0].slice(5, 7)) + '월 ' + fs(L[1], 2); }
  return `<figure class="chart"><figcaption>${esc(v.title)}</figcaption><svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMinYMin meet">${g}</svg></figure>`;
}

/* DOE SPR 공고 시점: 줄마다 공고 종류, 원 넓이 = 물량(백만 배럴). 입찰 공고는 빈 원(제시량), 계약·승인은 찬 원, 발표·경과는 옅은 원 */
function sprNotes(v, W, phone) {
  const ln = v.lanes || [], it = (v.items || []).filter(q => q && q.d && ln.some(l => l[0] === q.lane)); if (!ln.length || !it.length) return '<p class="miss">미수집</p>';
  const laneW = phone ? 96 : 112, rh = 42, H = 22 + ln.length * rh, t0 = M.tOf(v.from), t1 = M.tOf(v.to), x = sc([t0, t1], [laneW + 12, W - 14]);
  const mx = Math.max(...it.map(q => isNum(q.mb) ? q.mb : 0), 1), rad = q => isNum(q.mb) ? 2.5 + 11 * Math.sqrt(q.mb / mx) : 2.5;
  let g = '', gl = '';
  for (let t = Date.UTC(new Date(t0).getUTCFullYear(), new Date(t0).getUTCMonth() + 1, 1); t <= t1; t = Date.UTC(new Date(t).getUTCFullYear(), new Date(t).getUTCMonth() + 1, 1)) {
    const d = new Date(t); g += `<line class="grid" x1="${x(t)}" x2="${x(t)}" y1="4" y2="${H - 16}"/>`;
    if (!phone || d.getUTCMonth() % 2 === 0) g += `<text class="ax" x="${x(t)}" y="${H - 4}" text-anchor="middle">${d.getUTCMonth() === 0 ? String(d.getUTCFullYear()).slice(2) + '.' : ''}${d.getUTCMonth() + 1}월</text>`;
  }
  const lanes = ln.map(([k, name], i) => {
    const yc = 6 + i * rh + rh / 2; g += `<line class="grid" x1="${laneW}" x2="${W - 6}" y1="${yc}" y2="${yc}"/><text class="lab" x="0" y="${yc + 3}">${esc(name)}</text>`;
    /* 큰 원부터 그려 작은 원이 위에 온다. 작은 원의 중심이 이미 그린 큰 원 안에 들면 줄 안에서 위나 아래로 비킨다:
     * 중심이 큰 원 테두리에서 제 반지름의 절반만큼 밖에 오는 자리 가운데 가까운 쪽, 줄 밖으로는 나가지 않는다. 가로 자리(날짜)는 그대로다.
     * 그런 자리가 줄 안에 없으면(같은 무렵 크기가 비슷한 큰 원 둘) 줄 끝까지 비킨다: 위·아래 가운데 이미 그린 원 테두리에서 먼 쪽.
     * 그러면 아래 원도 초승달만큼 보인다. 같은 무렵 큰 원이 셋이면 가운데 원은 양옆 가장자리만 남는다(줄 높이 42px의 한계) */
    const cs = it.filter(q => q.lane === k).map(q => ({q, cx: x(M.tOf(q.d)), cy: yc, r: rad(q)})).sort((a, b) => b.r - a.r || (a.q.d < b.q.d ? -1 : 1)), done = [];
    cs.forEach(c => {
      const inside = cy => done.some(o => Math.hypot(c.cx - o.cx, cy - o.cy) < o.r), room = Math.max(0, rh / 2 - 1 - c.r);
      const edge = cy => Math.min(...done.map(o => Math.hypot(c.cx - o.cx, cy - o.cy) - o.r));
      if (inside(yc)) {
        const tries = done.filter(o => Math.abs(c.cx - o.cx) < o.r + c.r / 2).flatMap(o => { const h = Math.sqrt(Math.max(0, (o.r + c.r / 2) ** 2 - (c.cx - o.cx) ** 2)); return [o.cy - h - yc, o.cy + h - yc]; })
          .concat([-room, room]).map(d => Math.max(-room, Math.min(room, d))).filter(d => !inside(yc + d)).sort((a, b) => Math.abs(a) - Math.abs(b) || a - b);
        c.cy = yc + (tries.length ? tries[0] : [-room, room].reduce((a, b) => edge(yc + b) > edge(yc + a) + 1e-9 ? b : a));
      }
      done.push(c);
      g += `<circle class="${k === 'rfp' ? 'st-prev' : (k === 'note' ? 'bar-l' : 'bar') + ' sp-ring'}" cx="${c.cx.toFixed(1)}" cy="${c.cy.toFixed(1)}" r="${c.r.toFixed(1)}"><title>${esc(M.fdate(c.q.d) + ' ' + c.q.w + (c.q.q ? ' · ' + c.q.q : '') + (c.q.dw ? ' · 인도 ' + c.q.dw : ''))}</title></circle>`;
    });
    return {k, yc, cs};
  });
  /* 수 글자의 자리는 모든 줄의 원을 놓은 뒤에 고르고, 글자(gl)는 원을 다 그린 뒤에 그린다. 10px 글자의 상자는 한 자 6px, 기준선 위
   * 8.8px·아래 3.1px로 잡는다. Chromium getBBox는 화면 배율 2에서 위 8.82·아래 2.94(폰 위 8.15·아래 3.06)라 이 상자를 위로 0.02px까지만
   * 벗어나고, 배율 1에서는 0.4~1.1px 위로 올라간다(위 9.56·아래 2.21, 폰 위 9.17·아래 2.04). 한 자 폭은 6.01~6.06px이다. 숫자 획(위 7px·아래
   * 1px)은 어느 배율에서도 이 상자 안에 든다. 자리는 그릴 때처럼 0.1px로 맞춘 뒤 잰다. 자리마다 값을 매긴다. 제 원 말고 모든 원(같은 줄도:
   * 옆 자리는 줄 선 위라 같은 줄의 원이 있는 곳이다)마다 상자에 닿으면 0.1(다른 줄의 원 테두리가 수 사이로 지나면 점처럼 보인다)과 상자에
   * 덮인 넓이 몫(원을 세로 띠 8개로 잘라 잰다, 2% 안으로 맞는다)을 치고, 45%를 넘는 몫에는 1%마다 3을, 80%를 넘는 몫에는 1%마다 10을
   * 더 친다: 원을 반 넘게 덮는 자리는 여러 원에 조금씩 걸치는 자리보다 나쁘고, 원 하나를 다 가리는 값(366)이 원 둘을 85%씩 덮는 값의
   * 합(342)보다 커서 덜 가리는 쪽을 고른다. 다른 수와 겹친 넓이는 144px²(두 자리 수 상자)당 30으로 치고, 8px² 이상 겹치면 100(원을 80%
   * 덮는 값쯤)에 8px²를 넘는 1px²마다 10을 더 친다(수가 수를 가린다): 겹침을 피할 수 없어도 덜 겹치는 쪽을 고르고, 36px²(숫자 한 자 상자의
   * 반)를 더 겹치는 값이 원 하나를 다 가리는 값과 같다. 21px²보다 덜 닿는 두 수는 원 하나를 90% 넘게 덮는 값(236)보다 싸다: 1000을 치면
   * 작게 닿는 두 수 대신 원 둘을 가리고 그 위에 서로의 수를 얹었다(05.28 7.5·05.29 6 계약, 390px 폰). 거의 한 줄(세로로 6px 넘게
   * 겹침)에서 가로 틈이 2.5px 안 되는 두 수는 한 수로 읽혀('2653') 2를 더 친다: 원을 45%를 조금 넘게 덮는 값이라, 원을 반 가까이
   * 덮어야만 떼어 놓을 수 있으면 붙은 채로 둔다 */
  const {max, min, hypot} = Math, tw = s => 6 * s.length, all = lanes.flatMap(L => L.cs), labs = [];
  const box = ([lx, ly, a], s) => { const w = tw(s), x0 = a === 'start' ? lx : a === 'end' ? lx - w : lx - w / 2; return [x0, x0 + w, ly - 8.8, ly + 3.1]; };
  const area = (b, p) => max(0, min(b[1], p[1]) - max(b[0], p[0])) * max(0, min(b[3], p[3]) - max(b[2], p[2]));
  const cover = (b, me) => all.reduce((n, c) => { if (c === me || hypot(max(b[0] - c.cx, 0, c.cx - b[1]), max(b[2] - c.cy, 0, c.cy - b[3])) >= c.r) return n;
    const x0 = max(b[0], c.cx - c.r), dx = (min(b[1], c.cx + c.r) - x0) / 8; let h = 0;
    for (let i = 0.5; i < 8; i++) { const s = Math.sqrt(max(0, c.r * c.r - (x0 + i * dx - c.cx) ** 2)); h += max(0, min(b[3], c.cy + s) - max(b[2], c.cy - s)) * dx / (Math.PI * c.r * c.r); }
    return n + 0.1 + h + 300 * max(0, h - 0.45) + 1000 * max(0, h - 0.8); }, 0);
  const pair = (b, p) => { const a = area(b, p), v = min(b[3], p[3]) - max(b[2], p[2]), g = max(b[0], p[0]) - min(b[1], p[1]);
    return 30 * a / 144 + (a >= 8 ? 100 + 10 * (a - 8) : v > 6 && g < 2.5 ? 2 : 0); };
  lanes.forEach(({k, yc, cs}) => {
    /* 5백만 배럴 이상만 수를 적는다. 비킨 원은 비킨 쪽에, 비킨 원과 겹친 원은 그 반대쪽에, 그 밖의 가까운 원끼리는 위·아래로 번갈아 둔다.
     * 그 자리가 그림 위·아래 끝(축 글자)에 닿거나 이미 적은 수나 다른 원과 닿으면 반대쪽, 원 오른쪽 옆, 왼쪽 옆 차례로 옮긴다.
     * 비킨 원이 낀 짝은 반대쪽이 짝 원 쪽이라 옆을 먼저 본다. 다 닿으면 값이 가장 작은 자리. 글자는 바탕색 테두리(sp-lab)로 원 위에서도 읽힌다 */
    let lastX = -99, up = false;
    cs.slice().sort((a, b) => a.q.d < b.q.d ? -1 : 1).forEach(c => {
      const {q, cx, cy, r} = c; if (!isNum(q.mb) || q.mb < 5) return;
      const nb = cs.find(o => o !== c && o.cy !== yc && Math.abs(o.cx - cx) < o.r + r);
      up = cy !== yc ? cy < yc : nb ? nb.cy > yc : cx - lastX < 24 ? !up : true; lastX = cx;
      const s = f(q.mb, q.mb >= 10 ? 0 : 1), ab = [cx, cy - r - 3, 'middle'], be = [cx, cy + r + 10, 'middle'], [p, o] = up ? [ab, be] : [be, ab];
      const side = [[cx + r + 2, cy + 3.5, 'start'], [cx - r - 2, cy + 3.5, 'end']].filter(([lx, , a]) => a === 'start' ? lx + tw(s) <= W - 2 : lx - tw(s) >= laneW + 2);
      const cand = (cy !== yc || nb ? [p, ...side, o] : [p, o, ...side]).filter(([, ly, a]) => a !== 'middle' || ly >= 9 && ly <= H - 16)
        .map(([lx, ly, a]) => [Math.round(lx * 10) / 10, Math.round(ly * 10) / 10, a]);
      if (!cand.length) cand.push(p);
      const l = {c, s, cand, bx: cand.map(z => box(z, s))}; l.cc = l.bx.map(b => cover(b, c));
      const val = j => l.cc[j] + labs.reduce((n, m) => n + pair(l.bx[j], m.bx[m.k]), 0);
      l.k = cand.findIndex((z, j) => !val(j)); if (l.k < 0) l.k = cand.reduce((m, z, j) => val(j) < val(m) ? j : m, 0);
      labs.push(l);
    });
  });
  /* 한 수씩 차례로 고르면 앞의 수가 뒤의 수의 빈자리를 차지할 수 있다(빽빽한 무리). 자리끼리 닿을 수 있는 수를 한 묶음으로 보고, 값이
   * 남은 묶음은 이렇게 고친다. (1) 고른 자리에서 수 하나나, 서로 닿을 수 있는 수 둘을 옮겨 합이 줄면 옮기기를 되풀이한다(polish).
   * (2) 제 값만으로 그 합에 닿는 자리는 뺀다. (3) 원의 가로 자리 차례로 수를 하나씩 더해 가며 합이 가장 작은 자리 짝을 찾는다: 상태는
   * 뒤의 수와 닿을 수 있는 앞의 수들의 자리뿐이고, 남은 뒤의 수 어느 자리와도 더는 닿지 않는 자리는 하나로 친다(앞날이 같은 상태는 합이 작은
   * 것만 둔다). (1)의 합보다 작아질 수 없는 상태는 버리고, 상태가 2000개를 넘으면 지금까지의 합에 다음 수가 쥔 자리들 옆에서 적어도 치를
   * 값을 더한 값이 작은 2000개만 둔다(넘지 않으면 가장 작은 짝이 정확히 나온다). (4) 찾은 짝에서 다시 (1)을 한다. 더 작은 짝이 없으면
   * (1)의 자리를 둔다. 묶음 안에서는 처음에 빈자리를 찾은 수도 합이 줄면 옮겨진다 */
  const grp = labs.map((l, i) => i), top = i => grp[i] === i ? i : (grp[i] = top(grp[i]));
  labs.forEach((l, i) => labs.slice(0, i).forEach((m, j) => { if (l.bx.some(b => m.bx.some(p => pair(b, p) > 0))) grp[top(i)] = top(j); }));
  Object.values(labs.reduce((G, l, i) => ((G[top(i)] = G[top(i)] || []).push(l), G), {})).forEach(G => {
    if (G.reduce((n, l, i) => n + l.cc[l.k] + G.slice(0, i).reduce((h, m) => h + pair(l.bx[l.k], m.bx[m.k]), 0), 0) < 1e-9) return;
    G.sort((a, b) => a.c.cx - b.c.cx);
    const P = G.map(l => l.bx.map(b => G.map(m => m.bx.map(p => pair(b, p))))), ks = G.map(l => l.k), lo = G.map(l => min(...l.cc));
    const nb = G.map((l, i) => G.map((m, e) => e !== i && P[i].some(r => r[e].some(x => x > 0)))), adj = nb.map(r => r.flatMap((x, e) => x ? [e] : []));
    const d1 = (i, j) => adj[i].reduce((h, e) => h + P[i][j][e][ks[e]] - P[i][ks[i]][e][ks[e]], G[i].cc[j] - G[i].cc[ks[i]]);
    const polish = () => { for (let go = true; go;) { go = false;
      G.forEach((l, i) => l.cc.forEach((x, j) => { if (d1(i, j) < -1e-9) { ks[i] = j; go = true; } }));
      if (!go) G.forEach((l, i) => adj[i].forEach(e => { if (e > i) l.cc.forEach((x, j) => G[e].cc.forEach((y, k) => {
        if (!go && d1(i, j) + d1(e, k) + P[i][j][e][k] - P[i][j][e][ks[e]] - P[i][ks[i]][e][k] + P[i][ks[i]][e][ks[e]] < -1e-9) { ks[i] = j; ks[e] = k; go = true; } })); }));
    } };
    polish();
    const LO = lo.reduce((a, b) => a + b, 0), low = G.reduce((n, l, i) => n + l.cc[ks[i]] + adj[i].reduce((h, e) => e < i ? h + P[i][ks[i]][e][ks[e]] : h, 0), 0) - 1e-9;
    const ok = G.map((l, i) => l.cc.map(x => x - lo[i] + LO < low)), rest = lo.map((x, i) => lo.slice(i + 1).reduce((a, b) => a + b, 0));
    // last[i][j]: 자리 j의 수 i와 닿을 수 있는 남은 자리를 가진 가장 뒤의 수(그 뒤로는 이 자리가 무엇이든 같다)
    const last = G.map((l, i) => l.cc.map((x, j) => ok[i][j] ? adj[i].reduce((w, e) => e > w && G[e].cc.some((y, k) => ok[e][k] && P[i][j][e][k] > 0) ? e : w, i) : i));
    let S = [{c: 0, f: []}], F = [];
    G.forEach((l, t) => {
      const F2 = G.map((m, e) => e).filter(e => e <= t && last[e].some(w => w > t)), at = F2.map(e => F.indexOf(e)), qs = F.map((e, q) => q).filter(q => nb[t][F[q]]), T = new Map();
      S.forEach(s => l.cc.forEach((x, j) => { if (!ok[t][j]) return; let n = s.c + x; for (const q of qs) if (s.f[q] >= 0) n += P[t][j][F[q]][s.f[q]]; if (n + rest[t] >= low) return;
        const f = at.map((q, i) => { const k = q < 0 ? j : s.f[q]; return k >= 0 && last[F2[i]][k] > t ? k : -1; }), key = f.reduce((a, k) => a * 5 + k + 1, 0), o = T.get(key);
        if (!o || n < o.c) T.set(key, {c: n, f, j, s}); }));
      S = [...T.values()];
      if (S.length > 2000) { const u = t + 1, qa = F2.flatMap((e, q) => nb[u][e] ? [q] : []);
        for (const s of S) { let m = Infinity; G[u].cc.forEach((x, j) => { for (const q of qa) if (s.f[q] >= 0) x += P[u][j][F2[q]][s.f[q]]; if (x < m) m = x; }); s.b = s.c + m; }
        S = S.sort((a, b) => a.b - b.b).slice(0, 2000); }
      F = F2;
    });
    if (S.length) for (let s = S[0], t = G.length - 1; t >= 0; s = s.s, t--) ks[t] = s.j;
    polish(); G.forEach((l, i) => l.k = ks[i]);
  });
  labs.forEach(({cand, k, s}) => gl += `<text class="ax num sp-lab" x="${cand[k][0].toFixed(1)}" y="${cand[k][1].toFixed(1)}" text-anchor="${cand[k][2]}">${s}</text>`);
  /* 인도 기간은 원의 툴팁에도 있지만 폰에는 가리킬 곳이 없다. 기간을 준 공고만 최근 것부터 그림 아래 자료 줄(.src-t)에 적는다.
   * 공고 하나는 한 덩이(.sp-dw)라 줄은 공고 사이에서만 바뀐다. '·' 뒤는 줄바꿈 없는 공백이라 '·'는 다음 공고와 붙어 줄 끝에 홀로 남지 않는다 */
  const dws = it.filter(q => q.dw).sort((a, b) => (a.d < b.d) - (a.d > b.d));
  const dwl = dws.length ? `<p class="src-t">인도 기간: ${dws.map(q => `<span class="sp-dw">${esc(M.fdate(q.d) + ' ' + q.w + ' → ' + q.dw)}</span>`).join(' ·\u00a0')}</p>` : '';
  return `<figure class="chart"><figcaption>${esc(v.title)}${v.sum ? ' · ' + esc(v.sum) : ''}</figcaption><svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMinYMin meet">${g}${gl}</svg>${dwl}</figure>`;
}

/* 미국 LNG 액화능력: 가동(예정) 연도별 기저 능력(Bcf/d)을 상태별로 쌓는다. 볼 두 해(hi)는 띠로 둔다 */
function lngCap(v, W, phone) {
  const bs = (v.bars || []).filter(b => Array.isArray(b) && isNum(b[1])); if (!bs.length) return '<p class="miss">미수집</p>';
  const PARTS = [['op', 'lc-op', '상업 운전'], ['cm', 'lc-cm', '시운전'], ['uc', 'lc-uc', '건설 중'], ['un', 'lc-un', '상태 나눔 없음']];
  const used = PARTS.filter(([k]) => bs.some(b => b[2] && b[2][k] > 0));
  const H = 196, pad = {l: 34, r: 8, t: 16, b: 38}, mx = Math.max(...bs.map(b => b[1]), 0.1) * 1.14, y = sc([0, mx], [H - pad.b, pad.t]), bw = (W - pad.l - pad.r) / bs.length;
  let g = '';
  ticks(0, mx, 4).forEach(t => g += `<line class="grid" x1="${pad.l}" x2="${W - pad.r}" y1="${y(t)}" y2="${y(t)}"/><text class="ax" x="${pad.l - 4}" y="${y(t) + 3}" text-anchor="end">${f(t, 1)}</text>`);
  bs.forEach((b, i) => {
    const x0 = pad.l + i * bw, on = Array.isArray(v.hi) && b[0] >= v.hi[0] && b[0] <= v.hi[1];
    if (on) g += `<rect class="band" x="${x0.toFixed(1)}" y="${pad.t - 12}" width="${bw.toFixed(1)}" height="${H - pad.b - pad.t + 12}"/>`;
    let acc = 0;
    /* 쌓인 칸 사이 1px 틈: 위 칸의 아래 끝을 1px 올린다(아주 얇은 칸도 0.5px는 남긴다) */
    PARTS.forEach(([k, cls]) => { const q = b[2] && isNum(b[2][k]) ? b[2][k] : 0; if (q <= 0) return; const top = +y(acc + q).toFixed(1), bot = +(y(acc) - (acc > 0 ? 1 : 0)).toFixed(1);
      g += `<rect class="${cls}" x="${(x0 + 3).toFixed(1)}" y="${top}" width="${Math.max(1, bw - 6).toFixed(1)}" height="${Math.max(0.5, bot - top).toFixed(1)}"/>`; acc += q; });
    if (b[1] > 0) g += `<text class="lab num" x="${(x0 + bw / 2).toFixed(1)}" y="${(y(b[1]) - 3).toFixed(1)}" text-anchor="middle">${f(b[1], 2)}</text>`;
    g += `<text class="ax${on ? ' b' : ''}" x="${(x0 + bw / 2).toFixed(1)}" y="${H - pad.b + 12}" text-anchor="middle">${phone ? String(b[0]).slice(2) : b[0]}</text>`;
  });
  let lx = pad.l; used.forEach(([, cls, name]) => { g += `<rect class="${cls}" x="${lx}" y="${H - 13}" width="9" height="9"/><text class="ax" x="${lx + 12}" y="${H - 5}">${esc(name)}</text>`; lx += 20 + name.length * 10; });
  if (Array.isArray(v.hi) && isNum(v.sum)) g += `<text class="ax b" x="${W - pad.r}" y="${H - 5}" text-anchor="end">${v.hi[0]}–${v.hi[1]} 합 ${f(v.sum, 2)}</text>`;
  return `<figure class="chart"><figcaption>${esc(v.title)}</figcaption><svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMinYMin meet">${g}</svg></figure>`;
}

/* 전년 같은 날: 한 해 전 같은 달·일(2월 29일은 28일). 아니면 그 날짜(ETL 이 그날이 없어 사흘 안의 앞날을 쓴 때). 날짜가 없으면 같은 날로 본다.
 * EU와 주요국 그림(gasCountries)과 가스 탐색 목록(gasList)이 함께 쓴다 */
const yLab = (d, y) => { const s = (v, a, b) => typeof v === 'string' ? v.slice(a, b) : '';
  return !s(y, 0, 4) || (+s(y, 0, 4) === +s(d, 0, 4) - 1 && (s(y, 5) === s(d, 5) || (s(d, 5) === '02-29' && s(y, 5) === '02-28'))) ? '전년 같은 날' : M.fdate(y); };

/* ⑨ EU와 주요국 가스 저장률: 줄마다 전년 같은 날(빈 원)에서 최신(찬 원)까지 선, 오른쪽에 최신 값과 전년 대비 %p. 가로 = 0~100%.
 * 저장률은 신고 작업가스 용량 대비라 100%를 넘을 수 있다: 그때는 가로축 끝을 가장 큰 값까지 늘려 원이 값 칸에 들어가지 않게 한다.
 * 가스일이 EU 합계와 다른 나라는 값 뒤에 *를 달고 그림 아래에 그 날짜를 적는다.
 * 전년 값의 가스일(yd)이 그 줄 가스일의 한 해 전 같은 달·일이 아니면 툴팁에 그 날짜를 적고, 그런 줄이 하나라도 있으면 범례는 '전년 값'이다
 * (제목은 모델이 같은 규칙으로 정한다. 가스 탐색 목록과 같다) */
function gasCountries(v, W, phone) {
  const rs = (v.rows || []).filter(r => r && isNum(r.full)); if (!rs.length) return '<p class="miss">미수집</p>';
  const hi = Math.max(100, ...rs.flatMap(r => [r.full, r.ya]).filter(isNum));
  const l = phone ? 64 : 84, rt = phone ? 96 : 108, rowH = 20, top = 6, bot = top + rs.length * rowH, H = bot + 16, x = sc([0, hi], [l, W - rt]);
  const day = d => M.fdate(d), odd = rs.filter(r => r.date && v.date && r.date !== v.date);
  const same = rs.every(r => !isNum(r.ya) || yLab(r.date, r.yd) === '전년 같은 날');
  let g = '';
  [0, 25, 50, 75, 100].forEach(t => g += `<line class="grid" x1="${x(t)}" x2="${x(t)}" y1="${top - 2}" y2="${bot}"/><text class="ax" x="${x(t)}" y="${bot + 12}" text-anchor="middle">${t}%</text>`);
  rs.forEach((r, i) => {
    const y = top + i * rowH + rowH / 2, tip = r.name + ' ' + day(r.date) + ' ' + f(r.full, 1) + '%' + (isNum(r.ya) ? ' · ' + yLab(r.date, r.yd) + ' ' + f(r.ya, 1) + '%' : '');
    g += `<text class="lab${r.b ? ' b' : ''}" x="0" y="${y + 3.5}">${esc(r.name)}</text>`;
    if (isNum(r.ya)) g += `<line class="gd-l" x1="${x(r.ya).toFixed(1)}" x2="${x(r.full).toFixed(1)}" y1="${y}" y2="${y}"/><circle class="st-prev" cx="${x(r.ya).toFixed(1)}" cy="${y}" r="3.5"><title>${esc(tip)}</title></circle>`;
    g += `<circle class="st-cur" cx="${x(r.full).toFixed(1)}" cy="${y}" r="4"><title>${esc(tip)}</title></circle>`;
    g += `<text class="lab num${r.b ? ' b' : ''}" x="${W - rt + 8}" y="${y + 3.5}">${f(r.full, 1)}%${odd.includes(r) ? '*' : ''}</text>`;
    if (isNum(r.yoy)) g += `<text class="lab num ${dirCls(+r.yoy.toFixed(1))}" x="${W - 2}" y="${y + 3.5}" text-anchor="end">${fs(r.yoy, 1)}%p</text>`;
  });
  const key = `<span class="key"><i class="k-cd"></i>최신 <i class="k-pv"></i>${same ? '전년 같은 날' : '전년 값'}</span>`;
  return `<figure class="chart"><figcaption>${esc(v.title)} ${key}</figcaption><svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMinYMin meet">${g}</svg>${odd.length ? `<p class="src-t">* 가스일: ${esc(odd.map(r => r.name + ' ' + day(r.date)).join(', '))} (EU 합계 ${esc(day(v.date))})</p>` : ''}</figure>`;
}

/* ⑨ EU 저장 탭: 같은 날 범위(calband, 범위가 없으면 그 까닭), EU와 주요국(gasCountries), GIE AGSI+ 값이 이전 실행 값이거나 늦은 까닭,
 * EU LNG 터미널 재고·송출(lines), GIE ALSI 값의 같은 까닭. 까닭은 그 원천의 마지막 그림 안 맨 아래에 그림 아래 자료 줄(.src-t)로 적는다 */
function euGas(v, W, phone) {
  const inFig = (html, t) => t && html ? html.replace(/<\/figure>$/, `<p class="src-t">${esc(t)}</p></figure>`) : html;
  const cal = v.cal ? inFig(calband(v.cal, W, 210), v.cal.note) : '', ctry = v.countries ? gasCountries(v.countries, W, phone) : '';
  const eu = ctry ? (cal ? `<div class="calwrap">${cal}</div>` : '') + inFig(ctry, v.euNote) : cal ? `<div class="calwrap">${inFig(cal, v.euNote)}</div>` : '';
  const lng = (v.lng || []).map(x => lines({...x, roomy: true}, W, 150));
  if (lng.length) lng[lng.length - 1] = inFig(lng[lng.length - 1], v.lngNote);
  return eu + lng.join('') || '<p class="miss">미수집</p>';
}

/* ⑨ 가스 탐색 목록의 EU·일본 가스 저장 줄(gas_storage). 줄 모양은 위의 난방도일 줄과 같다: 이름 · 굵은 값 · 막대(세로 눈금 = 비교값) · 작은 글자(날짜).
 * EU 지하 저장률·LNG 터미널 재고: 굵은 값 = %, 막대 = 0~100%(값 자체라 비교값이 없어도 그린다), 눈금 = 전년 같은 날. 눈금이 있는 줄이 있을 때만 제목에 눈금을 적는다.
 * 눈금 가운데 하나라도 앞날 값이면 제목은 '눈금 = 전년 값'이다.
 * 전년 값이 한 해 전 같은 달·일이 아니면(ETL 이 그날이 없어 사흘 안의 앞날을 쓴 때) 툴팁에 그 날짜를 적는다(모델의 맥락 행과 같다).
 * 일본 발전용 LNG 재고: 굵은 값 = 만 톤(지수가 아니다), 막대 = 그달 말 과거 평균 대비(눈금 = 평균, 막대 끝 = 평균의 두 배).
 * 일본 막대는 비교값(그달 말 평균)이 없으면 그리지 않는다(빈 막대는 0으로 읽힌다). 그림과 전년 값은 '모델 그림'의 EU 저장·일본 LNG 탭.
 * 이전 실행 값(carried)인 줄은 이름 뒤에 *를 달고 툴팁에 그 까닭을, 목록 아래에 '* 이전 실행 값: 줄 이름(까닭)'을 적는다(툴팁이 없는 폰에서도 보인다).
 * 최신 가스일 값이 범위 밖이라 ETL 이 그 날을 뺀 줄(bad_values: 이전 실행 값은 아니다)도 *를 달고 목록 아래에 '* 줄 이름: 까닭'을 적는다
 * ('AGSI 최신 날 값 범위 밖 · 이전 날 값': 보이는 값은 그 전 날 값이다). 까닭 글자는 모델의 ⑨ 맥락 행과 같다(M.gieWhy·M.jpWhy) */
function gasList(G) {
  if (!G || typeof G !== 'object') return '';
  const day = d => d ? M.fdate(d) : '—';
  const why = (o, h) => h ? (M.gieWhy ? M.gieWhy(o, h) : null) : (M.jpWhy ? M.jpWhy(o.stale_reason) : null);
  const old = (o, h, lab) => o && typeof o === 'object' && o.carried === true ? {lab, why: why(o, h)}
    : o && typeof o === 'object' && o.stale_reason === 'bad_values' && h ? {lab, why: why(o, h), bad: true} : null;
  const foot = xs => { xs = xs.filter(Boolean); const c = xs.filter(x => !x.bad), b = xs.filter(x => x.bad);
    return (c.length ? `<p class="xk">* 이전 실행 값: ${esc(c.map(x => x.lab + (x.why ? '(' + x.why + ')' : '')).join(', '))}</p>` : '')
      + b.map(x => `<p class="xk">* ${esc(x.lab + ': ' + x.why)}</p>`).join(''); };
  const li = (lab, v, w, em, tip, sm, was) => `<li><span class="xr static" title="${esc(tip + (was ? (was.bad ? '' : ' · 이전 실행 값') + (was.why ? ' · ' + was.why : '') : ''))}"><span>${esc(lab)}${was ? '*' : ''}</span><b class="num">${esc(v)}</b>${isNum(w)
    ? `<span class="xr-b"><i style="width:${Math.max(0, Math.min(100, w)).toFixed(1)}%"></i>${isNum(em) ? `<em style="left:${Math.max(0, Math.min(100, em)).toFixed(1)}%"></em>` : ''}</span>` : '<span></span>'}<small>${esc(sm)}</small></span></li>`;
  const E = G.eu && G.eu.last, N = G.eu_lng && G.eu_lng.last, J = G.jp && G.jp.last, eY = G.eu && G.eu.year_ago, nY = G.eu_lng && G.eu_lng.year_ago;
  const eOk = E && isNum(E.full), nOk = N && isNum(N.inventory_pct), eT = eOk && eY && isNum(eY.full), nT = nOk && nY && isNum(nY.inventory_pct);
  const eWas = eOk ? old(G.eu, 'AGSI', '지하 저장') : null, nWas = nOk ? old(G.eu_lng, 'ALSI', 'LNG 터미널') : null;
  const eu = (eOk ? li('지하 저장', f(E.full, 1) + '%', E.full, eT ? eY.full : null, 'GIE AGSI+ · ' + day(E.date) + ' 가스일 ' + f(E.full, 1) + '%' + (eT ? ' · ' + yLab(E.date, eY.date) + ' ' + f(eY.full, 1) + '%' : ''), day(E.date), eWas) : '')
    + (nOk ? li('LNG 터미널', f(N.inventory_pct, 1) + '%', N.inventory_pct, nT ? nY.inventory_pct : null, 'GIE ALSI · ' + day(N.date) + ' 신고 최대 재고 대비 ' + f(N.inventory_pct, 1) + '%' + (nT ? ' · ' + yLab(N.date, nY.date) + ' ' + f(nY.inventory_pct, 1) + '%' : ''), day(N.date), nWas) : '');
  const JP = G.jp || {}, me = J && Array.isArray(JP.month_end) ? (JP.month_end.find(r => Array.isArray(r) && r[0] === String(JP.as_of || J.date).slice(0, 7) && isNum(r[2]) && r[2] > 0) || null) : null;
  const al = Array.isArray(JP.avg_years) && JP.avg_years.length === 2 && JP.avg_years.every(isNum) ? JP.avg_years.join('–') + '년 평균' : '과거 평균';
  const jWas = J && isNum(J.value) ? old(G.jp, null, '발전용 LNG') : null;
  const jp = J && isNum(J.value) ? li('발전용 LNG', f(J.value, 0), me ? J.value / me[2] * 50 : null, me ? 50 : null,
    '자원에너지청 · ' + day(J.date) + ' 주말 ' + f(J.value, 0) + '만 톤' + (me ? ' · ' + (+me[0].slice(5, 7)) + '월 말 ' + al + ' ' + f(me[2], 0) : ''), day(J.date), jWas) : '';
  const src = eOk && nOk ? 'GIE AGSI+·ALSI' : eOk ? 'GIE AGSI+' : 'GIE ALSI';
  const same = (!eT || yLab(E.date, eY.date) === '전년 같은 날') && (!nT || yLab(N.date, nY.date) === '전년 같은 날');
  return (eu ? `<h4>EU 저장률 <small>%${eT || nT ? ' · 눈금 = ' + (same ? '전년 같은 날' : '전년 값') : ''} · ${src}</small></h4><ul>${eu}</ul>${foot([eWas, nWas])}` : '')
    + (jp ? `<h4>일본 <small>만 톤${me ? ' · 눈금 = ' + esc(al) + ' 그달 말' : ''} · 자원에너지청</small></h4><ul>${jp}</ul>${foot([jWas])}` : '');
}

/* 글자 폭 어림(px): 한글 1em, 빈칸 0.28em, 그 밖(숫자·기호) 0.6em. 브라우저에서 잰 폭과 견주면 달 이름은 넓게 잡고(10px '11월 말' 34.8, 잰 값 32.3),
 * 굵은 숫자는 0.5%쯤 좁게 잡는다(10.5px 굵은 '182' 18.9, 잰 값 19.0). 그 차이는 값 글자가 피할 것을 고를 때 양쪽에 더하는 1px 이 덮는다 */
const textW = (s, px) => [...String(s)].reduce((w, c) => w + (/[가-힣]/.test(c) ? 1 : c === ' ' ? 0.28 : 0.6) * px, 0);

/* ⑨ 일본 발전용 LNG 재고: 주말 재고 막대(마지막 막대 진하게, 값 표시)와 달마다 그달 말 자리의 비교값(빈 원 = 전년 같은 달 말, 가로 눈금 = 과거 평균 월말).
 * 비교값 눈금은 바탕색 테두리를 둘러 막대 위에서도 보인다. 달 이름은 서로 44px 넘게 떨어질 때만 모두 적고, 촘촘하면 건너뛴다.
 * 달 이름은 그림 안(왼쪽 눈금 글자 오른쪽, 오른쪽 끝 안)에 들게 옮기고, 옮겨서 이웃 이름과 닿으면 앞의 것을 뺀다(마지막 달 이름은 남긴다).
 * 마지막 막대의 값은 그 글자 폭 안에 있는 막대·원·눈금의 맨 위보다 위에 적는다(그달 말 비교값은 마지막 주말에서 며칠 떨어져 있다) */
function jpLng(v, W, phone) {
  const wk = (v.weekly || []).filter(p => Array.isArray(p) && isNum(p[1]) && isNum(tOf(p[0]))); if (!wk.length) return '<p class="miss">미수집</p>';
  const DAYMS = 864e5, mEnd = m => Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0);
  const me0 = (v.monthEnd || []).filter(r => Array.isArray(r) && /^\d{4}-\d{2}$/.test(r[0]));
  const ta = tOf(wk[0][0]), tz = tOf(wk[wk.length - 1][0]), me = me0.filter(r => mEnd(r[0]) >= ta - 31 * DAYMS);
  const t0 = Math.min(ta, ...me.map(r => mEnd(r[0]))) - 5 * DAYMS, t1 = Math.max(tz, ...me.map(r => mEnd(r[0]))) + 5 * DAYMS;
  const H = 190, pad = {l: 34, r: 8, t: 16, b: 22}, mx = Math.max(...wk.map(p => p[1]), ...me.flatMap(r => [r[1], r[2]]).filter(isNum)) * 1.12;
  const x = sc([t0, t1], [pad.l, W - pad.r]), y = sc([0, mx], [H - pad.b, pad.t]), bw = Math.max(3, Math.min(16, x(t0 + 7 * DAYMS) - x(t0) - 3));
  let g = '';
  ticks(0, mx, 4).forEach(t => g += `<line class="grid" x1="${pad.l}" x2="${W - pad.r}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}"/><text class="ax" x="${pad.l - 4}" y="${(y(t) + 3).toFixed(1)}" text-anchor="end">${f(t, 0)}</text>`);
  /* 달 경계(그달 말)는 세로 격자. 이름은 ‘M월 말’ */
  const ends = []; for (let t = Date.UTC(new Date(t0).getUTCFullYear(), new Date(t0).getUTCMonth() + 1, 0); t <= t1; t = Date.UTC(new Date(t).getUTCFullYear(), new Date(t).getUTCMonth() + 2, 0)) if (t >= t0) ends.push(t);
  const step = Math.max(1, Math.ceil(44 / Math.max(1, x(t0 + 30.4 * DAYMS) - x(t0))));
  ends.forEach(t => g += `<line class="grid" x1="${x(t).toFixed(1)}" x2="${x(t).toFixed(1)}" y1="${pad.t - 6}" y2="${H - pad.b}"/>`);
  const mlab = ends.filter((t, i) => (ends.length - 1 - i) % step === 0).map(t => { const s = (new Date(t).getUTCMonth() + 1) + '월 말', w = textW(s, 10);
    return {s, w, c: Math.min(Math.max(x(t), pad.l + w / 2), W - 1 - w / 2)}; });
  for (let i = mlab.length - 2, k = mlab.length - 1; i >= 0; i--) { if (mlab[i].c + mlab[i].w / 2 + 4 > mlab[k].c - mlab[k].w / 2) mlab[i] = null; else k = i; }
  mlab.forEach(l => { if (l) g += `<text class="ax" x="${l.c.toFixed(1)}" y="${H - pad.b + 13}" text-anchor="middle">${l.s}</text>`; });
  /* 막대, 그 위에 비교값. obs = 값 글자가 피할 것들의 [왼쪽, 오른쪽, 위] */
  const obs = [];
  wk.forEach((p, i) => { const last = i === wk.length - 1, xc = x(tOf(p[0])); obs.push([xc - bw / 2, xc + bw / 2, y(p[1])]);
    g += `<rect class="${last ? 'bar' : 'bar-l'}" x="${(xc - bw / 2).toFixed(1)}" y="${y(p[1]).toFixed(1)}" width="${bw.toFixed(1)}" height="${(y(0) - y(p[1])).toFixed(1)}"><title>${esc(M.fdate(p[0]) + ' 주말 ' + f(p[1], 0) + (v.unit || ''))}</title></rect>`; });
  me.forEach(([m, pv, av]) => { const xm = x(mEnd(m)), mo = (+m.slice(5, 7)) + '월 말', tip = mo + ' · 전년 ' + f(pv, 0) + ' · ' + (v.avgLabel || '과거 평균') + ' ' + f(av, 0);
    if (isNum(av)) { obs.push([xm - 9.5, xm + 9.5, y(av) - 2.5]); g += `<line class="jp-halo" x1="${(xm - 7).toFixed(1)}" x2="${(xm + 7).toFixed(1)}" y1="${y(av).toFixed(1)}" y2="${y(av).toFixed(1)}"/><line class="jp-avg" x1="${(xm - 7).toFixed(1)}" x2="${(xm + 7).toFixed(1)}" y1="${y(av).toFixed(1)}" y2="${y(av).toFixed(1)}"><title>${esc(tip)}</title></line>`; }
    if (isNum(pv)) { obs.push([xm - 3.5, xm + 3.5, y(pv) - 3.5]); g += `<circle class="st-prev" cx="${xm.toFixed(1)}" cy="${y(pv).toFixed(1)}" r="3.5"><title>${esc(tip)}</title></circle>`; } });
  { const p = wk[wk.length - 1], s = f(p[1], 0), w = textW(s, 10.5), c = Math.min(Math.max(x(tOf(p[0])), w / 2 + 1), W - 1 - w / 2);
    const topY = Math.min(...obs.filter(o => o[1] >= c - w / 2 - 1 && o[0] <= c + w / 2 + 1).map(o => o[2]));
    g += `<text class="lab num b" x="${c.toFixed(1)}" y="${Math.max(13, topY - 4).toFixed(1)}" text-anchor="middle">${s}</text>`; }
  const lm = me.length ? me[me.length - 1] : null;
  const key = `<span class="key"><i class="k-seg0"></i>주말 재고 <i class="k-pv"></i>전년 같은 달 말 <i class="k-main"></i>${esc(v.avgLabel || '과거 평균')} 월말</span>`;
  const sum = lm ? `<p class="src-t">${esc((+lm[0].slice(5, 7)) + '월 말 비교값: 전년 ' + f(lm[1], 0) + ' · ' + (v.avgLabel || '과거 평균') + ' ' + f(lm[2], 0) + ' · 마지막 주말 ' + M.fdate(wk[wk.length - 1][0]) + ' ' + f(wk[wk.length - 1][1], 0) + (v.unit || ''))}</p>` : '';
  const src = v.src ? `<p class="src-t">${v.url ? `<a href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">${esc(v.src.replace(/를 가공해 작성$/, ''))}</a>${/를 가공해 작성$/.test(v.src) ? '를 가공해 작성' : ''}` : esc(v.src)}</p>` : '';
  return `<figure class="chart"><figcaption>${esc(v.title)} ${key}</figcaption><svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMinYMin meet">${g}</svg>${sum}${(v.notes || []).map(t => `<p class="src-t">${esc(t)}</p>`).join('')}${src}</figure>`;
}

const API = {esc, f, fs, strip, spark, lines, calband, signedStack, ratioBars, mbars, sprNotes, lngCap, gasCountries, euGas, gasList, jpLng, ext, sc, ticks, dg, pathOf, segPaths, dirCls, arrow, isNum};
root.MonitorCharts = API;
})(window);
