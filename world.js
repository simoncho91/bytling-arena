/* 바이트링 월드: 오픈필드에서 걸어 다니며 야생 바이트링을 잡고, 파티 6마리로 체육관 관장에게 도전하는 모드.
   모든 이름·지도·인물·그림은 이 게임 오리지널. 본편(index.html)의 window.BYT 다리로 저장·화폐를 같이 씀. */
(function () {
  "use strict";
  var BYT = null;
  var TS = 16, VW = 10, VH = 9; /* 160×144 화면, 타일 16px */

  /* ---------- 색 도우미 ---------- */
  function hx(c) { c = c.replace("#", ""); return [0, 2, 4].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function mix(a, b, t) { var A = hx(a), B = hx(b); return "#" + A.map(function (v, i) { return Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0"); }).join(""); }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function esc(v) { return String(v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function josa(w, a, b) { var c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 ? a : b; }

  /* ---------- 월드 바이트링 50종 ---------- */
  var TYC = { "불": "#ff7a3d", "물": "#3fa9ff", "풀": "#5cc84a", "번개": "#ffd23a", "바람": "#7fe0d0", "바위": "#b08a5a", "요정": "#ff9ad5", "어둠": "#6a5aa8", "유령": "#9b8cff" };
  /* [속성, 이름들, 몸 모양, 머리 장식, 색, 기본 능력치 hp/atk/def/spd, 진화 레벨들] */
  var LINES = [
    ["불", ["콩불이", "불똘이", "염화돌"], "round", "flame", "#ff6a3a", [45, 55, 40, 50], [14, 30]],
    ["물", ["퐁당이", "물방곰", "해일곰"], "round", "roundear", "#3f8fff", [50, 45, 50, 40], [14, 30]],
    ["바람", ["솔솔이", "바람깃", "폭풍깃"], "drop", "wing", "#5fd3c0", [40, 48, 38, 62], [14, 30]],
    ["풀", ["새싹콩", "덩굴리", "숲거인"], "wide", "sprout", "#4cb84a", [55, 42, 52, 34], [14, 30]],
    ["번개", ["찌르봇", "스파크봇", "썬더봇"], "square", "antenna", "#ffc93a", [40, 52, 40, 58], [16, 32]],
    ["바위", ["자갈이", "돌무지", "바위산"], "square", "horn", "#a07a52", [55, 50, 62, 22], [14, 32]],
    ["요정", ["별사탕", "별무리", "은하요정"], "drop", "star", "#ff8fd0", [48, 42, 46, 48], [16, 32]],
    ["어둠", ["그늘냥", "밤냥이", "월흑묘"], "round", "cat", "#5a4a9a", [42, 56, 38, 56], [16, 32]],
    ["유령", ["으스리", "유령등", "망령등불"], "ghost", "flame", "#9a8cff", [38, 54, 40, 52], [18, 34]],
    ["물", ["꼬마게", "집게군", "대왕집게"], "wide", "claw", "#ff5a5a", [48, 54, 58, 30], [15, 30]],
    ["풀", ["버섯콩", "버섯왕"], "round", "cap", "#e04a6a", [58, 40, 50, 30], [22]],
    ["바람", ["깃털공", "구름새"], "round", "wing", "#f2f2ff", [42, 42, 40, 58], [20]],
    ["불", ["촛불이", "횃불이"], "tall", "flame", "#ffe0a0", [40, 56, 36, 48], [22]],
    ["번개", ["꼬마구름", "번개구름"], "wide", "spark", "#9ab0d0", [46, 50, 44, 50], [22]],
    ["바위", ["단단이", "철갑단단"], "round", "horn", "#8a96a8", [50, 46, 66, 24], [24]],
    ["요정", ["리본토", "리본토끼"], "round", "bunny", "#fff0f6", [46, 44, 44, 54], [20]],
    ["어둠", ["박쥐콩", "박쥐군"], "round", "bat", "#4a3a6a", [42, 50, 40, 60], [22]],
    ["유령", ["장난유령", "대장유령"], "ghost", "none", "#e8e8ff", [44, 50, 44, 50], [24]],
    ["물", ["해마루"], "tall", "fin", "#4ac0e8", [60, 58, 52, 56], []],
    ["풀", ["꽃잎이"], "drop", "flower", "#ffb0d0", [58, 54, 56, 56], []],
    ["번개", ["번개알"], "egg", "spark", "#fff07a", [55, 66, 50, 70], []],
    ["바위", ["수정골렘"], "square", "crystal", "#9ae0ff", [70, 64, 80, 30], []],
    /* 전설 3종: 손으로 찍은 도트(왼쪽 절반, 좌우 대칭) */
    ["요정", ["별빛정령 루미온"], "art", "none", "#fff6ff", [95, 90, 90, 100], [], { legend: 1, pal: { o: "#5a3a7a", m: "#fff6ff", l: "#ffd6f2", a: "#ffd23a", c: "#8ae8ff", e: "#3a1a5a", w: "#ffffff" },
      art: ["......a.", "...a..aa", "...aaaaa", ".c..oooo", "cc.ommmm", "cccomlmm", "ccomlewm", "ccomleem", ".comlmmm", "..omllll", "...omlll", "...oommm", "....oomm", "...a.oom", "..a...oo", "........"] }],
    ["어둠", ["심연의 노아"], "art", "none", "#3a2a6a", [110, 100, 95, 80], [], { legend: 1, pal: { o: "#140c24", m: "#3a2a6a", l: "#6a4ab0", a: "#c6a0ff", c: "#ff4fd8", e: "#ffe14d", w: "#ffffff" },
      art: ["........", "..a.....", "..oa....", "...oa...", "...ooooo", "..ommmmm", ".ommmmmm", ".ommewmm", "ommmeemm", "omcmmmmm", "omcmmlll", "ommmllll", ".ommmlll", "..oommmm", "..om.om.", "........"] }],
    ["번개", ["천공룡 아스트라"], "art", "none", "#4a7aff", [100, 115, 90, 105], [], { legend: 1, pal: { o: "#1a2050", m: "#4a7aff", l: "#bfe0ff", a: "#ffd23a", c: "#7ad8ff", e: "#1a1030", w: "#ffffff" },
      art: ["..a.....", "..oa....", "...oa.oo", "....oomm", "...ommmm", "c..omewm", "cc.ommmm", "ccoommaa", "ccomllll", ".ccomlll", "..comlll", "...ommll", "...omoml", "..oa.omm", "........", "........"] }]
  ];
  var SP = {}, DEXO = [];
  LINES.forEach(function (L, li) {
    L[1].forEach(function (n, st) {
      var id = "w" + li + "_" + st;
      var X = L[7] || {};
      SP[id] = { legend: X.legend, art: X.art, pal: X.pal, id: id, n: n, t: L[0], shape: L[2], deco: L[3], col: L[4], base: L[5], st: st, max: L[1].length, li: li, evoLv: L[6][st] || 0, next: st + 1 < L[1].length ? "w" + li + "_" + (st + 1) : null, no: DEXO.length + 1 };
      DEXO.push(id);
    });
  });

  /* ---------- 도트 그림 생성(16×16, 좌우 대칭) ---------- */
  var SCACHE = {};
  function spriteOf(id, back) {
    var k = id + (back ? "b" : ""); if (SCACHE[k]) return SCACHE[k];
    var s = SP[id], c = document.createElement("canvas"); c.width = c.height = 16; var x = c.getContext("2d");
    if (s.art) { s.art.forEach(function (r, j) { (r + r.split("").reverse().join("")).split("").forEach(function (ch, i) { if (s.pal[ch]) { x.fillStyle = s.pal[ch]; x.fillRect(i, j, 1, 1); } }); }); return SCACHE[k] = c; }
    var g = []; for (var j = 0; j < 16; j++) g.push(new Array(16).fill(""));
    var main = s.col, dark = mix(main, "#1a1030", .55), light = mix(main, "#ffffff", .5), acc = mix(TYC[s.t], "#ffffff", .15);
    var sz = s.st; /* 0,1,2 */
    var rx = 4.2 + sz * 1.1, ry = 3.8 + sz * 1.1, cy = 10.2 - sz * .5;
    if (s.shape === "tall") { rx -= .8; ry += 1.2; cy -= .6; }
    if (s.shape === "wide") { rx += 1.2; ry -= .6; cy += .5; }
    if (s.shape === "drop" || s.shape === "ghost") { ry += .6; }
    if (s.shape === "egg") { rx = 4.6; ry = 5.6; cy = 9.6; }
    function put(X, Y, v) { X = Math.round(X); Y = Math.round(Y); if (X >= 0 && X < 16 && Y >= 0 && Y < 16 && v) { g[Y][X] = v; g[Y][15 - X] = v; } }
    function putL(X, Y, v) { X = Math.round(X); Y = Math.round(Y); if (X >= 0 && X < 16 && Y >= 0 && Y < 16) g[Y][X] = v; }
    for (var y = 0; y < 16; y++) for (var xx = 0; xx < 8; xx++) {
      var dx = (xx + .5 - 8) / rx, dy = (y + .5 - cy) / ry, inside = dx * dx + dy * dy <= 1;
      if (s.shape === "square") inside = Math.abs(xx + .5 - 8) <= rx * .9 && Math.abs(y + .5 - cy) <= ry * .9;
      if (s.shape === "drop" && y + .5 < cy) inside = Math.abs(xx + .5 - 8) <= rx * (1 - (cy - y - .5) / (ry * 1.25)) && y + .5 > cy - ry * 1.25;
      if (s.shape === "ghost" && y + .5 > cy) inside = Math.abs(xx + .5 - 8) <= rx && y < Math.min(15, cy + ry) - ((xx % 2) ? 1 : 0);
      if (inside) put(xx, y, "m");
    }
    /* 장식 */
    var top = 0; for (var t = 0; t < 16; t++) { if (g[t][7]) { top = t; break; } }
    var ex = 8 - Math.max(2, rx * .45);
    var D = s.deco, lv = sz;
    if (D === "flame") { put(7, top - 1, "a"); put(7, top - 2, "a"); put(6, top - 1, "a"); if (lv) { put(5, top - 1, "a"); put(6, top - 2, "a"); put(7, top - 3, "c"); } if (lv > 1) { put(4, top, "a"); put(5, top - 2, "a"); } }
    if (D === "roundear") { put(ex - 1, top, "m"); put(ex - 1, top - 1, "m"); put(ex - 2, top, "m"); put(ex - 1, top, "c"); }
    if (D === "wing") { var wy = Math.round(cy - 1); for (var w = 0; w < 2 + lv; w++) { put(8 - rx - 1 - w, wy - w, "a"); put(8 - rx - 1 - w, wy - w + 1, "a"); put(8 - rx - w, wy + 1, "c"); } }
    if (D === "sprout") { put(7, top - 1, "a"); put(7, top - 2, "a"); put(6, top - 3, "a"); put(5, top - 3, "a"); if (lv) { put(5, top - 2, "a"); put(4, top - 3, "a"); } if (lv > 1) { put(3, top - 4, "a"); put(4, top - 4, "c"); } }
    if (D === "antenna") { put(ex, top - 1, "b"); put(ex, top - 2, "b"); put(ex, top - 3, "a"); if (lv) put(ex - 1, top - 3, "a"); if (lv > 1) { put(ex, top - 4, "a"); put(ex - 1, top - 4, "c"); } }
    if (D === "horn") { put(ex, top - 1, "c"); put(ex - 1, top - 2, "c"); if (lv) put(ex - 1, top - 3, "c"); if (lv > 1) { put(ex - 2, top - 3, "c"); put(7, top - 1, "c"); } }
    if (D === "star") { put(7, top - 2, "a"); put(6, top - 1, "a"); put(7, top - 1, "c"); put(7, top - 3, "a"); if (lv) { put(5, top - 2, "c"); } if (lv > 1) { put(3, top + 1, "a"); put(2, top, "c"); } }
    if (D === "cat") { put(ex - 1, top, "m"); put(ex - 1, top - 1, "m"); put(ex - 1, top - 2, "m"); put(ex, top - 1, "m"); put(ex - 1, top - 1, "a"); if (lv > 1) put(ex - 1, top - 3, "m"); }
    if (D === "claw") { var cyy = Math.round(cy - 1 - lv); put(8 - rx - 1, cyy, "a"); put(8 - rx - 2, cyy - 1, "a"); put(8 - rx - 1, cyy - 1, "a"); put(8 - rx - 2, cyy + 1, "a"); if (lv) { put(8 - rx - 3, cyy - 1, "a"); put(8 - rx - 3, cyy + 1, "a"); } }
    if (D === "cap") { for (var q = 0; q < 8; q++) { var yy = top + Math.floor((8 - q) / (3 + lv)) - 1; for (var r = yy; r < top + 2; r++) if (q > 0) put(q, r, "a"); } put(4, top - 1 + 1, "w"); put(6, top, "w"); }
    if (D === "spark") { put(ex - 2, top, "a"); put(ex - 3, top - 1, "a"); put(ex - 2, top - 2, "a"); if (lv) { put(7, top - 1, "a"); put(7, top - 2, "c"); } }
    if (D === "bunny") { for (var b = 0; b < 4 + lv; b++) { put(ex, top - b, "m"); put(ex - 1, top - b, "m"); put(ex, top - b + 1, "c"); } put(6, top, "a"); put(5, top - 1, "a"); }
    if (D === "bat") { var by = Math.round(cy - 2); for (var bb = 0; bb < 3 + lv; bb++) { put(8 - rx - bb, by - (bb % 2), "a"); put(8 - rx - bb, by + 1, "a"); } put(ex - 1, top - 1, "m"); }
    if (D === "fin") { put(7, top - 1, "a"); put(7, top - 2, "a"); put(6, top - 1, "a"); put(8 - rx - 1, cy, "a"); put(8 - rx - 1, cy + 1, "a"); }
    if (D === "flower") { put(7, top - 2, "a"); put(6, top - 1, "a"); put(7, top - 1, "c"); put(5, top - 2, "a"); put(6, top - 3, "a"); }
    if (D === "crystal") { put(ex, top - 1, "c"); put(ex, top - 2, "c"); put(ex - 1, top - 1, "c"); put(7, top - 1, "c"); put(7, top - 2, "c"); put(7, top - 3, "w"); }
    if (D === "egg") { }
    if (s.shape === "egg") { for (var zz = 0; zz < 8; zz += 2) put(zz, Math.round(cy + 1 + (zz % 4 ? 1 : 0)), "a"); }
    /* 배 무늬·발 */
    if (!back) {
      for (var y2 = 0; y2 < 16; y2++) for (var x2 = 0; x2 < 8; x2++) { var ddx = (x2 + .5 - 8) / (rx * .55), ddy = (y2 + .5 - (cy + ry * .35)) / (ry * .5); if (g[y2][x2] === "m" && ddx * ddx + ddy * ddy <= 1) put(x2, y2, "l"); }
    }
    if (s.shape !== "ghost" && s.shape !== "egg") { var fy = 0; for (var u = 15; u >= 0; u--) if (g[u][7] || g[u][6]) { fy = u; break; } if (fy < 15) { put(8 - rx * .55, fy + 1, "b"); put(8 - rx * .55 + 1, fy + 1, "b"); } }
    /* 외곽선 */
    var O = g.map(function (r) { return r.slice(); });
    for (var y3 = 0; y3 < 16; y3++) for (var x3 = 0; x3 < 16; x3++) if (g[y3][x3] && g[y3][x3] !== "b") {
      var edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { var X = x3 + d[0], Y = y3 + d[1]; return X < 0 || Y < 0 || X > 15 || Y > 15 || !g[Y][X]; });
      if (edge) O[y3][x3] = "o";
    }
    g = O;
    /* 눈·입 */
    if (!back) {
      var ey = Math.round(cy - ry * .15), eX = Math.round(8 - Math.max(2, rx * .45)) ;
      var ang = s.t === "어둠" || s.t === "불" && sz > 1;
      putL(eX - 1, ey, "e"); putL(eX - 1, ey + 1, "e"); putL(eX, ey + 1, "e"); putL(eX, ey, ang ? "e" : "w");
      putL(15 - eX + 1, ey, "e"); putL(15 - eX + 1, ey + 1, "e"); putL(15 - eX, ey + 1, "e"); putL(15 - eX, ey, ang ? "e" : "w");
      if (ang) { putL(eX - 1, ey - 1, "o"); putL(15 - eX + 1, ey - 1, "o"); }
      putL(7, ey + 2, "o"); putL(8, ey + 2, "o"); if (sz > 0) { putL(6, ey + 2, "p"); putL(9, ey + 2, "p"); }
    }
    var P = { m: main, b: dark, o: mix(main, "#120a24", .72), l: light, a: acc, c: mix(acc, "#ffffff", .55), e: "#1b1430", w: "#ffffff", p: "#ff8fb0" };
    if (s.shape === "ghost") P.l = mix(main, "#ffffff", .7);
    for (var y4 = 0; y4 < 16; y4++) for (var x4 = 0; x4 < 16; x4++) { var v = g[y4][x4]; if (v) { x.fillStyle = P[v]; x.fillRect(x4, y4, 1, 1); } }
    if (back) { x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(0,0,0,.12)"; x.fillRect(0, 0, 16, 16); x.globalCompositeOperation = "source-over"; }
    return SCACHE[k] = c;
  }

  /* ---------- 기술 ---------- */
  var TMV = { "불": ["불꽃 콩콩", "화르르 돌진"], "물": ["물방울 톡", "소용돌이 물대포"], "풀": ["새싹 화살", "숲의 회오리"], "번개": ["찌릿 스파크", "번개 낙하"], "바람": ["산들 날개", "돌풍 강타"], "바위": ["조약돌 튕기기", "바위 굴리기"], "요정": ["반짝 가루", "별빛 폭발"], "어둠": ["그림자 할퀴기", "어둠 덮치기"], "유령": ["으스스 장난", "유령 행진"] };
  function movesOf(m) {
    var s = SP[m.id], t = TMV[s.t], out = [{ n: "들이받기", p: 40, t: null }, { n: t[0], p: 55, t: s.t }];
    if (m.lv >= 8) out.push({ n: "기합 넣기", p: 0, buff: 1 });
    if (m.lv >= 18) out.push({ n: t[1], p: 85, t: s.t });
    return out;
  }
  function stats(m) {
    var s = SP[m.id], k = 1 + .22 * s.st, b = s.base;
    return { hp: Math.floor((b[0] * k * 2) * m.lv / 50) + m.lv + 10, atk: Math.floor((b[1] * k * 2) * m.lv / 50) + 5, def: Math.floor((b[2] * k * 2) * m.lv / 50) + 5, spd: Math.floor((b[3] * k * 2) * m.lv / 50) + 5 };
  }
  function needExp(lv) { return Math.round(1.5 * lv * lv + 10); }
  function mk(id, lv) { var m = { id: id, lv: lv, exp: 0, uid: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }; m.hp = stats(m).hp; return m; }
  function nm(m) { return m.nick || SP[m.id].n; }

  /* ---------- 지도 ---------- */
  var MW = 26, MH = 80;
  var MAP = [], BLD = [], NPC = [], SIGN = {};
  var AREAS = [
    { y0: 0, y1: 15, n: "번개항" }, { y0: 16, y1: 31, n: "2번 길 · 바람언덕" }, { y0: 32, y1: 47, n: "물결마을" }, { y0: 48, y1: 63, n: "1번 길 · 새싹들판" }, { y0: 64, y1: 79, n: "새싹마을" }
  ];
  var WILD = {
    r1: { lv: [2, 5], pool: [["w3_0", 18], ["w2_0", 18], ["w5_0", 16], ["w11_0", 16], ["w10_0", 14], ["w9_0", 10], ["w15_0", 8]] },
    r2: { lv: [8, 13], pool: [["w4_0", 12], ["w7_0", 12], ["w8_0", 10], ["w15_0", 10], ["w16_0", 10], ["w12_0", 10], ["w13_0", 10], ["w14_0", 8], ["w17_0", 8], ["w6_0", 6], ["w18_0", 4], ["w19_0", 4], ["w20_0", 1], ["w21_0", 1]] }
  };
  function buildMap() {
    MAP = []; for (var y = 0; y < MH; y++) { var row = []; for (var x = 0; x < MW; x++) row.push(x === 0 || x === MW - 1 || y === 0 || y === MH - 1 ? "T" : "."); MAP.push(row); }
    function rect(x0, y0, w, h, v) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) if (MAP[y] && MAP[y][x] !== undefined) MAP[y][x] = v; }
    rect(1, 0, MW - 2, 1, "T");
    /* 가운데 길 */
    rect(12, 1, 2, MH - 2, "=");
    /* 새싹마을 64~79 */
    rect(1, 64, MW - 2, 1, "#"); rect(12, 64, 2, 1, "=");
    rect(3, 72, 4, 1, "F"); rect(19, 74, 4, 1, "F"); rect(2, 77, 22, 1, "F");
    /* 1번 길 48~63 */
    rect(1, 48, 11, 16, "T"); rect(14, 48, 11, 16, "T");
    rect(3, 50, 9, 5, ","); rect(14, 55, 9, 6, ","); rect(5, 57, 7, 5, ","); rect(14, 49, 9, 4, ".");rect(16, 50, 6, 3, ",");
    rect(2, 56, 3, 6, "."); rect(22, 50, 2, 3, "T");
    /* 물결마을 32~47 */
    rect(1, 47, 11, 1, "#"); rect(14, 47, 11, 1, "#");
    rect(17, 41, 6, 4, "W"); rect(2, 45, 8, 1, "F");
    /* 2번 길 16~31: 관문(31)은 배지 1개가 있어야 통과 */
    rect(1, 31, 11, 1, "T"); rect(14, 31, 11, 1, "T"); rect(13, 31, 1, 1, "T");
    rect(1, 16, MW - 2, 15, "."); rect(12, 16, 2, 15, "=");
    rect(2, 18, 9, 5, ","); rect(15, 17, 9, 6, ","); rect(2, 25, 9, 5, ","); rect(15, 25, 8, 5, ","); rect(5, 23, 2, 2, "T"); rect(19, 23, 2, 2, "T");
    rect(1, 16, 1, 15, "T"); rect(24, 16, 1, 15, "T");
    /* 번개항 0~15 */
    rect(1, 15, 11, 1, "#"); rect(14, 15, 11, 1, "#");
    rect(1, 1, MW - 2, 2, "W"); rect(12, 1, 2, 2, "B"); rect(16, 11, 7, 1, "F");
    /* 건물 */
    BLD = [
      { x: 3, y: 67, w: 5, h: 3, k: "heal", door: [5, 69] }, { x: 17, y: 67, w: 5, h: 3, k: "shop", door: [19, 69] }, { x: 7, y: 74, w: 4, h: 3, k: "home", door: [9, 76] },
      { x: 3, y: 35, w: 5, h: 3, k: "heal", door: [5, 37] }, { x: 16, y: 34, w: 6, h: 4, k: "gym", id: "g1", door: [18, 37] }, { x: 3, y: 41, w: 5, h: 3, k: "shop", door: [5, 43] },
      { x: 3, y: 5, w: 5, h: 3, k: "heal", door: [5, 7] }, { x: 16, y: 4, w: 6, h: 4, k: "gym", id: "g2", door: [18, 7] }, { x: 3, y: 10, w: 5, h: 3, k: "shop", door: [5, 12] }
    ];
    BLD.forEach(function (b) { rect(b.x, b.y, b.w, b.h, "H"); MAP[b.door[1]][b.door[0]] = "D"; });
    SIGN = { "11,66": "↑ 1번 길 · 새싹들판", "14,46": "물결마을 · 물결 체육관 관장 해솔", "11,33": "↑ 2번 길 · 바람언덕 (물결 배지가 있어야 지나갈 수 있어요)", "14,14": "번개항 · 번쩍 체육관 관장 라온", "11,78": "새싹마을 · 모든 모험이 시작되는 곳" };
    Object.keys(SIGN).forEach(function (k) { var p = k.split(","); MAP[+p[1]][+p[0]] = "S"; });
    NPC = [
      { id: "mom", x: 15, y: 72, c: "#ff7aa8", hair: "#6b3d1f", talk: ["다녀오렴! 바이트링이 지치면 회복소(분홍 지붕)에 들러.", "풀숲에 들어가면 야생 바이트링이 튀어나와. 약하게 만든 다음 캡슐을 던져 봐!"] },
      { id: "kid1", x: 9, y: 58, c: "#5ec8ff", hair: "#2a1d18", dir: "r", trainer: { n: "꼬마 준호", team: [["w10_0", 4], ["w11_0", 5]], bits: 60, win: "으앙, 졌다! 너 진짜 세구나." }, talk: ["내 바이트링이랑 붙어 보자!"] },
      { id: "girl1", x: 15, y: 52, c: "#ffd23a", hair: "#e0a93a", dir: "l", trainer: { n: "소풍객 하나", team: [["w2_0", 5], ["w15_0", 6]], bits: 70, win: "우와, 멋진 승부였어!" }, talk: ["소풍 왔는데 심심했거든. 한판 하자!"] },
      { id: "fish", x: 16, y: 45, c: "#3fa9ff", hair: "#2a3a8a", talk: ["해솔 관장은 물 바이트링을 써. 레벨을 10 가까이 올리고 가 봐.", "그리고 소문 들었어? 이 섬엔 전설의 바이트링이 셋 있대. 밤의 꽃밭, 깊은 연못, 하늘 끝 다리…"] },
      { id: "guard", x: 12, y: 31, c: "#2a3a8a", hair: "#2a1d18", guard: 1, talk: ["여기부터는 바람언덕이야. 물결 배지를 보여 주면 지나가게 해 줄게."] },
      { id: "hiker", x: 14, y: 24, c: "#a07a52", hair: "#3a2a1a", dir: "l", trainer: { n: "등산가 미르", team: [["w5_0", 10], ["w5_1", 14]], bits: 120, win: "허허, 바위보다 단단하구먼." }, talk: ["언덕을 오르려면 나부터 넘어야지!"] },
      { id: "twin", x: 11, y: 20, c: "#ff9ad5", hair: "#ffd6e0", dir: "r", trainer: { n: "쌍둥이 별·달", team: [["w6_0", 11], ["w16_0", 12], ["w15_0", 12]], bits: 140, win: "둘이 해도 못 이겼어!" }, talk: ["우리 둘이 같이 덤빌 거야!"] },
      { id: "sailor", x: 20, y: 13, c: "#ffffff", hair: "#2a1d18", talk: ["라온 관장은 번개처럼 빨라. 회복약을 넉넉히 챙겨!"] }
    ];
  }
  var LEGS = [
    { id: "wL", sp: "", x: 20, y: 76, lv: 25, ok: function () { var h = new Date().getHours(); return h >= 19 || h < 6; }, hint: "꽃밭이 은은하게 빛나고 있다… 밤(저녁 7시~새벽 6시)에 다시 와 볼까?", hi: ["꽃잎이 별빛처럼 떠오른다…!", "별빛정령 루미온이 모습을 드러냈다!"] },
    { id: "wN", sp: "", x: 23, y: 43, lv: 30, ok: function () { return W.badges.indexOf("물결 배지") >= 0; }, hint: "연못 깊은 곳에서 무언가가 지켜보는 것 같다… (물결 배지가 있으면 나타날지도)", hi: ["연못이 칠흑처럼 어두워졌다…!", "심연의 노아가 떠올랐다!"] },
    { id: "wA", sp: "", x: 13, y: 1, lv: 35, ok: function () { return W.badges.indexOf("번쩍 배지") >= 0; }, hint: "다리 끝 하늘에서 천둥소리가 들린다… (번쩍 배지가 있으면 나타날지도)", hi: ["하늘이 갈라지며 번개가 내리꽂혔다!", "천공룡 아스트라가 내려왔다!"] }
  ];
  function legSp(i) { return DEXO[DEXO.length - 3 + i]; }
  function legState(L) { var v = (W.leg || {})[L.id]; if (v === "caught") return "caught"; if (typeof v === "number" && Date.now() < v) return "gone"; return L.ok() ? "here" : "hide"; }
  function legAt(x, y) { for (var i = 0; i < LEGS.length; i++) { var L = LEGS[i]; if (L.x === x && L.y === y) return L; } return null; }
  var GYMS = {
    g1: { n: "물결 체육관 관장 해솔", badge: "물결 배지", team: [["w18_0", 9], ["w9_0", 10], ["w1_1", 12]], bits: 400, hi: "물결은 부드럽지만 바위도 깎아내지. 준비됐어?", win: "훌륭해! 물결 배지를 줄게. 이제 바람언덕 관문을 지나갈 수 있어." },
    g2: { n: "번쩍 체육관 관장 라온", badge: "번쩍 배지", team: [["w13_0", 15], ["w4_0", 16], ["w12_1", 18], ["w4_1", 20]], bits: 800, hi: "내 번개를 피할 수 있겠어? 간다!", win: "졌다! 번쩍 배지는 네 거야. 다음 지역은 곧 열릴 거야." }
  };
  function bld(x, y) { for (var i = 0; i < BLD.length; i++) { var b = BLD[i]; if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) return b; } return null; }
  function npcAt(x, y) { for (var i = 0; i < NPC.length; i++) { var n = NPC[i]; if (n.guard && W.badges.indexOf("물결 배지") >= 0) continue; if (n.x === x && n.y === y) return n; } return null; }
  function solid(x, y) { if (x < 0 || y < 0 || x >= MW || y >= MH) return true; var t = MAP[y][x]; if (t === "T" || t === "W" || t === "H" || t === "#" || t === "S") return true; var lg = legAt(x, y); if (lg && legState(lg) === "here") return true; return !!npcAt(x, y); }
  function area(y) { for (var i = 0; i < AREAS.length; i++) if (y >= AREAS[i].y0 && y <= AREAS[i].y1) return AREAS[i].n; return ""; }

  /* ---------- 상태 ---------- */
  var W = null, ON = false, cv, g, root, ui = {}, T = 0, last = 0;
  var me = { x: 12, y: 72, dir: "d", px: 12 * TS, py: 72 * TS, moving: 0, step: 0 };
  var fol = { x: 12, y: 73, px: 12 * TS, py: 73 * TS, dir: "u", heart: 0 };
  function favMon() { if (!W || !W.party.length) return null; for (var i = 0; i < W.party.length; i++) if (W.party[i].uid === W.fav) return W.party[i]; return W.party[0]; }
  function folReset() { fol.x = me.x; fol.y = me.y + 1; if (solid(fol.x, fol.y) || (MAP[fol.y] && MAP[fol.y][fol.x] === "D")) { fol.y = me.y; } fol.px = fol.x * TS; fol.py = fol.y * TS; fol.dir = me.dir; }
  var held = null, Q = [], BT = null, MENU = null, toastT = 0, lastArea = "";
  function newWorld(sp) {
    var start = { volti: "w4_0", toro: "w5_0", nimu: "w1_0", modak: "w0_0", ipsae: "w3_0", lumi: "w6_0", kkam: "w7_0", mong: "w8_0", gitto: "w2_0" }[sp] || "w0_0";
    return { v: 1, x: 12, y: 72, dir: "u", party: [mk(start, 5)], box: [], bag: { cap: 5, pot: 3 }, badges: [], heal: [5, 70], seen: [start], caught: [start], beaten: {} };
  }
  function save() { var S = BYT.S; if (!S || S.blank) return; W.x = me.x; W.y = me.y; W.dir = me.dir; S.world = W; BYT.save(); }

  /* ---------- 화면 구성 ---------- */
  function buildDom() {
    root = document.createElement("div"); root.id = "world"; root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "바이트링 월드");
    root.innerHTML = '<div class="wtop"><b>바이트링 월드</b><span id="wArea"></span><span class="wsp"></span><span id="wBits"></span><button class="wbtn" id="wParty">파티</button><button class="wbtn" id="wDex">도감</button><button class="wbtn" id="wBag">가방</button><button class="wbtn lm" id="wExit">아레나로</button></div>'
      + '<div class="wstage"><canvas id="wcv" width="160" height="144"></canvas><div id="wFoe" class="wbox foe" hidden></div><div id="wMe" class="wbox mine" hidden></div><div id="wToast" class="wtoast"></div></div>'
      + '<div id="wText" class="wtext" hidden></div><div id="wMenu" class="wmenu" hidden></div>'
      + '<div class="wpad"><div class="dpad"><button data-d="u" aria-label="위">▲</button><button data-d="l" aria-label="왼쪽">◀</button><button data-d="r" aria-label="오른쪽">▶</button><button data-d="d" aria-label="아래">▼</button></div><div class="ab"><button id="wB" aria-label="B 취소">B</button><button id="wA" aria-label="A 확인·말 걸기">A</button></div></div>'
      + '<p class="whelp">방향키/WASD로 걷고, Z·Enter·스페이스는 A(말 걸기·확인), X·Esc는 B(취소)예요.</p>';
    document.body.appendChild(root);
    cv = root.querySelector("#wcv"); g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
    ["wArea", "wBits", "wFoe", "wMe", "wToast", "wText", "wMenu"].forEach(function (k) { ui[k] = root.querySelector("#" + k); });
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    root.querySelectorAll("[data-d]").forEach(function (b) {
      var d = b.dataset.d;
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); held = d; nudge(d); b.setPointerCapture && b.setPointerCapture(e.pointerId); });
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (ev) { b.addEventListener(ev, function () { if (held === d) held = null; }); });
    });
    root.querySelector("#wA").addEventListener("click", function () { press("A"); });
    root.querySelector("#wB").addEventListener("click", function () { press("B"); });
    root.querySelector("#wExit").addEventListener("click", function () { if (BT) { toast("배틀 중에는 나갈 수 없어요"); return; } close(); });
    root.querySelector("#wParty").addEventListener("click", function () { if (!BT && !Q.length) partyMenu(); });
    root.querySelector("#wBag").addEventListener("click", function () { if (!BT && !Q.length) bagMenu(); });
    root.querySelector("#wDex").addEventListener("click", function () { if (!BT && !Q.length) dexMenu(); });
    ui.wText.addEventListener("click", function () { press("A"); });
    ui.wMenu.addEventListener("click", function (e) { var b = e.target.closest("[data-i]"); if (!b || b.disabled || !MENU) return; var it = MENU.items[+b.dataset.i]; if (it && it.f) it.f(); });
    addEventListener("keydown", function (e) {
      if (!ON) return; var k = e.key;
      var d = { ArrowUp: "u", ArrowDown: "d", ArrowLeft: "l", ArrowRight: "r", w: "u", s: "d", a: "l", d: "r", W: "u", S: "d", A: "l", D: "r" }[k];
      if (e.target && e.target.tagName === "INPUT") return;
      if (d) { e.preventDefault(); if (MENU) { menuMove(d); return; } if (held !== d) nudge(d); held = d; return; }
      if (k === "z" || k === "Z" || k === "Enter" || k === " ") { e.preventDefault(); press("A"); }
      if (k === "x" || k === "X" || k === "Escape") { e.preventDefault(); press("B"); }
    }, true);
    addEventListener("keyup", function (e) { var d = { ArrowUp: "u", ArrowDown: "d", ArrowLeft: "l", ArrowRight: "r", w: "u", s: "d", a: "l", d: "r", W: "u", S: "d", A: "l", D: "r" }[e.key]; if (d && held === d) held = null; }, true);
  }
  var CSS = "#world [hidden]{display:none!important}#world{position:fixed;inset:0;z-index:40;display:none;flex-direction:column;align-items:center;gap:8px;padding:10px;overflow:auto;background:radial-gradient(120% 80% at 50% 0%,#3a5cff 0,#2747d8 45%,#14227a 100%);color:#fff;font-family:inherit}"
    + "#world.on{display:flex}#world .wtop{width:100%;max-width:560px;display:flex;flex-wrap:wrap;align-items:center;gap:6px}#world .wtop b{font-size:18px}#world .wsp{flex:1}#world #wArea{background:rgba(255,255,255,.15);padding:3px 10px;border-radius:99px;font-size:13px}#world #wBits{font-size:13px;color:#c6f04a;font-weight:700}"
    + ".wbtn{border:2px solid rgba(255,255,255,.5);background:transparent;color:#fff;border-radius:12px;padding:5px 10px;font:inherit;font-size:13px;cursor:pointer}.wbtn.lm{background:#c6f04a;color:#14227a;border-color:#c6f04a;font-weight:800}"
    + "#world .wstage{position:relative;width:100%;max-width:560px;aspect-ratio:160/144;border:4px solid #c6f04a;border-radius:16px;overflow:hidden;background:#000}#wcv{width:100%;height:100%;image-rendering:pixelated;display:block}"
    + ".wbox{position:absolute;background:rgba(255,255,255,.95);color:#141a3a;border-radius:10px;padding:5px 9px;font-size:clamp(11px,3.2vw,15px);min-width:44%;box-shadow:0 3px 0 rgba(0,0,0,.25)}.wbox.foe{left:3%;top:4%}.wbox.mine{right:3%;top:52%}.wbox b{font-size:1.05em}.wbox .hp{height:7px;border-radius:9px;background:#dfe3f7;margin-top:3px;overflow:hidden}.wbox .hp i{display:block;height:100%;background:#5cc84a;transition:width .5s}.wbox .hp i.mid{background:#ffc93a}.wbox .hp i.low{background:#ff4f5a}.wbox small{color:#5a6290}.wbox .xpr{display:flex;align-items:center;gap:5px;margin-top:3px}.wbox .xpr span{font-size:.7em;font-weight:800;color:#2f8fd6}.wbox .xpr small{font-size:.75em}.wbox .xp{flex:1;height:6px;border-radius:9px;background:#dfe3f7;overflow:hidden}.wbox .xp i{display:block;height:100%;background:#5ec8ff;transition:width .4s}"
    + ".wtoast{position:absolute;left:50%;top:6%;transform:translateX(-50%);background:rgba(11,16,48,.8);padding:4px 14px;border-radius:99px;font-size:14px;opacity:0;transition:opacity .3s;pointer-events:none;white-space:nowrap}.wtoast.on{opacity:1}"
    + ".wtext{width:100%;max-width:560px;min-height:64px;background:#fff;color:#141a3a;border-radius:14px;padding:10px 14px;font-size:16px;line-height:1.45;border:3px solid #14227a;box-shadow:0 4px 0 #0c1655;cursor:pointer;box-sizing:border-box}.wtext::after{content:' ▼';color:#ff4f8b;font-size:12px}"
    + ".wmenu{width:100%;max-width:560px;display:grid;grid-template-columns:1fr 1fr;gap:6px;background:#fff;border-radius:14px;padding:8px;box-sizing:border-box;color:#141a3a;max-height:46vh;overflow:auto}.wmenu.one{grid-template-columns:1fr}.wmenu h4{grid-column:1/-1;margin:2px 4px;font-size:14px;color:#5a6290}"
    + ".wmenu button{border:2px solid #dfe3f7;background:#eef1ff;color:#141a3a;border-radius:10px;padding:9px 8px;font:inherit;font-size:15px;text-align:left;cursor:pointer;display:flex;align-items:center;gap:8px;min-height:44px}.wmenu button.sel{border-color:#2747d8;background:#dfe6ff}.wmenu button:disabled{opacity:.45;cursor:default}.wmenu button small{color:#5a6290;margin-left:auto;font-size:12px}.wmenu canvas{width:32px;height:32px;image-rendering:pixelated;flex:none}"
    + ".wmenu .dexg{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:4px}.wmenu .dx{background:#eef1ff;border-radius:8px;padding:4px;text-align:center;font-size:11px}.wmenu .dx canvas{width:40px;height:40px}.wmenu .dx.lg{background:linear-gradient(135deg,#fff3c0,#ffd6f2,#c8e8ff)}"
    + ".wpad{width:100%;max-width:560px;display:flex;justify-content:space-between;align-items:center;padding:4px 10px;box-sizing:border-box;touch-action:none;user-select:none;-webkit-user-select:none}.dpad{display:grid;grid-template-columns:repeat(3,52px);grid-template-rows:repeat(3,52px)}.dpad button,.ab button{border:none;border-radius:12px;background:rgba(255,255,255,.2);color:#fff;font-size:20px;touch-action:none}"
    + ".dpad [data-d=u]{grid-column:2;grid-row:1}.dpad [data-d=l]{grid-column:1;grid-row:2}.dpad [data-d=r]{grid-column:3;grid-row:2}.dpad [data-d=d]{grid-column:2;grid-row:3}.ab{display:flex;gap:14px;align-items:center}.ab button{width:62px;height:62px;border-radius:50%;font-weight:900}#wA{background:#ff4f8b;margin-top:-30px}#wB{background:#5a6290}"
    + ".whelp{font-size:12px;opacity:.75;margin:0;text-align:center}@media(hover:hover) and (pointer:fine){#world .wpad{display:none}}@media(hover:none){#world .whelp{display:none}}";

  /* ---------- 대화·메뉴 ---------- */
  function say(lines, then) { lines = [].concat(lines); lines.forEach(function (l, i) { Q.push({ t: l, f: i === lines.length - 1 ? then : null }); }); showText(); }
  function showText() { if (!Q.length) { ui.wText.hidden = true; return; } ui.wText.hidden = false; ui.wText.textContent = Q[0].t; ui.wMenu.hidden = true; }
  function press(k) {
    if (!ON) return;
    if (Q.length) { if (k === "A" || k === "B") { var q = Q.shift(); showText(); if (q.f) q.f(); if (!Q.length && !MENU && BT) battleMenu(); else if (!Q.length && MENU) drawMenu(); } return; }
    if (MENU) { if (k === "A") { var it = MENU.items[MENU.sel]; if (it && !it.dis && it.f) it.f(); } else if (k === "B" && MENU.back) MENU.back(); return; }
    if (BT) return;
    if (k === "A") interact();
  }
  function menu(title, items, back, opt) { MENU = { title: title, items: items, back: back, sel: Math.max(0, items.findIndex(function (i) { return !i.dis; })), one: opt && opt.one, html: opt && opt.html }; drawMenu(); }
  function closeMenu() { MENU = null; ui.wMenu.hidden = true; }
  function drawMenu() {
    if (!MENU) return; var M = MENU; ui.wMenu.hidden = false; ui.wMenu.className = "wmenu" + (M.one ? " one" : "");
    ui.wMenu.innerHTML = (M.title ? "<h4>" + esc(M.title) + "</h4>" : "") + (M.html || "") + M.items.map(function (it, i) { return '<button data-i="' + i + '"' + (it.dis ? " disabled" : "") + (i === M.sel ? ' class="sel"' : "") + ">" + (it.ic ? '<canvas data-ic="' + it.ic + '" width="16" height="16"></canvas>' : "") + "<span>" + esc(it.n) + "</span>" + (it.s ? "<small>" + esc(it.s) + "</small>" : "") + "</button>"; }).join("");
    ui.wMenu.querySelectorAll("canvas[data-ic]").forEach(function (c) { var x = c.getContext("2d"); x.imageSmoothingEnabled = false; if (SP[c.dataset.ic]) x.drawImage(spriteOf(c.dataset.ic), 0, 0); });
    ui.wMenu.querySelectorAll("canvas[data-dx]").forEach(function (c) { var x = c.getContext("2d"); x.imageSmoothingEnabled = false; var id = c.dataset.dx, seen = W.seen.indexOf(id) >= 0; var s = spriteOf(id); if (seen) x.drawImage(s, 0, 0); else { x.drawImage(s, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = "#3a4070"; x.fillRect(0, 0, 16, 16); x.globalCompositeOperation = "source-over"; } });
  }
  function menuMove(d) { var M = MENU, n = M.items.length, cols = M.one ? 1 : 2, s = M.sel; var step = { u: -cols, d: cols, l: -1, r: 1 }[d]; for (var k = 0; k < n; k++) { s = (s + step + n) % n; if (!M.items[s].dis) break; } M.sel = s; drawMenu(); }
  function toast(t) { ui.wToast.textContent = t; ui.wToast.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { ui.wToast.classList.remove("on"); }, 1800); }
  function hud() { var S = BYT.S; ui.wBits.textContent = (S ? S.bits : 0) + " 비트 · 배지 " + W.badges.length; }

  /* ---------- 걷기 ---------- */
  var DV = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
  function tryStep(d) {
    me.dir = d; var nx = me.x + DV[d][0], ny = me.y + DV[d][1];
    if (MAP[ny] && MAP[ny][nx] === "D") { me.x = nx; me.y = ny; me.px = nx * TS; me.py = ny * TS; enterDoor(bld(nx, ny - 1) || bld(nx, ny)); return; }
    if (solid(nx, ny)) return;
    fol.x = me.x; fol.y = me.y; fol.dir = d;
    me.x = nx; me.y = ny; me.moving = 1; me.step++;
  }
  function nudge(d) { if (!ON || BT || Q.length || MENU || me.moving) return; if (me.dir !== d) { me.dir = d; me.turnT = T + 150; return; } tryStep(d); }
  function arrive() {
    var a = area(me.y); if (a !== lastArea) { lastArea = a; ui.wArea.textContent = a; toast(a); save(); }
    var t = MAP[me.y][me.x];
    if (t === ",") { var zone = me.y >= 48 && me.y <= 63 ? WILD.r1 : me.y >= 16 && me.y <= 31 ? WILD.r2 : null; if (zone && Math.random() < .12) { held = null; startWild(zone); return; } }
    /* 트레이너 시선: 바로 앞 3칸 */
    for (var i = 0; i < NPC.length; i++) { var n = NPC[i]; if (!n.trainer || W.beaten[n.id] || !n.dir) continue; var v = DV[n.dir]; for (var s = 1; s <= 3; s++) { if (n.x + v[0] * s === me.x && n.y + v[1] * s === me.y) { held = null; me.dir = { u: "d", d: "u", l: "r", r: "l" }[n.dir]; say([n.trainer.n + ": " + n.talk[0]], function () { startTrainer(n.trainer, n.id); }); return; } if (solid(n.x + v[0] * s, n.y + v[1] * s)) break; } }
  }
  function interact() {
    var v = DV[me.dir], fx = me.x + v[0], fy = me.y + v[1], n = npcAt(fx, fy);
    var fm = favMon(); if (fm && fol.x === fx && fol.y === fy) { fol.heart = T + 1500; var hp = fm.hp / stats(fm).hp, k = nm(fm); say(hp < .3 ? k + josa(k, "은", "는") + " 지쳐 보인다… 회복소에 가자." : pick([k + josa(k, "은", "는") + " 기분이 좋아 보인다! ♥", k + josa(k, "이", "가") + " 몸을 비비며 다가왔다.", k + josa(k, "은", "는") + " 풀숲 쪽을 신나게 바라보고 있다.", k + josa(k, "이", "가") + " 폴짝 뛰었다!"])); return; }
    if (n) {
      if (n.trainer && !W.beaten[n.id]) { say([n.trainer.n + ": " + n.talk[0]], function () { startTrainer(n.trainer, n.id); }); return; }
      if (n.trainer) { say(n.trainer.n + ": " + n.trainer.win); return; }
      say(n.talk.slice()); return;
    }
    var lg = legAt(fx, fy);
    if (lg) { var st = legState(lg); if (st === "here") { say(lg.hi, function () { startLegend(lg); }); return; } if (st === "hide") { say(lg.hint); return; } if (st === "gone") { say("아무것도 없다. 내일 다시 와 볼까?"); return; } }
    if (MAP[fy] && MAP[fy][fx] === "S") { say("[표지판] " + SIGN[fx + "," + fy]); return; }
    if (MAP[fy] && MAP[fy][fx] === "W") { say("맑은 물이 반짝이고 있다."); return; }
  }
  function enterDoor(b) {
    var back = function () { me.y += 1; me.py = me.y * TS; me.dir = "d"; folReset(); closeMenu(); hud(); };
    if (!b) { back(); return; }
    if (b.k === "heal") { say(["회복소에 어서 오세요! 바이트링을 쉬게 해 드릴게요.", "♪ 띠리리링… 모두 건강해졌어요!"], function () { W.party.forEach(function (m) { m.hp = stats(m).hp; }); W.heal = [b.door[0], b.door[1] + 1]; save(); menu("회복소", [{ n: "보관함 열기", s: W.box.length + "마리", f: function () { boxMenu(back); } }, { n: "나가기", f: back }], back); }); return; }
    if (b.k === "shop") { shopMenu(back); return; }
    if (b.k === "home") { say(["우리 집이다. 따뜻한 냄새가 난다.", "(파티가 푹 쉬었다)"], function () { W.party.forEach(function (m) { m.hp = stats(m).hp; }); back(); }); return; }
    if (b.k === "gym") {
      var G = GYMS[b.id];
      if (W.badges.indexOf(G.badge) >= 0) { say(G.n + ": 또 왔구나! 네 바이트링들 정말 많이 컸네.", back); return; }
      if (b.id === "g2" && W.badges.indexOf("물결 배지") < 0) { say("문이 잠겨 있다. 먼저 물결 배지를 받아 오자.", back); return; }
      say([G.n + ": " + G.hi], function () { back(); startTrainer({ n: G.n, team: G.team, bits: G.bits, win: G.win, badge: G.badge, gym: 1 }, "gym_" + b.id); });
    }
  }

  /* ---------- 메뉴들 ---------- */
  function mline(m) { var s = stats(m); return "Lv." + m.lv + " · HP " + m.hp + "/" + s.hp + " · EXP " + m.exp + "/" + needExp(m.lv); }
  function partyMenu(onPick, back) {
    back = back || closeMenu;
    menu("파티 (" + W.party.length + "/6)", W.party.map(function (m, i) {
      return { n: nm(m), s: mline(m), ic: m.id, f: function () { if (onPick) { onPick(i); return; } monMenu(i); } };
    }).concat([{ n: "닫기", f: back }]), back, { one: 1 });
  }
  function monMenu(i) {
    var m = W.party[i], s = stats(m), S0 = SP[m.id], nx = S0.next ? SP[S0.next].n + " (Lv." + S0.evoLv + ")" : "최종 모습";
    menu(nm(m) + " · " + S0.t + " · 공격 " + s.atk + " 방어 " + s.def + " 속도 " + s.spd + " · 다음 진화 " + nx, [
      { n: (W.fav === m.uid || (!W.fav && i === 0)) ? "♥ 지금 따라다니는 최애" : "최애로 정하기 (뒤에서 따라다녀요)", dis: W.fav === m.uid || (!W.fav && i === 0), f: function () { W.fav = m.uid; save(); toast(nm(m) + josa(nm(m), "이", "가") + " 따라다녀요"); partyMenu(); } },
      { n: "맨 앞으로", dis: i === 0, f: function () { W.party.unshift(W.party.splice(i, 1)[0]); save(); partyMenu(); } },
      { n: "회복약 먹이기", s: W.bag.pot + "개", dis: !W.bag.pot || m.hp >= s.hp, f: function () { W.bag.pot--; m.hp = Math.min(s.hp, m.hp + 30); save(); partyMenu(); } },
      { n: "돌아가기", f: function () { partyMenu(); } }
    ], function () { partyMenu(); }, { one: 1 });
  }
  function bagMenu() {
    menu("가방", [{ n: "바이트캡슐", s: W.bag.cap + "개", f: function () { say("풀숲에서 만난 야생 바이트링에게 던지면 잡을 수 있어요. 체력이 적을수록 잘 잡혀요."); } },
      { n: "회복약", s: W.bag.pot + "개", f: function () { partyMenu(function (i) { var m = W.party[i], s = stats(m); if (!W.bag.pot || m.hp >= s.hp) { toast("쓸 수 없어요"); return; } W.bag.pot--; m.hp = Math.min(s.hp, m.hp + 30); save(); toast(nm(m) + " HP +30"); bagMenu(); }, bagMenu); } },
      { n: "배지 " + W.badges.length + "개", s: W.badges.join(", ") || "아직 없어요" }, { n: "닫기", f: closeMenu }], closeMenu);
  }
  function dexMenu() {
    var html = '<div class="dexg">' + DEXO.map(function (id) { var seen = W.seen.indexOf(id) >= 0, got = W.caught.indexOf(id) >= 0; return '<div class="dx' + (SP[id].legend ? ' lg' : '') + '"><canvas data-dx="' + id + '" width="16" height="16"></canvas><br>' + String(SP[id].no).padStart(2, "0") + " " + (seen ? esc(SP[id].n) : "???") + (got ? " ●" : "") + "</div>"; }).join("") + "</div>";
    menu("월드 도감 · 만남 " + W.seen.length + " · 잡음 " + W.caught.length + " / " + DEXO.length, [{ n: "닫기", f: closeMenu }], closeMenu, { one: 1, html: html });
  }
  function shopMenu(back) {
    var S = BYT.S;
    var buy = function (k, cost, n) { if (S.bits < cost) { toast("비트가 모자라요"); return; } S.bits -= cost; W.bag[k]++; save(); hud(); toast(n + " 1개 샀어요"); shopMenu(back); };
    menu("상점 · " + S.bits + " 비트", [{ n: "바이트캡슐", s: "30 비트", f: function () { buy("cap", 30, "바이트캡슐"); } }, { n: "회복약 (HP +30)", s: "20 비트", f: function () { buy("pot", 20, "회복약"); } }, { n: "나가기", f: back }], back, { one: 1 });
  }
  function boxMenu(back) {
    var items = W.box.map(function (m, i) { return { n: nm(m), s: mline(m), ic: m.id, dis: W.party.length >= 6, f: function () { W.party.push(W.box.splice(i, 1)[0]); save(); boxMenu(back); } }; });
    items.push({ n: "파티에서 맡기기", dis: W.party.length <= 1, f: function () { partyMenu(function (i) { if (W.party.length <= 1) return; W.box.push(W.party.splice(i, 1)[0]); save(); boxMenu(back); }, function () { boxMenu(back); }); } });
    items.push({ n: "닫기", f: back });
    menu("보관함 · 눌러서 파티로 데려오기 (파티 " + W.party.length + "/6)", items, back, { one: 1 });
  }

  /* ---------- 전투 ---------- */
  function wildPick(z) { var tot = z.pool.reduce(function (a, p) { return a + p[1]; }, 0), r = Math.random() * tot; for (var i = 0; i < z.pool.length; i++) { r -= z.pool[i][1]; if (r < 0) return z.pool[i][0]; } return z.pool[0][0]; }
  function lead() { for (var i = 0; i < W.party.length; i++) if (W.party[i].hp > 0) return i; return -1; }
  function startWild(z) {
    var id = wildPick(z), lv = rnd(z.lv[0], z.lv[1]); var m = mk(id, lv);
    seeDex(id); beginBattle({ wild: 1, foes: [m], n: "야생" });
    say(["앗! 야생 " + SP[id].n + josa(SP[id].n, "이", "가") + " 튀어나왔다!", "가랏, " + nm(W.party[BT.me]) + "!"]);
  }
  function startLegend(L) {
    var id = legSp(LEGS.indexOf(L)), m = mk(id, L.lv); seeDex(id);
    beginBattle({ wild: 1, foes: [m], n: "전설" }); BT.leg = L.id;
    say(["전설의 바이트링 " + SP[id].n + josa(SP[id].n, "이", "가") + " 앞을 막아섰다!", "가랏, " + nm(W.party[BT.me]) + "!"]);
  }
  function startTrainer(tr, id) {
    var foes = tr.team.map(function (t) { return mk(t[0], t[1]); }); foes.forEach(function (f) { seeDex(f.id); });
    beginBattle({ wild: 0, foes: foes, n: tr.n, tr: tr, tid: id });
    say([tr.n + josa(tr.n, "이", "가") + " 승부를 걸어왔다!", tr.n + josa(tr.n, "은", "는") + " " + SP[foes[0].id].n + josa(SP[foes[0].id].n, "을", "를") + " 내보냈다!", "가랏, " + nm(W.party[BT.me]) + "!"]);
  }
  function beginBattle(o) {
    var li = lead(); if (li < 0) { W.party.forEach(function (m) { m.hp = stats(m).hp; }); li = 0; }
    BT = { wild: o.wild, foes: o.foes, fi: 0, me: li, n: o.n, tr: o.tr, tid: o.tid, t0: T, fx: null, buf: { me: 0, foe: 0 }, catchA: null, used: [li] };
    closeMenu(); held = null; boxes();
  }
  function foe() { return BT.foes[BT.fi]; }
  function mine() { return W.party[BT.me]; }
  function boxes() {
    if (!BT) { ui.wFoe.hidden = ui.wMe.hidden = true; return; }
    var f = foe(), m = mine(), fs = stats(f), ms = stats(m);
    var bar = function (h, mx) { var p = Math.max(0, h / mx * 100); return '<div class="hp"><i class="' + (p < 25 ? "low" : p < 50 ? "mid" : "") + '" style="width:' + p + '%"></i></div>'; };
    ui.wFoe.hidden = false; ui.wMe.hidden = false;
    ui.wFoe.innerHTML = "<b>" + esc(nm(f)) + "</b> <small>Lv." + f.lv + " · " + SP[f.id].t + (BT.wild && W.caught.indexOf(f.id) >= 0 ? " · ●" : "") + "</small>" + bar(f.hp, fs.hp);
    ui.wMe.innerHTML = "<b>" + esc(nm(m)) + "</b> <small>Lv." + m.lv + "</small>" + bar(m.hp, ms.hp) + "<small>HP " + Math.max(0, m.hp) + " / " + ms.hp + "</small>" + '<div class="xpr"><span>EXP</span><div class="xp"><i style="width:' + Math.min(100, m.exp / needExp(m.lv) * 100) + '%"></i></div><small>' + m.exp + "/" + needExp(m.lv) + "</small></div>";
  }
  function battleMenu() {
    if (!BT || Q.length) return;
    menu(nm(mine()) + josa(nm(mine()), "은", "는") + " 무엇을 할까?", [
      { n: "싸우기", f: fightMenu }, { n: "가방", f: bBag }, { n: "바이트링", f: function () { partyMenu(function (i) { bSwitch(i, false); }, battleMenu); } }, { n: BT.wild ? "도망치기" : "도망 못 감", dis: !BT.wild, f: bRun }
    ], null);
  }
  function fightMenu() {
    var mv = movesOf(mine());
    menu("기술을 고르세요", mv.map(function (m) { return { n: m.n, s: m.buff ? "공격력 올리기" : "위력 " + m.p + (m.t ? " · " + m.t : ""), f: function () { closeMenu(); turn({ k: "mv", mv: m }); } }; }).concat([{ n: "돌아가기", f: battleMenu }]), battleMenu);
  }
  function bBag() {
    var items = [];
    if (BT.wild) items.push({ n: "바이트캡슐", s: W.bag.cap + "개", dis: !W.bag.cap, f: function () { closeMenu(); turn({ k: "cap" }); } });
    items.push({ n: "회복약 (HP +30)", s: W.bag.pot + "개", dis: !W.bag.pot, f: function () { partyMenu(function (i) { var m = W.party[i], s = stats(m); if (m.hp <= 0 || m.hp >= s.hp) { toast("쓸 수 없어요"); return; } closeMenu(); turn({ k: "pot", i: i }); }, bBag); } });
    items.push({ n: "돌아가기", f: battleMenu });
    menu("가방", items, battleMenu, { one: 1 });
  }
  function bRun() { closeMenu(); var ok = Math.random() < .55 + (stats(mine()).spd - stats(foe()).spd) / 100; if (ok) { say("무사히 도망쳤다!", endBattle); } else { turn({ k: "fail" }); } }
  function bSwitch(i, forced) {
    if (i === BT.me && !forced) { toast("이미 나와 있어요"); return; }
    if (W.party[i].hp <= 0) { toast("지쳐서 싸울 수 없어요"); return; }
    closeMenu(); var old = nm(mine()); BT.me = i; BT.buf.me = 0; if (BT.used.indexOf(i) < 0) BT.used.push(i); boxes();
    if (forced) { say("가랏, " + nm(mine()) + "!"); return; }
    say([old + ", 돌아와!", "가랏, " + nm(mine()) + "!"], function () { foeAct(function () { afterRound(); }); });
  }
  function dmg(a, d, mv, ba, bd) {
    var A = stats(a), D = stats(d), crit = Math.random() < .07;
    var v = ((a.lv * .4 + 2) * mv.p * (A.atk * (1 + .25 * ba)) / Math.max(1, D.def) / 28 + 2) * (.85 + Math.random() * .15) * (crit ? 1.5 : 1) * (mv.t === SP[a.id].t ? 1.15 : 1);
    return { n: Math.max(1, Math.round(v)), crit: crit };
  }
  function act(side, mv, done) {
    var a = side === "me" ? mine() : foe(), d = side === "me" ? foe() : mine(), lines = [nm(a) + "의 " + mv.n + "!"];
    if (mv.buff) { if (BT.buf[side] >= 3) lines.push("더 이상 오르지 않는다!"); else { BT.buf[side]++; lines.push(nm(a) + "의 공격력이 올라갔다!"); } BT.fx = { k: "buff", side: side, t: T }; say(lines, done); return; }
    if (Math.random() < .05) { lines.push("하지만 빗나갔다!"); say(lines, done); return; }
    var r = dmg(a, d, mv, BT.buf[side], 0); BT.fx = { k: "hit", side: side, t: T };
    say(lines, function () { d.hp = Math.max(0, d.hp - r.n); boxes(); var L = []; if (r.crit) L.push("급소에 맞았다!"); if (L.length) say(L, done); else done(); });
  }
  function foeAct(done) {
    var f = foe(); if (f.hp <= 0) { done(); return; }
    var mv = movesOf(f); var pickM = BT.wild ? pick(mv) : mv.reduce(function (b, m) { return (m.p || 0) > (b.p || 0) ? m : b; }, mv[0]);
    if (!BT.wild && Math.random() < .25) pickM = pick(mv);
    act("foe", pickM, done);
  }
  function turn(c) {
    if (c.k === "cap") { throwCap(); return; }
    if (c.k === "pot") { var m = W.party[c.i], s = stats(m); W.bag.pot--; m.hp = Math.min(s.hp, m.hp + 30); boxes(); say(nm(m) + "의 HP가 회복됐다!", function () { foeAct(afterRound); }); return; }
    if (c.k === "fail") { say("도망칠 수 없었다!", function () { foeAct(afterRound); }); return; }
    var meFirst = stats(mine()).spd >= stats(foe()).spd;
    if (meFirst) act("me", c.mv, function () { if (foe().hp <= 0) { afterRound(); return; } foeAct(afterRound); });
    else foeAct(function () { if (mine().hp <= 0) { afterRound(); return; } act("me", c.mv, afterRound); });
  }
  function afterRound() {
    if (!BT) return;
    if (foe().hp <= 0) { foeDown(); return; }
    if (mine().hp <= 0) { meDown(); return; }
    battleMenu();
  }
  function gainExp(m, n, after) {
    m.exp += n; var L = [nm(m) + josa(nm(m), "은", "는") + " 경험치 " + n + "을 얻었다!"];
    while (m.exp >= needExp(m.lv) && m.lv < 60) { var before = stats(m); m.exp -= needExp(m.lv); m.lv++; var aft = stats(m); m.hp += aft.hp - before.hp; L.push(nm(m) + josa(nm(m), "은", "는") + " 레벨 " + m.lv + josa(String(m.lv), "이", "가") + " 되었다!"); if (m.lv === 8) L.push("기합 넣기를 배웠다!"); if (m.lv === 18) L.push(TMV[SP[m.id].t][1] + josa(TMV[SP[m.id].t][1], "을", "를") + " 배웠다!"); }
    var s = SP[m.id]; if (s.next && m.lv >= s.evoLv) { var oldN = nm(m), was = !m.nick; L.push("어라…? " + oldN + "의 모습이…!"); m.id = s.next; m.hp = Math.min(stats(m).hp, m.hp + 10); seeDex(m.id); catchDex(m.id); L.push(oldN + josa(oldN, "은", "는") + " " + SP[m.id].n + josa(SP[m.id].n, "으로", "로") + " 진화했다!"); BT && (BT.fx = { k: "evo", t: T }); }
    boxes(); say(L, after);
  }
  function foeDown() {
    var f = foe(), base = Math.round((SP[f.id].base.reduce(function (a, b) { return a + b; }, 0) / 4) * f.lv / 5 * (BT.wild ? 1 : 1.5));
    var m = mine();
    say(BT.wild ? "야생 " + nm(f) + josa(nm(f), "은", "는") + " 쓰러졌다!" : nm(f) + josa(nm(f), "은", "는") + " 쓰러졌다!", function () {
      var others = (BT.used || []).filter(function (i) { return i !== BT.me && W.party[i] && W.party[i].hp > 0; }).map(function (i) { return W.party[i]; });
      var chain = function (k, done) { if (k >= others.length) { done(); return; } gainExp(others[k], Math.max(1, Math.round(base / 2)), function () { chain(k + 1, done); }); };
      gainExp(m, base, function () { chain(0, function () {
        boxes();
        if (!BT.wild && BT.fi < BT.foes.length - 1) { BT.fi++; BT.buf.foe = 0; boxes(); say(BT.n + josa(BT.n, "은", "는") + " " + SP[foe().id].n + josa(SP[foe().id].n, "을", "를") + " 내보냈다!", battleMenu); return; }
        if (BT.wild) { if (BT.leg) { W.leg = W.leg || {}; W.leg[BT.leg] = Date.now() + 20 * 3600 * 1000; say(nm(f) + josa(nm(f), "은", "는") + " 빛이 되어 사라졌다… 내일 다시 나타날 것 같다.", endBattle); return; } endBattle(); return; }
        var tr = BT.tr, S = BYT.S; S.bits += tr.bits; W.beaten[BT.tid] = 1;
        var L = [tr.n + josa(tr.n, "과", "와") + "의 승부에서 이겼다!", tr.n + ": " + tr.win, tr.bits + " 비트를 받았다!"];
        if (tr.badge && W.badges.indexOf(tr.badge) < 0) { W.badges.push(tr.badge); L.push(tr.badge + josa(tr.badge, "을", "를") + " 받았다! ✨"); }
        say(L, endBattle);
      }); });
    });
  }
  function meDown() {
    say(nm(mine()) + josa(nm(mine()), "은", "는") + " 지쳐 쓰러졌다!", function () {
      if (lead() < 0) {
        say(["싸울 수 있는 바이트링이 없다…", "급히 마지막으로 들른 회복소로 돌아갔다."], function () { var S = BYT.S; var lost = Math.floor(S.bits * .1); S.bits -= lost; W.party.forEach(function (m) { m.hp = stats(m).hp; }); me.x = W.heal[0]; me.y = W.heal[1]; me.px = me.x * TS; me.py = me.y * TS; me.dir = "d"; folReset(); endBattle(); if (lost) toast(lost + " 비트를 잃었어요"); });
        return;
      }
      partyMenu(function (i) { bSwitch(i, true); }, null);
      MENU.title = "다음 바이트링을 고르세요"; MENU.back = null; drawMenu();
    });
  }
  function throwCap() {
    W.bag.cap--; var f = foe(), s = stats(f);
    var ch = Math.max(.06, Math.min(.95, (1 - (f.hp / s.hp) * .78) * (1 - f.lv / 90) * (SP[f.id].legend ? .22 : SP[f.id].max === 1 ? .55 : 1)));
    var shakes = 0; for (var i = 0; i < 3; i++) if (Math.random() < Math.pow(ch, 1 / 3)) shakes++; else break;
    var ok = shakes === 3; BT.catchA = { t: T, shakes: shakes, ok: ok };
    say("바이트캡슐을 던졌다!", function () {
      setTimeout(function () {
        if (!BT) return;
        if (ok) {
          var m = foe(); m.exp = 0; catchDex(m.id); if (BT.leg) { W.leg = W.leg || {}; W.leg[BT.leg] = "caught"; } var where = W.party.length < 6 ? "파티" : "보관함"; if (W.party.length < 6) W.party.push(m); else W.box.push(m);
          say(["좋았어! " + SP[m.id].n + josa(SP[m.id].n, "을", "를") + " 잡았다!", SP[m.id].n + josa(SP[m.id].n, "은", "는") + " " + where + "에 들어갔다."], endBattle);
        } else { BT.catchA = null; say(pick(["아앗! 캡슐에서 튀어나왔다!", "아깝다! 거의 잡았는데!", "캡슐이 열려 버렸다!"]), function () { foeAct(afterRound); }); }
      }, 400 + shakes * 650);
    });
  }
  function endBattle() { BT = null; boxes(); closeMenu(); save(); hud(); }
  function seeDex(id) { if (W.seen.indexOf(id) < 0) W.seen.push(id); }
  function catchDex(id) { seeDex(id); if (W.caught.indexOf(id) < 0) W.caught.push(id); }

  /* ---------- 그리기 ---------- */
  function px(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }
  function tile(t, X, Y, tx, ty) {
    var alt = (tx * 7 + ty * 13) % 5;
    if (t === "T") { px(X, Y, 16, 16, "#3f9a3a"); px(X + 2, Y + 1, 12, 10, "#2f7a2e"); px(X + 3, Y + 2, 6, 4, "#4fb84a"); px(X + 1, Y + 4, 14, 5, "#2f7a2e"); px(X + 6, Y + 10, 4, 5, "#7a4a2a"); px(X + 4, Y + 2, 2, 2, "#6fd86a"); return; }
    if (t === "W") { px(X, Y, 16, 16, "#2f8fe6"); var w = (Math.floor(T / 400) + tx + ty) % 4; px(X + 2 + w * 2, Y + 4, 5, 1, "#8ad0ff"); px(X + 8 - w, Y + 11, 5, 1, "#8ad0ff"); return; }
    if (t === "B") { px(X, Y, 16, 16, "#2f8fe6"); px(X + 1, Y, 14, 16, "#b07a4a"); for (var b = 0; b < 16; b += 4) px(X + 1, Y + b, 14, 1, "#8a5a32"); return; }
    if (t === "=") { px(X, Y, 16, 16, "#e8c98a"); if (alt === 1) px(X + 4, Y + 6, 2, 2, "#d4b070"); if (alt === 3) px(X + 10, Y + 11, 2, 1, "#d4b070"); return; }
    px(X, Y, 16, 16, "#7cd05a"); if (alt === 0) { px(X + 3, Y + 4, 1, 2, "#5cb03a"); px(X + 11, Y + 10, 1, 2, "#5cb03a"); }
    if (t === ",") { var sw = (me.x === tx && me.y === ty) ? 1 : 0; for (var i = 0; i < 4; i++) { var gx = X + 1 + i * 4, gy = Y + 3 + (i % 2) * 6; px(gx, gy + 3, 3, 4, "#2f9a2a"); px(gx + 1 - sw, gy, 1, 4, "#3fb83a"); px(gx, gy + 2, 1, 2, "#3fb83a"); px(gx + 2, gy + 1, 1, 3, "#3fb83a"); } return; }
    if (t === "F") { var cs = ["#ff6a8a", "#ffd23a", "#ffffff", "#ff9ad5"]; px(X + 3, Y + 4, 3, 3, cs[alt % 4]); px(X + 4, Y + 5, 1, 1, "#ffb000"); px(X + 10, Y + 10, 3, 3, cs[(alt + 1) % 4]); px(X + 11, Y + 11, 1, 1, "#ffb000"); return; }
    if (t === "#") { px(X, Y + 6, 16, 2, "#a8743a"); px(X, Y + 11, 16, 2, "#a8743a"); px(X + 2, Y + 4, 2, 11, "#c48a4a"); px(X + 12, Y + 4, 2, 11, "#c48a4a"); return; }
    if (t === "S") { px(X + 7, Y + 8, 2, 7, "#7a4a2a"); px(X + 2, Y + 2, 12, 8, "#c48a4a"); px(X + 3, Y + 3, 10, 6, "#e8c98a"); px(X + 4, Y + 5, 8, 1, "#7a4a2a"); return; }
  }
  var ROOF = { heal: ["#ff6a9a", "#d04a7a"], shop: ["#4a8aff", "#2a5ad0"], home: ["#ff8a3d", "#d0602a"], gym: ["#8a5cff", "#5a3ad0"] };
  function drawBld(b, ox, oy) {
    var X = b.x * TS - ox, Y = b.y * TS - oy, w = b.w * TS, h = b.h * TS, R = ROOF[b.k];
    px(X, Y + h * .45, w, h * .55, "#fff4dc"); px(X, Y + h - 2, w, 2, "#c8b48a");
    px(X - 2, Y, w + 4, h * .5, R[0]); px(X - 2, Y + h * .5 - 3, w + 4, 3, R[1]); for (var i = 0; i < w; i += 6) px(X + i, Y + 3, 3, 2, "rgba(255,255,255,.35)");
    var dx = b.door[0] * TS - ox, dy = b.door[1] * TS - oy; px(dx + 3, dy - 2, 10, 2, R[1]); px(dx + 3, dy, 10, 16, "#5a3a2a"); px(dx + 10, dy + 8, 2, 2, "#ffd23a");
    for (var k = 0; k < b.w; k++) { var wx = (b.x + k) * TS - ox; if (b.x + k === b.door[0]) continue; if (k % 2 === 0) { px(wx + 4, Y + h * .55 + 3, 8, 7, "#8ad0ff"); px(wx + 4, Y + h * .55 + 3, 8, 1, "#5a6290"); } }
    /* 지붕 표식 */
    var cx = X + w / 2, cy = Y + h * .22;
    if (b.k === "heal") { px(cx - 4, cy - 1, 8, 3, "#fff"); px(cx - 1, cy - 4, 3, 9, "#fff"); }
    if (b.k === "shop") { px(cx - 4, cy - 3, 8, 6, "#fff"); px(cx - 2, cy - 5, 4, 2, "#fff"); px(cx - 3, cy - 2, 6, 4, "#2a5ad0"); }
    if (b.k === "gym") { for (var s = 0; s < 5; s++) { var a = s * 1.2566 - 1.57; px(cx + Math.cos(a) * 5 - 1, cy + Math.sin(a) * 5 - 1, 3, 3, "#ffd23a"); } px(cx - 2, cy - 2, 4, 4, "#ffd23a"); }
  }
  function drawPerson(X, Y, dir, frame, top, hair, skin) {
    skin = skin || "#ffe0c4"; var O = "#1a1530", bob = frame ? 1 : 0;
    px(X + 3, Y + 15, 10, 2, "rgba(0,0,0,.18)");
    /* 다리 */
    var l1 = frame === 1 ? 1 : 0, l2 = frame === 2 ? 1 : 0;
    px(X + 5, Y + 12 - l1, 2, 3 + l1, "#2a3a6a"); px(X + 9, Y + 12 - l2, 2, 3 + l2, "#2a3a6a");
    /* 몸 */
    px(X + 4, Y + 8 + bob * 0, 8, 5, top); px(X + 4, Y + 12, 8, 1, mix(top, "#000000", .3));
    if (dir === "l" || dir === "r") { px(X + (dir === "l" ? 7 : 7), Y + 9, 2, 3, mix(top, "#000000", .2)); }
    else { px(X + 3, Y + 9, 1, 3, top); px(X + 12, Y + 9, 1, 3, top); px(X + 3, Y + 11, 1, 1, skin); px(X + 12, Y + 11, 1, 1, skin); }
    /* 머리 */
    px(X + 3, Y + 1, 10, 8, O); px(X + 4, Y + 2, 8, 6, skin);
    if (dir === "u") { px(X + 4, Y + 1, 8, 7, hair); }
    else {
      px(X + 4, Y + 1, 8, 3, hair);
      if (dir === "d") { px(X + 4, Y + 4, 1, 2, hair); px(X + 11, Y + 4, 1, 2, hair); px(X + 5, Y + 5, 2, 2, O); px(X + 9, Y + 5, 2, 2, O); px(X + 5, Y + 5, 1, 1, "#fff"); px(X + 9, Y + 5, 1, 1, "#fff"); px(X + 4, Y + 7, 1, 1, "#ffb0c0"); px(X + 11, Y + 7, 1, 1, "#ffb0c0"); }
      if (dir === "l") { px(X + 9, Y + 1, 3, 6, hair); px(X + 5, Y + 5, 2, 2, O); }
      if (dir === "r") { px(X + 4, Y + 1, 3, 6, hair); px(X + 9, Y + 5, 2, 2, O); }
    }
  }
  function myLook() { var B = BYT, L = (B.S && B.S.tr) || {}; return { top: B.TTEEC[L.tc || 0] || "#ff4f8b", hair: B.THAIRC[L.hc || 0] || "#2a1d18", skin: B.TSKIN[L.sk || 0] || "#ffe0c4" }; }
  function drawWorld() {
    var ox = Math.round(me.px + 8 - 80), oy = Math.round(me.py + 8 - 76);
    ox = Math.max(0, Math.min(MW * TS - 160, ox)); oy = Math.max(0, Math.min(MH * TS - 144, oy));
    var tx0 = Math.floor(ox / TS), ty0 = Math.floor(oy / TS);
    for (var ty = ty0; ty <= ty0 + VH + 1; ty++) for (var tx = tx0; tx <= tx0 + VW + 1; tx++) { if (ty >= MH || tx >= MW) continue; var t = MAP[ty][tx]; if (t === "H" || t === "D") t = "."; tile(t, tx * TS - ox, ty * TS - oy, tx, ty); }
    BLD.forEach(function (b) { if ((b.y + b.h) * TS > oy && b.y * TS < oy + 144) drawBld(b, ox, oy); });
    NPC.forEach(function (n) { if (n.guard && W.badges.indexOf("물결 배지") >= 0) return; var X = n.x * TS - ox, Y = n.y * TS - oy; if (X < -16 || Y < -16 || X > 160 || Y > 144) return; var face = n.face || n.dir || "d"; drawPerson(X, Y - 2, face, 0, n.c, n.hair); if (n.trainer && !W.beaten[n.id]) { px(X + 7, Y - 8, 2, 4, "#ff4f5a"); px(X + 7, Y - 3, 2, 1, "#ff4f5a"); } });
    LEGS.forEach(function (lg, i) { if (legState(lg) !== "here") { if (legState(lg) === "hide" && Math.floor(T / 600) % 3 === 0) { var X0 = lg.x * TS - ox, Y0 = lg.y * TS - oy; px(X0 + 7, Y0 + 6, 2, 2, "#ffffff"); } return; } var X = lg.x * TS - ox, Y = lg.y * TS - oy, bob = Math.sin(T / 300) * 1.5; if (X < -24 || Y < -24 || X > 170 || Y > 154) return;
      g.globalAlpha = .35 + .2 * Math.sin(T / 250); g.fillStyle = SP[legSp(i)].pal.c; g.beginPath(); g.ellipse(X + 8, Y + 14, 9, 3, 0, 0, 6.283); g.fill(); g.globalAlpha = 1; g.drawImage(spriteOf(legSp(i)), X, Y - 4 + bob, 16, 16);
      for (var k = 0; k < 3; k++) { var a = T / 500 + k * 2.09; px(X + 8 + Math.cos(a) * 10, Y + 4 + Math.sin(a) * 6, 1, 1, "#ffffff"); } });
    var fm = favMon(), drawFol = function () { if (!fm || (fol.x === me.x && fol.y === me.y)) return; var X = fol.px - ox, Y = fol.py - oy, hop = me.moving ? Math.abs(Math.sin(me.anim * Math.PI)) * 2 : Math.abs(Math.sin(T / 400)) * .8;
      px(X + 3, Y + 13, 10, 2, "rgba(0,0,0,.18)"); g.save(); g.translate(X + 8, Y + 15 - hop); if (fol.dir === "r") g.scale(-1, 1); g.drawImage(spriteOf(fm.id), -7, -14, 14, 14); g.restore();
      if (T < fol.heart) { var hy = Y - 6 - (1 - (fol.heart - T) / 1500) * 6; px(X + 6, hy, 2, 2, "#ff4f8b"); px(X + 9, hy, 2, 2, "#ff4f8b"); px(X + 5, hy + 1, 7, 2, "#ff4f8b"); px(X + 6, hy + 3, 5, 1, "#ff4f8b"); px(X + 7, hy + 4, 3, 1, "#ff4f8b"); } };
    if (fol.py <= me.py) drawFol();
    var L = myLook(), fr = me.moving ? (Math.floor(me.anim * 2) % 2 ? 1 : 2) : 0;
    drawPerson(me.px - ox, me.py - oy - 2, me.dir, fr, L.top, L.hair, L.skin);
    if (fol.py > me.py) drawFol();
    /* 풀숲 앞쪽 가리기 */
    if (MAP[me.y][me.x] === "," && !me.moving) { var X = me.px - ox, Y = me.py - oy; for (var i = 0; i < 4; i++) { var gx = X + 1 + i * 4; px(gx, Y + 11, 3, 4, "#2f9a2a"); px(gx + 1, Y + 9, 1, 3, "#3fb83a"); } }
  }
  function drawBattle() {
    var t = T - BT.t0, f = foe(), m = mine();
    var gr = g.createLinearGradient(0, 0, 0, 144); gr.addColorStop(0, "#bfe8ff"); gr.addColorStop(.55, "#e8f8ff"); gr.addColorStop(.56, "#9ee07a"); gr.addColorStop(1, "#6cc04a"); g.fillStyle = gr; g.fillRect(0, 0, 160, 144);
    if (!BT.wild) { g.fillStyle = "rgba(138,92,255,.18)"; g.fillRect(0, 0, 160, 144); }
    if (BT.leg) { g.fillStyle = "#140c2e"; g.fillRect(0, 0, 160, 80); for (var st2 = 0; st2 < 24; st2++) { var sx = (st2 * 53) % 160, sy = (st2 * 29) % 78; if ((Math.floor(T / 300) + st2) % 4) px(sx, sy, 1, 1, "#ffffff"); } g.fillStyle = "rgba(198,160,255,.18)"; g.fillRect(0, 80, 160, 64); }
    g.fillStyle = "#5aa83a"; g.beginPath(); g.ellipse(118, 66, 30, 8, 0, 0, 6.283); g.fill(); g.fillStyle = "#7cd05a"; g.beginPath(); g.ellipse(118, 64, 28, 6, 0, 0, 6.283); g.fill();
    g.fillStyle = "#5aa83a"; g.beginPath(); g.ellipse(44, 124, 34, 9, 0, 0, 6.283); g.fill(); g.fillStyle = "#7cd05a"; g.beginPath(); g.ellipse(44, 122, 32, 7, 0, 0, 6.283); g.fill();
    var slide = Math.min(1, t / 500), fx = BT.fx, hitF = fx && fx.k === "hit" && T - fx.t < 500;
    /* 상대 */
    var fX = 94 + (1 - slide) * 80, fY = 18;
    var showF = f.hp > 0 || (T % 200 < 100 && false);
    if (BT.catchA) {
      var ct = T - BT.catchA.t, q = Math.min(1, ct / 400);
      if (q < 1) { var bx = 30 + q * 86, by = 110 - Math.sin(q * Math.PI) * 80 - q * 30; capsule(bx, by, 0); g.globalAlpha = 1; g.drawImage(spriteOf(f.id), fX, fY, 48, 48); }
      else { var sh = Math.floor((ct - 400) / 650), wob = sh < BT.catchA.shakes ? Math.sin((ct - 400) / 80) * 3 : 0; capsule(118, 56, wob); }
    } else if (f.hp > 0) {
      var blink = hitF && fx.side === "me" && Math.floor((T - fx.t) / 80) % 2;
      var fz = SP[f.id].legend ? 60 : 48; if (!blink) g.drawImage(spriteOf(f.id), fX - (fz - 48) / 2 + (hitF && fx.side === "me" ? 3 : 0), fY - (fz - 48) + Math.sin(T / 400) * 1.2, fz, fz);
    }
    /* 내 바이트링 */
    var mX = 14 - (1 - slide) * 80, mY = 74;
    if (m.hp > 0) { var bl = hitF && fx.side === "foe" && Math.floor((T - fx.t) / 80) % 2, lunge = hitF && fx.side === "me" ? Math.sin((T - fx.t) / 500 * Math.PI) * 8 : 0; if (!bl) { g.save(); g.translate(mX + 56 + lunge, mY); g.scale(-1, 1); g.drawImage(spriteOf(m.id), 0, 0, 56, 56); g.restore(); } }
    if (fx && fx.k === "buff" && T - fx.t < 700) { var bxp = fx.side === "me" ? 42 : 118, byp = fx.side === "me" ? 100 : 42; for (var i = 0; i < 6; i++) { var a = i + (T - fx.t) / 120; px(bxp + Math.cos(a) * 16, byp - (T - fx.t) / 30 + Math.sin(a) * 4, 2, 2, "#ff4f5a"); } }
    if (hitF) { var hx2 = fx.side === "me" ? 118 : 42, hy2 = fx.side === "me" ? 42 : 100, k = (T - fx.t) / 500; for (var j = 0; j < 8; j++) { var an = j * .785; px(hx2 + Math.cos(an) * k * 22, hy2 + Math.sin(an) * k * 22, 3, 3, j % 2 ? "#ffd23a" : "#ffffff"); } }
    if (fx && fx.k === "evo" && T - fx.t < 1400) { g.fillStyle = "rgba(255,255,255," + (1 - (T - fx.t) / 1400) + ")"; g.fillRect(0, 0, 160, 144); }
  }
  function capsule(x, y, wob) { g.save(); g.translate(x, y); g.rotate(wob * .12); px(-5, -5, 10, 5, "#ff4f8b"); px(-5, 0, 10, 5, "#ffffff"); px(-5, -1, 10, 2, "#1a1530"); px(-2, -2, 4, 4, "#1a1530"); px(-1, -1, 2, 2, "#c6f04a"); g.restore(); }

  function loop(ts) {
    if (!ON) return; var dt = Math.min(50, ts - (last || ts)); last = ts; T = ts;
    if (!BT && !Q.length && !MENU) {
      if (me.moving) {
        var tx = me.x * TS, ty = me.y * TS, sp = dt * .085; me.anim = (me.anim || 0) + dt / 260;
        me.px += Math.sign(tx - me.px) * Math.min(sp, Math.abs(tx - me.px)); me.py += Math.sign(ty - me.py) * Math.min(sp, Math.abs(ty - me.py));
        var fx2 = fol.x * TS, fy2 = fol.y * TS; fol.px += Math.sign(fx2 - fol.px) * Math.min(sp, Math.abs(fx2 - fol.px)); fol.py += Math.sign(fy2 - fol.py) * Math.min(sp, Math.abs(fy2 - fol.py));
        if (me.px === tx && me.py === ty) { me.moving = 0; fol.px = fol.x * TS; fol.py = fol.y * TS; arrive(); if (held && !BT && !Q.length && !MENU) tryStep(held); }
      } else if (held && T >= (me.turnT || 0)) tryStep(held);
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    if (BT) drawBattle(); else drawWorld();
    requestAnimationFrame(loop);
  }

  /* ---------- 열기/닫기 ---------- */
  function open() {
    BYT = window.BYT; var S = BYT && BYT.S; if (!S || S.blank) return false;
    if (!root) { buildMap(); buildDom(); }
    if (!S.world || !S.world.party || !S.world.party.length) { S.world = newWorld(S.mon && S.mon.sp); W = S.world; ON = true; root.classList.add("on"); place(); hud(); save();
      say(["바이트링 월드에 온 걸 환영해!", "이 섬에는 아직 아무도 모르는 바이트링 " + DEXO.length + "종이 살고 있어.", "첫 친구로 " + SP[W.party[0].id].n + josa(SP[W.party[0].id].n, "을", "를") + " 데려가렴. 캡슐 5개와 회복약 3개도 챙겨 줄게.", "풀숲에서 바이트링을 잡아 파티를 6마리까지 꾸리고, 체육관 관장에게 도전해 봐!"]);
    } else { W = S.world; W.bag = W.bag || { cap: 0, pot: 0 }; W.beaten = W.beaten || {}; W.seen = W.seen || []; W.caught = W.caught || []; W.badges = W.badges || []; W.box = W.box || []; ON = true; root.classList.add("on"); place(); hud(); }
    window.WORLD.on = true; requestAnimationFrame(loop); return true;
  }
  function place() { me.x = W.x; me.y = W.y; me.dir = W.dir || "d"; me.px = me.x * TS; me.py = me.y * TS; me.moving = 0; folReset(); lastArea = area(me.y); ui.wArea.textContent = lastArea; }
  function close() { if (!root) return; save(); ON = false; held = null; root.classList.remove("on"); window.WORLD.on = false; if (window.BYT && BYT.onClose) BYT.onClose(); }
  window.WORLD = { on: false, open: open, close: close, _sp: SP, _dex: DEXO, _sprite: spriteOf, _st: function () { return { me: me, W: W, BT: BT, Q: Q, MENU: MENU }; }, _wild: function (r) { startWild(WILD[r || "r1"]); }, _leg: function (i) { startLegend(LEGS[i]); }, _legs: LEGS, _press: press };
})();
