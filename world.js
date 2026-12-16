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
  var TYC = { "불": "#ff7a3d", "물": "#3fa9ff", "풀": "#5cc84a", "번개": "#ffd23a", "비행": "#7fe0d0", "바위": "#b08a5a", "요정": "#ff9ad5", "어둠": "#6a5aa8", "유령": "#9b8cff" };
  /* [속성, 이름들, 몸 모양, 머리 장식, 색, 기본 능력치 hp/atk/def/spd, 진화 레벨들] */
  var LINES = [
    ["불", ["콩불이", "불똘이", "염화돌"], "round", "flame", "#ff6a3a", [45, 55, 40, 50], [14, 30]],
    ["물", ["퐁당이", "물방곰", "해일곰"], "round", "roundear", "#3f8fff", [50, 45, 50, 40], [14, 30]],
    ["비행", ["솔솔이", "바람깃", "폭풍깃"], "drop", "wing", "#5fd3c0", [40, 48, 38, 62], [14, 30]],
    ["풀", ["새싹콩", "덩굴리", "숲거인"], "wide", "sprout", "#4cb84a", [55, 42, 52, 34], [14, 30]],
    ["번개", ["찌르봇", "스파크봇", "썬더봇"], "square", "antenna", "#ffc93a", [40, 52, 40, 58], [16, 32]],
    ["바위", ["자갈이", "돌무지", "바위산"], "square", "horn", "#a07a52", [55, 50, 62, 22], [14, 32]],
    ["요정", ["별사탕", "별무리", "은하요정"], "drop", "star", "#ff8fd0", [48, 42, 46, 48], [16, 32]],
    ["어둠", ["그늘냥", "밤냥이", "월흑묘"], "round", "cat", "#5a4a9a", [42, 56, 38, 56], [16, 32]],
    ["유령", ["으스리", "유령등", "망령등불"], "ghost", "flame", "#9a8cff", [38, 54, 40, 52], [18, 34]],
    ["물", ["꼬마게", "집게군", "대왕집게"], "wide", "claw", "#ff5a5a", [48, 54, 58, 30], [15, 30]],
    ["풀", ["버섯콩", "버섯왕"], "round", "cap", "#e04a6a", [58, 40, 50, 30], [22]],
    ["비행", ["깃털공", "구름새"], "round", "wing", "#f2f2ff", [42, 42, 40, 58], [20]],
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
      art: ["..a.....", "..oa....", "...oa.oo", "....oomm", "...ommmm", "c..omewm", "cc.ommmm", "ccoommaa", "ccomllll", ".ccomlll", "..comlll", "...ommll", "...omoml", "..oa.omm", "........", "........"] }],
    /* 길을 막는 나무인 척 바이트링 (물뿌리개 이벤트) */
    ["풀", ["나무척이"], "art", "none", "#8a6a3a", [75, 82, 80, 34], [], { pal: { o: "#2a1a0a", m: "#8a6a3a", l: "#b08a5a", a: "#3f9a3a", c: "#6fd86a", e: "#1a1030", w: "#ffffff" },
      art: ["....aaaa", "..aacaaa", ".aacaaca", ".acaaaaa", "..aaaaao", "....oomm", "....omew", "....omee", ".a..ommm", ".aa.omml", "..aaommm", "....omml", "....ommm", "...ooomm", "..om.oom", "........"] }],
    /* 동굴 바이트링 */
    ["바위", ["땅콩두더", "굴삭두더"], "wide", "claw", "#9a7a5a", [52, 58, 56, 34], [24], { cave: 1 }],
    ["번개", ["반딧돌", "반딧수정"], "egg", "crystal", "#7ad8ff", [44, 52, 50, 46], [26], { cave: 1 }],
    ["어둠", ["이끼그늘", "동굴군주"], "ghost", "horn", "#4a6a5a", [56, 60, 52, 44], [30], { cave: 1 }],
    /* 길을 막고 자는 거인 (깨움 피리 이벤트) */
    ["바위", ["쿨쿨거인"], "art", "none", "#5a7a8a", [120, 85, 70, 20], [], { pal: { o: "#1a2a30", m: "#5a7a8a", l: "#f0e0c0", a: "#3a5a6a", c: "#ffffff", e: "#1a1030", w: "#ffffff" },
      art: ["........", "...oo...", "..oamo..", "..ommmoo", ".ommmmmm", ".ommommm", ".omoooom", "ommmmmmm", "ommmmmoo", "ommllllc", "omllllll", "omllllll", "omllllll", ".omlllll", "..oooooo", "...oo..."] }],
    /* ---------- 151종 확장 (12-15): 모두 오리지널 설계, 새 종은 여기 뒤에만 붙일 것 ---------- */
    ["풀", ["도토링", "도토르", "참나무르"], "round", "leaf", "#b07a3a", [48, 50, 52, 38], [16, 34]],
    ["물", ["몽실물개", "물개돌이", "빙하물개"], "wide", "whisker", "#9ac8e8", [58, 44, 50, 36], [18, 36]],
    ["불", ["숯콩", "숯불곰", "화로곰"], "round", "roundear", "#6a4a3a", [52, 56, 44, 40], [17, 35]],
    ["번개", ["플러기", "콘센토", "발전왕"], "square", "gear", "#e8e0c0", [44, 52, 44, 56], [18, 36]],
    ["비행", ["참새콩", "바람참새", "회오리매"], "round", "beak", "#c89a6a", [40, 50, 36, 60], [12, 30]],
    ["바위", ["조약알", "자갈껍질", "화강갑옷"], "egg", "shell", "#9a9a8a", [50, 46, 64, 24], [20, 38]],
    ["요정", ["솜사탕이", "솜구름요", "솜꿈여왕"], "round", "cloudpuff", "#ffd0ea", [52, 40, 48, 46], [18, 36]],
    ["어둠", ["밤나방", "그늘나방", "월식나방"], "round", "wing", "#4a3a6a", [40, 50, 38, 60], [14, 30]],
    ["유령", ["쪽지령", "편지령", "우체령"], "ghost", "mask", "#f0f0e0", [42, 50, 40, 54], [20, 38]],
    ["풀", ["꽃봉이", "꽃망울이", "만개꽃"], "drop", "petal", "#ff9ab0", [46, 48, 46, 46], [16, 34]],
    ["물", ["물방개", "소용돌개", "심해왕개"], "wide", "shell", "#3a6a8a", [50, 52, 56, 34], [18, 36]],
    ["불", ["성냥이", "횃불도사", "봉화장군"], "tall", "flame", "#e85a3a", [40, 60, 38, 54], [20, 38]],
    ["번개", ["픽셀이", "비트볼", "메가바이트"], "square", "antenna", "#6ae0ff", [40, 50, 42, 60], [18, 36]],
    ["바위", ["모래알", "모래성", "사막성주"], "wide", "spikes", "#e0c080", [54, 52, 58, 28], [20, 38]],
    ["요정", ["방울별", "종소리", "축복종"], "drop", "ring", "#ffe07a", [48, 44, 48, 50], [18, 36]],
    ["비행", ["연날개", "방패연", "하늘연"], "drop", "tail", "#ff6a6a", [42, 50, 40, 62], [16, 34]],
    ["풀", ["이끼공", "이끼거북"], "wide", "shell", "#6a9a4a", [60, 42, 60, 26], [26]],
    ["물", ["해파링", "해파리온"], "ghost", "none", "#b0e0ff", [48, 48, 46, 48], [24]],
    ["불", ["고구마불", "군고구마"], "round", "sprout", "#c0603a", [56, 52, 48, 36], [24]],
    ["번개", ["전구알", "샹들리에"], "egg", "ring", "#fff2a0", [46, 56, 42, 52], [26]],
    ["비행", ["솜털씨", "민들레공"], "round", "cloudpuff", "#fff8d8", [40, 42, 40, 62], [22]],
    ["바위", ["벽돌이", "성벽돌"], "square", "none", "#c06a4a", [56, 54, 66, 22], [28]],
    ["요정", ["리본냥", "무도냥"], "round", "cat", "#ffc0e0", [48, 50, 44, 54], [26]],
    ["어둠", ["먹물콩", "먹구름문어"], "wide", "tail", "#3a3a5a", [50, 56, 44, 46], [26]],
    ["유령", ["빈깡통", "깡통령"], "square", "mask", "#a0a8b8", [50, 50, 56, 36], [28]],
    ["물", ["조개콩", "진주조개"], "egg", "shell", "#f0d0c0", [44, 46, 66, 30], [26]],
    ["풀", ["선인장콩", "사막선인"], "tall", "spikes", "#5aa04a", [52, 58, 52, 32], [28]],
    ["불", ["화산토끼", "용암토끼"], "round", "bunny", "#ff7a4a", [44, 56, 40, 60], [26]],
    ["번개", ["톱니벌", "기어벌"], "round", "gear", "#ffc93a", [40, 54, 38, 62], [22]],
    ["비행", ["종이학", "천학"], "drop", "beak", "#ffffff", [44, 48, 42, 60], [28]],
    ["바위", ["수정게", "결정게"], "wide", "claw", "#b0a0ff", [50, 58, 60, 30], [28]],
    ["요정", ["꿈양", "구름양"], "round", "cloudpuff", "#f4eaff", [52, 42, 50, 44], [24]],
    ["어둠", ["그믐여우", "칠흑여우"], "tall", "cat", "#4a3a7a", [42, 58, 38, 62], [30]],
    ["유령", ["등불나방", "혼불나방"], "round", "wing", "#c0b0ff", [40, 52, 40, 60], [28]],
    ["물", ["고래섬"], "wide", "fin", "#3a6ab0", [110, 60, 70, 30], []],
    ["풀", ["고목할배"], "tall", "leaf", "#7a5a3a", [80, 60, 70, 20], []],
    ["번개", ["서버골렘"], "square", "gear", "#8090a0", [70, 64, 72, 30], []],
    ["요정", ["무지개새"], "drop", "wing", "#ff9ad5", [60, 60, 56, 70], []],
    ["불", ["태양사자"], "round", "mane", "#ffb03a", [70, 72, 58, 66], []],
    ["요정", ["기원의 비트"], "egg", "halo", "#ffffff", [100, 100, 100, 100], [], { legend: 1, myth: 1 }]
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
    if (D === "leaf") { put(7, top - 1, "a"); put(6, top - 2, "a"); put(5, top - 2, "a"); put(6, top - 1, "c"); if (lv) put(4, top - 3, "a"); if (lv > 1) { put(3, top - 3, "a"); put(5, top - 3, "c"); } }
    if (D === "whisker") { put(8 - rx - 1, cy, "c"); put(8 - rx - 2, cy + 1, "c"); put(ex - 1, top, "m"); }
    if (D === "shell") { for (var sq = 3; sq < 8; sq++) { put(sq, top, "a"); if (sq > 3 + (lv ? 0 : 1)) put(sq, top - 1, "a"); } put(6, top, "c"); put(4, top + 1, "a"); if (lv > 1) { put(7, top - 2, "c"); put(5, top - 2, "a"); } }
    if (D === "cloudpuff") { put(5, top, "c"); put(6, top - 1, "c"); put(7, top - 1, "c"); put(4, top + 1, "c"); if (lv) { put(5, top - 1, "c"); put(3, top + 2, "c"); } if (lv > 1) { put(6, top - 2, "c"); put(2, top + 3, "c"); } }
    if (D === "petal") { put(7, top - 1, "c"); put(5, top - 1, "a"); put(6, top - 2, "a"); put(4, top, "a"); put(6, top - 1, "a"); if (lv) put(7, top - 2, "a"); if (lv > 1) { put(3, top - 1, "a"); put(5, top - 3, "a"); } }
    if (D === "spikes") { put(7, top - 1, "c"); put(7, top - 2, "c"); put(5, top, "c"); put(5, top - 1, "c"); put(3, top + 2, "c"); if (lv) put(2, top + 3, "c"); if (lv > 1) { put(7, top - 3, "c"); put(4, top, "c"); } }
    if (D === "ring" || D === "halo") { var ry0 = top - 2 - (D === "halo" ? 1 : 0); put(4, ry0, "a"); put(5, ry0 - 1, "a"); put(6, ry0 - 1, "a"); put(7, ry0 - 1, "a"); put(5, ry0 + 1, "c"); put(6, ry0 + 1, "c"); put(7, ry0 + 1, "c"); if (D === "halo") { put(3, ry0, "c"); put(2, cy, "c"); put(1, cy - 2, "a"); } }
    if (D === "tail") { put(8 - rx - 1, cy + 1, "a"); put(8 - rx - 2, cy, "a"); put(8 - rx - 2, cy - 1, "a"); if (lv) put(8 - rx - 3, cy - 2, "c"); if (lv > 1) put(8 - rx - 3, cy - 3, "a"); }
    if (D === "gear") { put(6, top - 1, "a"); put(7, top - 1, "a"); put(5, top - 2, "a"); put(7, top - 2, "c"); put(6, top - 3, "a"); if (lv) put(4, top - 1, "a"); if (lv > 1) { put(4, top - 3, "a"); put(7, top - 4, "a"); } }
    if (D === "mane") { for (var mk2 = 0; mk2 < 4; mk2++) put(8 - rx - 1, top + 1 + mk2 * 1.3, "a"); put(5, top - 1, "a"); put(7, top - 1, "a"); put(3, top, "a"); put(6, top - 1, "c"); }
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
      if (D === "beak") { putL(7, ey + 2, "a"); putL(8, ey + 2, "a"); putL(7, ey + 3, "c"); putL(8, ey + 3, "a"); }
      if (D === "mask") { for (var mx2 = eX - 2; mx2 <= 15 - eX + 2; mx2++) if (g[ey - 1] && g[ey - 1][mx2] && g[ey - 1][mx2] !== "o") g[ey - 1][mx2] = "b"; }
    }
    var P = { m: main, b: dark, o: mix(main, "#120a24", .72), l: light, a: acc, c: mix(acc, "#ffffff", .55), e: "#1b1430", w: "#ffffff", p: "#ff8fb0" };
    if (s.shape === "ghost") P.l = mix(main, "#ffffff", .7);
    for (var y4 = 0; y4 < 16; y4++) for (var x4 = 0; x4 < 16; x4++) { var v = g[y4][x4]; if (v) { x.fillStyle = P[v]; x.fillRect(x4, y4, 1, 1); } }
    if (back) { x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(0,0,0,.12)"; x.fillRect(0, 0, 16, 16); x.globalCompositeOperation = "source-over"; }
    return SCACHE[k] = c;
  }

  /* ---------- 기술 ---------- */
  var TMV = { "불": ["불꽃 콩콩", "화르르 돌진"], "물": ["물방울 톡", "소용돌이 물대포"], "풀": ["새싹 화살", "숲의 회오리"], "번개": ["찌릿 스파크", "번개 낙하"], "비행": ["산들 날개", "돌풍 강타"], "바위": ["조약돌 튕기기", "바위 굴리기"], "요정": ["반짝 가루", "별빛 폭발"], "어둠": ["그림자 할퀴기", "어둠 덮치기"], "유령": ["으스스 장난", "유령 행진"] };
  /* 기술 횟수: 센 기술일수록 적게. 바이트링센터·집 침대·기절 후 회복에서 다시 채워짐 */
  function ppMax(mv) { return mv.buff ? 10 : mv.p >= 80 ? 5 : mv.p >= 50 ? 15 : mv.p >= 40 ? 30 : 99; }
  function ppLeft(m, mv) { return ppMax(mv) - ((m.ppu || {})[mv.n] || 0); }
  function usePP(m, mv) { if (mv.n === "몸부림") return; m.ppu = m.ppu || {}; m.ppu[mv.n] = (m.ppu[mv.n] || 0) + 1; }
  var STRUGGLE = { n: "몸부림", p: 30, t: null };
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
  var MAXLV = 99;
  function needExp(lv) { return Math.round(0.9 * Math.pow(lv, 2.2) + 15); }
  function mk(id, lv) { var m = { id: id, lv: lv, exp: 0, uid: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }; m.hp = stats(m).hp; return m; }
  function nm(m) { return m.nick || SP[m.id].n; }

  /* ---------- 지도 (96×96, 마을 10곳·체육관 8곳·리그) ---------- */
  var MW = 96, MH = 96;
  var MAP = [], BIO = [], BLD = [], NPC = [], SIGN = {}, GATE = {}, ZONES = [], WOB = null, SNORE = null;
  function W_(li) { return "w" + li + "_0"; }
  function evolveFor(id, lv) { var s = SP[id]; while (s && s.next && lv >= s.evoLv) { id = s.next; s = SP[id]; } return id; }
  function mkE(id, lv) { return mk(evolveFor(id, lv), lv); }
  /* 151종 확장분 출현 장소: 길 이름 앞부분 → [줄 번호, 비중] */
  var WILD2 = { "1번 길": [[29, 12], [33, 14], [36, 8], [45, 8]], "2번 길": [[30, 12], [39, 10], [49, 10], [54, 8], [38, 10]], "3번 길": [[44, 10], [57, 10], [47, 8], [51, 8], [64, 2]],
    "4번 길": [[34, 12], [42, 10], [50, 10], [55, 8]], "달그림자": [[41, 10], [59, 8], [37, 8]], "5번 바닷길": [[46, 14], [63, 2]], "6번 길": [[31, 12], [40, 10], [56, 10], [67, 2]],
    "7번 길": [[35, 10], [60, 10], [58, 10], [43, 8], [66, 2]], "8번 길": [[52, 10], [61, 10], [62, 10], [53, 8]], "승리의 길": [[32, 10], [48, 10], [65, 2]] };
  function pool(list) { return list.map(function (p) { return [W_(p[0]), p[1]]; }); }
  var TOWNS = [
    { id: "t0", n: "새싹마을", cx: 14, cy: 86, bio: "meadow", home: 1, lab: 1 },
    { id: "t1", n: "물결마을", cx: 14, cy: 58, bio: "meadow", gym: "g1", pond: 1 },
    { id: "t2", n: "번개항", cx: 46, cy: 72, bio: "beach", gym: "g2", nest: 1 },
    { id: "t3", n: "초록숲마을", cx: 46, cy: 44, bio: "forest", gym: "g3", casino: 1 },
    { id: "t4", n: "돌담도시", cx: 14, cy: 32, bio: "rock", gym: "g4", hq: 1, plaza: 1 },
    { id: "t5", n: "화산마을", cx: 82, cy: 86, bio: "volcano", gym: "g5" },
    { id: "t6", n: "구름언덕마을", cx: 82, cy: 58, bio: "cloud", gym: "g6", dept: 1, plaza: 1 },
    { id: "t7", n: "달빛마을", cx: 82, cy: 30, bio: "night", gym: "g7", tower: 1 },
    { id: "t8", n: "그림자성", cx: 50, cy: 12, bio: "night", gym: "g8" },
    { id: "t9", n: "별빛고원", cx: 14, cy: 10, bio: "cloud", league: 1, plaza: 1 }
  ];
  var ROUTES = [
    { n: "1번 길 · 새싹들판", bio: "meadow", pts: [[14, 80], [14, 76], [8, 76], [8, 68], [14, 68], [14, 64]], lv: [2, 5], wild: [[3, 18], [2, 18], [5, 16], [11, 16], [10, 14], [9, 10], [15, 8]],
      tr: [{ f: .35, n: "꼬마 준호", team: [[10, 4], [11, 5]], bits: 60, win: "으앙, 졌다! 너 진짜 세구나." }, { f: .75, n: "소풍객 하나", team: [[2, 5], [15, 6]], bits: 70, win: "우와, 멋진 승부였어!" }] },
    { n: "2번 길 · 시냇물길", bio: "meadow", pts: [[21, 58], [30, 58], [30, 66], [24, 66], [24, 72], [39, 72]], lv: [6, 10], river: [26, 61, 34, 63], wild: [[11, 14], [10, 12], [15, 12], [9, 12], [13, 10], [5, 10], [2, 10], [3, 8], [1, 4]],
      tr: [{ f: .3, n: "낚시꾼 바다", team: [[9, 8], [1, 9]], bits: 90, win: "오늘은 입질이 별로네…" }, { f: .7, n: "학생 도담", team: [[13, 9], [5, 9], [11, 10]], bits: 100, win: "공부를 더 해야겠어!" }] },
    { n: "3번 길 · 초록미로숲", bio: "forest", pts: [[46, 66], [46, 62], [38, 62], [38, 56], [52, 56], [52, 52], [46, 52], [46, 50]], lv: [10, 15], gate: { f: .02, need: 2, who: "숲지기" }, wild: [[3, 16], [10, 16], [16, 12], [15, 12], [7, 12], [6, 10], [19, 3]],
      tr: [{ f: .2, n: "검은버그단 조무래기", team: [[16, 12], [7, 13]], bits: 130, win: "쳇, 이 숲의 바이트링을 몽땅 잡아가려 했는데!", bug: 1 }, { f: .4, n: "벌레잡이 소리", team: [[10, 12], [16, 13]], bits: 120, win: "숲에서 지다니!" }, { f: .8, n: "캠핑족 누리", team: [[3, 13], [12, 13], [6, 14]], bits: 140, win: "모닥불이나 피워야지." }] },
    { n: "4번 길 · 돌무지고개", bio: "rock", pts: [[39, 44], [32, 44], [32, 38], [26, 38], [26, 32], [21, 32]], lv: [14, 19], wild: [[5, 18], [14, 16], [4, 12], [13, 12], [9, 10], [21, 3]],
      tr: [{ f: .3, n: "등산가 미르", team: [[5, 15], [5, 17]], bits: 160, win: "허허, 바위보다 단단하구먼." }, { f: .7, n: "광부 석진", team: [[14, 16], [21, 17]], bits: 180, win: "곡괭이보다 네가 세다!" }] },
    { n: "달그림자 동굴", bio: "cave", cave: 1, narrow: 1, pts: [[14, 52], [14, 49], [6, 49], [6, 44], [11, 44], [11, 41], [14, 41], [14, 38]], lv: [12, 18], wild: [[25, 22], [26, 20], [27, 14], [16, 14], [5, 12], [14, 10]],
      tr: [{ f: .5, n: "동굴탐험가 다온", team: [[25, 14], [26, 15]], bits: 150, win: "손전등이 꺼졌어…" }] },
    { n: "5번 바닷길 · 물결해협", bio: "sea", sea: 1, pts: [[46, 78], [46, 84], [75, 84], [75, 86]], lv: [18, 24], wild: [[1, 20], [9, 20], [18, 8], [13, 10]],
      tr: [{ f: .45, n: "수영선수 파랑", team: [[1, 19], [9, 20], [18, 21]], bits: 220, win: "물살이 너무 셌어!", water: 1 }] },
    { n: "6번 길 · 불꽃산길", bio: "volcano", pts: [[82, 80], [82, 76], [88, 76], [88, 70], [78, 70], [78, 66], [82, 66], [82, 64]], lv: [22, 28], wild: [[0, 18], [12, 18], [5, 14], [14, 12], [4, 10]],
      tr: [{ f: .3, n: "불쇼꾼 화랑", team: [[12, 23], [0, 24]], bits: 240, win: "불이 꺼졌어…" }, { f: .75, n: "용암탐험가 마루", team: [[5, 25], [14, 25], [12, 26]], bits: 260, win: "뜨거운 승부였다!" }] },
    { n: "7번 길 · 구름다리언덕", bio: "cloud", pts: [[82, 52], [82, 48], [74, 48], [74, 42], [88, 42], [88, 38], [82, 38], [82, 36]], lv: [26, 32], wild: [[2, 16], [11, 16], [6, 14], [15, 14], [13, 12], [20, 3]],
      tr: [{ f: .35, n: "새 관찰가 하늘", team: [[11, 27], [2, 28]], bits: 280, win: "구름 위로 날아가 버렸네." }, { f: .75, n: "기상캐스터 비", team: [[13, 28], [13, 29], [6, 29]], bits: 300, win: "오늘의 예보는… 패배였군." }] },
    { n: "8번 길 · 그믐숲", bio: "night", pts: [[75, 30], [68, 30], [68, 22], [62, 22], [62, 12], [57, 12]], lv: [30, 36], wild: [[7, 16], [16, 16], [8, 14], [17, 14], [6, 10]],
      tr: [{ f: .15, n: "검은버그단 조무래기", team: [[16, 31], [7, 32], [17, 32]], bits: 300, win: "보스가 그림자성 근처에 숨어 있다는 건 비밀이야!", bug: 1 }, { f: .3, n: "점술가 별님", team: [[8, 31], [17, 32]], bits: 320, win: "이 결과는 예언에 없었는데…" }, { f: .7, n: "밤산책꾼 어둠", team: [[7, 32], [16, 33], [16, 33]], bits: 340, win: "밤은 아직 길어." }] },
    { n: "승리의 길", bio: "cave", cave: 1, pts: [[43, 12], [36, 12], [36, 20], [28, 20], [28, 10], [21, 10]], lv: [36, 42], gate: { f: .02, need: 8, who: "리그 경비원" }, wild: [[5, 12], [14, 12], [21, 6], [7, 10], [8, 10], [16, 10], [4, 10], [0, 8], [1, 8], [2, 8], [3, 8]],
      tr: [{ f: .3, n: "베테랑 한결", team: [[0, 38], [3, 38], [1, 39]], bits: 400, win: "역시 리그에 갈 만하군." }, { f: .7, n: "에이스 트레이너 유나", team: [[6, 39], [4, 40], [17, 40]], bits: 420, win: "사천왕도 넘을 수 있겠어!" }] }
  ];
  ROUTES.forEach(function (r) { Object.keys(WILD2).forEach(function (k) { if (r.n.indexOf(k) === 0) r.wild = r.wild.concat(WILD2[k]); }); });
  var GYMS = {
    g1: { n: "수성 체육관 관장 해솔", planet: "수성", badge: "수성 배지", team: [[18, 9], [9, 10], [1, 12]], bits: 400, hi: "물 수(水) 자를 품은 수성 체육관에 온 걸 환영해. 물결은 부드럽지만 바위도 깎아내지. 준비됐어?", win: "훌륭해! 수성 배지를 줄게. 동쪽 시냇물길을 따라 번개항으로 가 봐." },
    g2: { n: "금성 체육관 관장 라온", planet: "금성", badge: "금성 배지", team: [[13, 14], [4, 15], [12, 16], [4, 18]], bits: 600, hi: "새벽하늘에 가장 밝게 번쩍이는 별, 금성! 내 번개를 피할 수 있겠어? 간다!", win: "졌다! 금성 배지는 네 거야. 북쪽 초록미로숲이 이제 열려." },
    g3: { n: "지구 체육관 관장 다솜", planet: "지구", badge: "지구 배지", team: [[10, 18], [19, 19], [3, 21]], bits: 800, hi: "모든 생명이 자라는 별, 지구. 숲은 천천히 자라지만 결코 지지 않아.", win: "너의 바이트링들, 쑥쑥 자랐구나! 지구 배지와 함께 '하늘날기'를 알려 줄게. 비행 속성 바이트링이 있으면 가 본 마을로 날아갈 수 있어.", fly: 1 },
    g4: { n: "화성 체육관 관장 우람", planet: "화성", badge: "화성 배지", team: [[14, 22], [5, 23], [21, 24], [14, 25]], bits: 1000, hi: "붉은 바위로 뒤덮인 별, 화성! 단단함이라면 누구에게도 안 져!", win: "내가 부서지다니! 화성 배지와 함께 '물결타기'를 알려 줄게. 물 속성 바이트링이 있으면 바다를 건널 수 있어.", surf: 1 },
    g5: { n: "목성 체육관 관장 이글", planet: "목성", badge: "목성 배지", team: [[12, 28], [0, 29], [5, 29], [0, 31]], bits: 1200, hi: "가장 큰 별 목성의 붉은 폭풍처럼, 끓어오르는 승부를 보여 주마!", win: "뜨겁게 졌다! 목성 배지를 가져가." },
    g6: { n: "토성 체육관 관장 하늬", planet: "토성", badge: "토성 배지", team: [[11, 31], [2, 32], [13, 33], [2, 35]], bits: 1400, hi: "토성의 고리를 타고 바람처럼 날아 볼래?", win: "바람이 네 편이었네. 토성 배지야!" },
    g7: { n: "천왕성 체육관 관장 새벽", planet: "천왕성", badge: "천왕성 배지", team: [[17, 35], [6, 36], [15, 37], [8, 39]], bits: 1600, hi: "푸르게 빛나는 천왕성… 그 빛 아래에서는 유령도 춤을 춰.", win: "아침이 밝아 오네… 천왕성 배지를 줄게." },
    g8: { n: "해왕성 체육관 관장 흑월", planet: "해왕성", badge: "해왕성 배지", team: [[16, 40], [7, 41], [8, 42], [7, 44]], bits: 2000, hi: "가장 먼 별 해왕성. 빛이 닿지 않는 깊은 곳에서 진짜 힘이 드러나지.", win: "…인정하지. 해왕성 배지다. 서쪽 승리의 길 끝에 별빛고원이 있다." }
  };
  var HQ = [
    { n: "검은버그단 조무래기", team: [[16, 22], [7, 22]], hi: "뭐야, 꼬마? 여긴 검은버그단 아지트다! 썩 나가!", win: "으악, 보스한테 혼나겠다…" },
    { n: "검은버그단 조무래기", team: [[17, 23], [12, 23], [16, 23]], hi: "침입자다! 막아라!", win: "이, 이럴 수가…" },
    { n: "검은버그단 간부 독침", team: [[16, 24], [8, 25], [7, 26]], hi: "후후, 우리가 모은 바이트링 데이터를 돌려 달라고? 웃기지 마!", win: "칫… 보스, 죄송합니다!" },
    { n: "검은버그단 보스 녹스", team: [[7, 26], [17, 27], [16, 27], [27, 28]], hi: "바이트링의 힘을 독점하면 이 섬은 우리 거다. 방해하는 녀석은 지워 주마!", win: "…오늘은 물러나지. 하지만 검은버그단은 사라지지 않는다!" }
  ];
  var LEAGUE = [
    { n: "혜성의 사천왕 미르내", team: [[1, 46], [9, 47], [18, 48]], hi: "별빛고원에 온 걸 환영해. 얼음 꼬리를 끌고 날아드는 혜성처럼, 첫 관문은 나 미르내야!", win: "혜성은 언젠가 다시 돌아오는 법… 다음 방으로 가." },
    { n: "운석의 사천왕 바위솔", team: [[5, 47], [21, 48], [14, 49]], hi: "하늘에서 떨어진 운석처럼 단단하게 부딪쳐 주마!", win: "운석도 부서질 때가 있군. 지나가라." },
    { n: "성운의 사천왕 노을", team: [[0, 48], [4, 49], [13, 50]], hi: "별이 태어나는 성운은 불과 번개로 가득해. 둘 다 막을 수 있어?", win: "후끈했어! 마지막 사천왕이 기다려." },
    { n: "블랙홀의 사천왕 그믐", team: [[7, 49], [8, 50], [17, 51]], hi: "빛조차 빠져나갈 수 없는 곳… 너는 여기서 길을 찾을 수 있을까?", win: "빛이 빠져나가다니… 챔피언에게 가라." },
    { n: "태양의 챔피언 아린", team: [[2, 52], [3, 53], [6, 53], [9, 54], [20, 55], [19, 55]], hi: "여덟 행성도, 혜성도 성운도 모두 태양을 돌지. 여기까지 온 테이머는 오랜만이야. 최고의 승부를 하자!", win: "축하해! 오늘부터 네가 이 별들의 한가운데, 새 챔피언이야!" }
  ];
  function biome(x, y) { return (BIO[y] && BIO[y][x]) || "meadow"; }
  var TLAY = {
    t0: { shop: "TL", lab: "TR", home: "BL", heal: "BR" },
    t1: { gym: "TL", shop: "TR", pond: "BL", heal: "BR" },
    t2: { nest: "TL", heal: "TR", gym: "BL", shop: "BR" },
    t3: { shop: "TL", gym: "TR", heal: "BL", casino: "BR" },
    t4: { shop: "TL", heal: "TR", hq: "BL", gym: "BR" },
    t5: { gym: "TL", house: "TR", heal: "BL", shop: "BR" },
    t6: { heal: "TL", dept: "TR", shop: "BL", gym: "BR" },
    t7: { tower: "TL", gym: "TR", shop: "BL", heal: "BR" },
    t8: { gym: "TL", heal: "TR", house: "BL", trees: "BR" },
    t9: { shop: "TL", league: "TR", heal: "BL", house: "BR" }
  };
  function buildMap() {
    var seed = 7; function R() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    MAP = []; BIO = []; for (var y = 0; y < MH; y++) { MAP.push(new Array(MW).fill("T")); BIO.push(new Array(MW).fill("")); }
    function set(x, y, v) { if (x > 0 && y > 0 && x < MW - 1 && y < MH - 1) MAP[y][x] = v; }
    function bio(x, y, b) { if (x >= 0 && y >= 0 && x < MW && y < MH) BIO[y][x] = b; }
    function rect(x0, y0, w, h, v, b) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) { if (v) set(x, y, v); if (b) bio(x, y, b); } }
    /* 바다: 남동쪽, 그리고 동·서를 가르는 해협 */
    rect(28, 82, 68, 14, "W", "sea"); rect(60, 46, 7, 40, "W", "sea");
    ZONES = [];
    /* 길 */
    ROUTES.forEach(function (r, ri) {
      var tiles = [], x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (var i = 0; i < r.pts.length - 1; i++) {
        var a = r.pts[i], b = r.pts[i + 1], x = a[0], y = a[1];
        while (x !== b[0] || y !== b[1]) { tiles.push([x, y]); if (x !== b[0]) x += Math.sign(b[0] - x); else y += Math.sign(b[1] - y); }
      }
      tiles.push(r.pts[r.pts.length - 1]);
      var M = r.sea ? 1 : r.narrow ? 1 : 3;
      if (r.cave || r.bio === "cave") tiles.forEach(function (t) { for (var dy = -M - 4; dy <= M + 5; dy++) for (var dx = -M - 4; dx <= M + 5; dx++) bio(t[0] + dx, t[1] + dy, "cave"); });
      tiles.forEach(function (t) { for (var dy = -M; dy <= M + 1; dy++) for (var dx = -M; dx <= M + 1; dx++) { var X = t[0] + dx, Y = t[1] + dy; if (MAP[Y] && MAP[Y][X] === "T") { set(X, Y, r.sea ? "W" : "."); } bio(X, Y, r.bio); x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y); } });
      if (!r.sea) {
        tiles.forEach(function (t) { set(t[0], t[1], "="); set(t[0] + 1, t[1], "="); set(t[0], t[1] + 1, "="); });
        /* 풀숲 덩어리와 장식 */
        for (var k = 4; k < tiles.length - 4; k += 5) {
          var t = tiles[k], side = R() < .5 ? -1 : 1, prev = tiles[k - 1], vert = prev[0] === t[0];
          var gx = vert ? t[0] + (side > 0 ? 2 : -3) : t[0] - 1, gy = vert ? t[1] - 1 : t[1] + (side > 0 ? 2 : -3);
          for (var yy = gy; yy < gy + 3; yy++) for (var xx = gx; xx < gx + 3; xx++) if (MAP[yy] && MAP[yy][xx] === "." && !r.cave) set(xx, yy, R() < .85 ? "," : ".");
          var dx2 = vert ? t[0] - side * 3 : t[0] + 1, dy2 = vert ? t[1] + 1 : t[1] - side * 3;
          if (MAP[dy2] && MAP[dy2][dx2] === ".") { var deco = r.bio === "rock" || r.bio === "cave" ? "R" : r.bio === "volcano" ? (R() < .5 ? "L" : "R") : r.bio === "night" ? "P" : r.bio === "cloud" ? "F" : r.bio === "forest" ? "P" : "F"; set(dx2, dy2, deco); }
        }
      }
      if (r.river) { var rv = r.river; for (var X = rv[0]; X <= rv[2]; X++) for (var Y = rv[1]; Y <= rv[3]; Y++) if (MAP[Y][X] !== "T") set(X, Y, MAP[Y][X] === "=" ? "B" : "W"); }
      r.tiles = tiles; ZONES.push({ x0: x0, y0: y0, x1: x1, y1: y1, n: r.n, r: r, ri: ri }); if (r.cave) { var cx2 = Math.floor((x0 + x1) / 2), cy2 = Math.floor((y0 + y1) / 2); }
    });
    /* 마을 */
    BLD = []; NPC = []; SIGN = {}; GATE = {};
    TOWNS.forEach(function (t) {
      var cx = t.cx, cy = t.cy; rect(cx - 7, cy - 6, 14, 12, ".", t.bio);
      rect(cx - 7, cy, 14, 1, "="); rect(cx, cy - 6, 1, 12, "=");
      /* 마을마다 건물 자리를 다르게: 왼쪽 위(TL)·오른쪽 위(TR)·왼쪽 아래(BL)·오른쪽 아래(BR) */
      var LAY = TLAY[t.id], put = function (k, q, h, extra) {
        var right = q[1] === "R", top = q[0] === "T", w = right ? 6 : 5, x = right ? cx + 1 : cx - 6, y = top ? cy - 1 - h : cy + 1;
        if (k !== "gym" && k !== "league" && k !== "lab" && k !== "dept") { w = right ? 5 : 5; if (right) x = cx + 1 + (t.id.charCodeAt(1) % 2); }
        var b = { x: x, y: y, w: w, h: h, k: k, town: t.id, door: [x + Math.floor(w / 2), y + h - 1] }; if (extra) for (var e in extra) b[e] = extra[e]; BLD.push(b);
        /* 문 앞에서 큰길까지 작은 길 */
        var fx = b.door[0], fy = b.door[1] + 1; if (top) { for (var yy = fy; yy < cy; yy++) set(fx, yy, "="); } else { set(fx, fy, "="); }
        return b; };
      Object.keys(LAY).forEach(function (k) { var q = LAY[k];
        if (k === "pond") { var px0 = q[1] === "R" ? cx + 2 : cx - 6, py0 = q[0] === "T" ? cy - 5 : cy + 2; rect(px0, py0, 4, 3, "W", "meadow"); return; }
        if (k === "trees") { var tx0 = q[1] === "R" ? cx + 2 : cx - 6, ty0 = q[0] === "T" ? cy - 5 : cy + 2; for (var a1 = 0; a1 < 4; a1++) for (var a2 = 0; a2 < 3; a2++) if ((a1 + a2) % 2 === 0) set(tx0 + a1, ty0 + a2, "T"); return; }
        var h = (k === "gym" || k === "league" || k === "lab" || k === "dept") ? 4 : 3;
        put(k, q, h, k === "gym" ? { id: t.gym } : null); });
      if (t.home) rect(cx - 6, cy + 5, 12, 1, "F");
      if (t.plaza) rect(cx - 1, cy - 1, 3, 3, "=");
      SIGN[(cx + 1) + "," + (cy - 1)] = t.n + (t.gym ? " · " + GYMS[t.gym].n : t.league ? " · 바이트링 리그" : "");
      ZONES.unshift({ x0: cx - 7, y0: cy - 6, x1: cx + 6, y1: cy + 5, n: t.n, town: t });
    });
    BLD.forEach(function (b) { rect(b.x, b.y, b.w, b.h, "H"); MAP[b.door[1]][b.door[0]] = "D"; });
    Object.keys(SIGN).forEach(function (k) { var p = k.split(","); if (MAP[+p[1]][+p[0]] === "." ) MAP[+p[1]][+p[0]] = "S"; else delete SIGN[k]; });
    /* 관문과 트레이너 */
    ROUTES.forEach(function (r, ri) {
      var tl = r.tiles;
      if (r.gate) { var gi = Math.max(1, Math.floor(tl.length * r.gate.f)), gt = tl[gi], nx = tl[gi + 1], vert = nx[0] === gt[0];
        for (var s = -4; s <= 5; s++) { var X = vert ? gt[0] + s : gt[0], Y = vert ? gt[1] : gt[1] + s; if (MAP[Y] && MAP[Y][X] !== "T" && MAP[Y][X] !== "W") { MAP[Y][X] = "G"; GATE[X + "," + Y] = r.gate.need; } }
        var gx = vert ? gt[0] - 2 : gt[0] - 1, gy = vert ? gt[1] - 1 : gt[1] - 2; if (MAP[gy] && MAP[gy][gx] !== "T") MAP[gy][gx] = ".";
        NPC.push({ id: "gate" + ri, x: gx, y: gy, c: "#2a3a8a", hair: "#2a1d18", gateNeed: r.gate.need, talk: [r.gate.who + ": 배지 " + r.gate.need + "개가 있어야 이 길을 지나갈 수 있어."] });
      }
      (r.tr || []).forEach(function (tr, k) {
        var i = Math.floor(tl.length * tr.f), t = tl[i], nx = tl[Math.min(tl.length - 1, i + 1)], vert = nx[0] === t[0];
        var X = vert ? t[0] + (k % 2 ? 3 : -2) : t[0], Y = vert ? t[1] : t[1] + (k % 2 ? 3 : -2);
        if (r.sea) { X = t[0]; Y = t[1] - 1; }
        if (!MAP[Y] || MAP[Y][X] === "T" || MAP[Y][X] === "H") return;
        if (!r.sea) MAP[Y][X] = ".";
        var dir = vert ? (X > t[0] ? "l" : "r") : (Y > t[1] ? "u" : "d"); if (r.sea) dir = "d";
        var team = tr.team.map(function (p) { return [W_(p[0]), p[1]]; });
        NPC.push({ id: "r" + ri + "t" + k, x: X, y: Y, c: tr.bug ? "#1a1a2a" : ["#5ec8ff", "#ffd23a", "#ff7aa8", "#7cd05a", "#a07a52"][(ri + k) % 5], hair: tr.bug ? "#ff4f5a" : ["#2a1d18", "#6b3d1f", "#e0a93a"][k % 3], dir: dir, swim: !!r.sea, trainer: { n: tr.n, team: team, bits: tr.bits, win: tr.win }, talk: [tr.bug ? "검은버그단의 일을 방해하지 마라!" : "눈이 마주쳤으니 승부다!"] });
      });
    });
    (function () { var r = ROUTES.filter(function (q) { return q.n.indexOf("8번 길") === 0; })[0], tl = r.tiles, i = Math.floor(tl.length * .55), t = tl[i], nx = tl[i + 1], vert = nx[0] === t[0];
      for (var s2 = -4; s2 <= 5; s2++) { var X = vert ? t[0] + s2 : t[0], Y = vert ? t[1] : t[1] + s2; if (MAP[Y] && MAP[Y][X] !== "T") MAP[Y][X] = "Z"; }
      SNORE = { x: t[0], y: t[1] }; })();
    (function () { var r = ROUTES[3], tl = r.tiles, i = Math.floor(tl.length * .45), t = tl[i], nx = tl[i + 1], vert = nx[0] === t[0];
      for (var s2 = -4; s2 <= 5; s2++) { var X = vert ? t[0] + s2 : t[0], Y = vert ? t[1] : t[1] + s2; if (MAP[Y] && MAP[Y][X] !== "T") MAP[Y][X] = "Y"; }
      WOB = { x: t[0], y: t[1] }; })();
    /* 마을 사람들 */
    function npc(tid, dx, dy, c, hair, talk) { var t = TOWNS.filter(function (q) { return q.id === tid; })[0]; var X = t.cx + dx, Y = t.cy + dy;
      var bad = function (x, y) { var v = MAP[y] && MAP[y][x]; return v !== "." || (MAP[y - 1] && MAP[y - 1][x] === "D") || NPC.some(function (o) { return o.x === x && o.y === y; }) || Math.abs(x - t.cx) > 6 || Math.abs(y - t.cy) > 5; };
      if (bad(X, Y)) { var found = 0; for (var r = 1; r < 6 && !found; r++) for (var oy2 = -r; oy2 <= r && !found; oy2++) for (var ox2 = -r; ox2 <= r && !found; ox2++) { if (!bad(X + ox2, Y + oy2)) { X += ox2; Y += oy2; found = 1; } } } if (MAP[Y][X] !== "." && MAP[Y][X] !== "=") MAP[Y][X] = "."; NPC.push({ id: "n" + tid + dx + dy, x: X, y: Y, c: c, hair: hair, talk: talk }); }
    npc("t0", 5, -1, "#ff7aa8", "#6b3d1f", ["다녀오렴! 바이트링이 지치면 바이트링센터(분홍 지붕)에 들러.", "풀숲에 들어가면 야생 바이트링이 튀어나와. 약하게 만든 다음 캡슐을 던져 봐!"]);
    npc("t0", -3, 4, "#7cd05a", "#2a1d18", ["이 섬에는 행성 이름을 딴 체육관이 8곳 있어. 수성, 금성, 지구, 화성, 목성, 토성, 천왕성, 해왕성! 배지를 모두 모으면 별빛고원에서 사천왕과 챔피언에게 도전할 수 있대!"]);
    npc("t1", -2, -1, "#3fa9ff", "#2a3a8a", ["해솔 관장은 물 바이트링을 써. 레벨을 10 가까이 올리고 가 봐.", "소문 들었어? 이 섬엔 전설의 바이트링이 셋 있대. 밤의 꽃밭, 깊은 연못, 구름 꼭대기…"]);
    npc("t2", 6, -1, "#ffffff", "#2a1d18", ["남쪽 바다 건너엔 화산마을이 있어. 물결타기를 배우면 물 속성 바이트링을 타고 건널 수 있지."]);
    npc("t1", 4, 3, "#c89a3a", "#e8e8f0", ["동굴지기 할머니: 달그림자 동굴은 한 치 앞도 안 보일 만큼 깜깜하단다."]); NPC[NPC.length - 1].lamp = 1;
    npc("t3", -6, -1, "#5a6a8a", "#2a1d18", ["자전거 수리점 아저씨: 에휴, 달그림자 동굴에서 자전거 부품을 떨어뜨렸지 뭐야…"]); NPC[NPC.length - 1].bike = 1;
    npc("t3", -2, 4, "#5cc84a", "#3a2a1a", ["미로숲에서 길을 잃었다면 오던 길을 따라가 봐. 큰길(흙길)은 늘 마을로 이어져."]);
    npc("t3", 5, -1, "#ff9ad5", "#b8bccc", ["꽃집 할머니: 서쪽 돌무지고개에 이상한 나무가 길을 막고 있다지 뭐냐."]); NPC[NPC.length - 1].give = "can";
    npc("t4", 2, 3, "#a07a52", "#2a1d18", ["우람 관장을 이기면 물결타기를 알려 준대. 바다를 건너는 기술이야!"]);
    npc("t5", 2, 3, "#ff7a3d", "#2a1d18", ["용암(빨간 땅)은 뜨거우니 밟지 마!"]);
    npc("t2", 2, 5, "#2a4a8a", "#ffffff", ["선착장 안내원: 별빛호 선착장입니다."]); NPC[NPC.length - 1].ship = "t2";
    npc("t5", -4, 4, "#2a4a8a", "#ffffff", ["선착장 안내원: 별빛호 선착장입니다."]); NPC[NPC.length - 1].ship = "t5";
    npc("t6", -1, 3, "#d0e8ff", "#e0a93a", ["구름 꼭대기에서 천둥 소리가 들린다는 소문이 있어…"]);
    npc("t7", 2, 3, "#9a8cff", "#f2ece0", ["천왕성 체육관의 새벽 관장은 유령과 요정을 같이 써."]);
    npc("t9", -2, 4, "#ffd23a", "#2a1d18", ["바이트링 리그에 온 걸 환영해. 혜성·운석·성운·블랙홀의 사천왕 넷과 태양의 챔피언을 연달아 이겨야 해. 회복은 중간에 할 수 없으니 준비를 단단히!"]);
  }
  var LEGS = [
    { id: "wL", x: 19, y: 90, lv: 25, ok: function () { var h = new Date().getHours(); return h >= 19 || h < 6; }, hint: "꽃밭이 은은하게 빛나고 있다… 밤(저녁 7시~새벽 6시)에 다시 와 볼까?", hi: ["꽃잎이 별빛처럼 떠오른다…!", "별빛정령 루미온이 모습을 드러냈다!"] },
    { id: "wN", x: 20, y: 62, lv: 30, ok: function () { return W.badges.length >= 4; }, hint: "연못 깊은 곳에서 무언가가 지켜보는 것 같다… (배지 4개를 모으면 나타날지도)", hi: ["연못이 칠흑처럼 어두워졌다…!", "심연의 노아가 떠올랐다!"] },
    { id: "wA", x: 88, y: 41, lv: 40, ok: function () { return W.badges.length >= 6; }, hint: "구름 꼭대기에서 천둥소리가 들린다… (배지 6개를 모으면 나타날지도)", hi: ["하늘이 갈라지며 번개가 내리꽂혔다!", "천공룡 아스트라가 내려왔다!"] }
  ];
  function legSp(i) { return DEXO.filter(function (id) { return SP[id].legend; })[i]; }
  function legState(L) { var v = (W.leg || {})[L.id]; if (v === "caught") return "caught"; if (typeof v === "number" && Date.now() < v) return "gone"; return L.ok() ? "here" : "hide"; }
  function legAt(x, y) { for (var i = 0; i < LEGS.length; i++) { var L = LEGS[i]; if (L.x === x && L.y === y) return L; } return null; }
  function bld(x, y) { for (var i = 0; i < BLD.length; i++) { var b = BLD[i]; if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) return b; } return null; }
  function npcAt(x, y) { if (IN) return inNpc(x, y); for (var i = 0; i < NPC.length; i++) { var n = NPC[i]; if (n.gateNeed && W.badges.length >= n.gateNeed) continue; if (n.x === x && n.y === y) return n; } return null; }
  function swimmer() { return W.party.filter(function (m) { return SP[m.id].t === "물" && m.hp > 0; })[0] || W.party[0]; }
  function flyer() { return W.party.filter(function (m) { return SP[m.id].t === "비행" && m.hp > 0; })[0]; }
  function hasSwimmer() { return W.party.some(function (m) { return SP[m.id].t === "물" && m.hp > 0; }); }
  function solid(x, y) {
    if (IN) return inSolid(x, y);
    if (x < 0 || y < 0 || x >= MW || y >= MH) return true; var t = MAP[y][x];
    if (t === "W") return !(me.surf);
    if (t === "G") return W.badges.length < (GATE[x + "," + y] || 0);
    if (t === "Y") return !W.wob;
    if (t === "Z") return !W.snore;
    if (t === "T" || t === "P" || t === "H" || t === "#" || t === "S" || t === "R" || t === "L") return true;
    var lg = legAt(x, y); if (lg && legState(lg) === "here") return true; return !!npcAt(x, y);
  }
  function zoneAt(x, y) { for (var i = 0; i < ZONES.length; i++) { var z = ZONES[i]; if (x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1) return z; } return null; }
  function area(x, y) { var z = zoneAt(x, y); return z ? z.n : ""; }

  /* ---------- 상태 ---------- */
  var W = null, ON = false, cv, g, root, ui = {}, T = 0, last = 0;
  var me = { surf: 0, x: 12, y: 72, dir: "d", px: 12 * TS, py: 72 * TS, moving: 0, step: 0 };
  var fol = { x: 12, y: 73, px: 12 * TS, py: 73 * TS, dir: "u", heart: 0 };
  function favMon() { if (!W || !W.party.length) return null; for (var i = 0; i < W.party.length; i++) if (W.party[i].uid === W.fav) return W.party[i]; return W.party[0]; }
  function folReset() { fol.x = me.x; fol.y = me.y + 1; if (solid(fol.x, fol.y) || (MAP[fol.y] && MAP[fol.y][fol.x] === "D")) { fol.y = me.y; } fol.px = fol.x * TS; fol.py = fol.y * TS; fol.dir = me.dir; }
  var held = null, Q = [], BT = null, MENU = null, toastT = 0, lastArea = "";
  function newWorld(sp) {
    var start = { volti: "w4_0", toro: "w5_0", nimu: "w1_0", modak: "w0_0", ipsae: "w3_0", lumi: "w6_0", kkam: "w7_0", mong: "w8_0", gitto: "w2_0" }[sp] || "w0_0";
    return { v: 1, we: WEPOCH, mapv: 2, x: 14, y: 87, dir: "u", party: [], box: [], bag: { cap: 0, pot: 0 }, badges: [], heal: [10, 84], seen: [], caught: [], beaten: {}, vis: ["t0"], rv: {}, startLi: null };
  }
  function saveNow(quiet) {
    save(); var C = window.BYTLING_CLOUD, S = BYT.S;
    if (!C || !C.user || !C.pushNow) { if (!quiet) toast("이 기기에 저장했어요 💾"); return; }
    if (!quiet) toast("저장하는 중…");
    C.pushNow(JSON.parse(JSON.stringify(S))).then(function () { if (!quiet) toast(C.status === "saved" ? "계정에 저장했어요! 💾 " + new Date().toTimeString().slice(0, 5) : "기기에는 저장했지만 계정 저장은 실패했어요"); }, function () { if (!quiet) toast("기기에는 저장했지만 계정 저장은 실패했어요"); });
  }
  function save() { var S = BYT.S; if (!S || S.blank) return; if (IN) { W.x = IN.ret[0]; W.y = IN.ret[1]; W.dir = "d"; } else { W.x = me.x; W.y = me.y; W.dir = me.dir; } S.world = W; BYT.save(); }

  /* ---------- 화면 구성 ---------- */
  function buildDom() {
    root = document.createElement("div"); root.id = "world"; root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "바이트링 랜드");
    root.innerHTML = '<div class="wtop"><button class="wbtn lm" id="wExit">← 아레나로</button><b>바이트링 랜드</b><span id="wArea"></span><span class="wsp"></span><span id="wBits"></span><button class="wbtn" id="wParty">파티</button><button class="wbtn" id="wDex">도감</button><button class="wbtn" id="wBag">가방</button><button class="wbtn" id="wFly" hidden>🕊 날기</button><button class="wbtn" id="wBike" hidden>🚲</button><button class="wbtn" id="wSave" title="저장">💾</button></div>'
      + '<div class="wstage"><canvas id="wcv" width="320" height="288"></canvas><div id="wFoe" class="wbox foe" hidden></div><div id="wMe" class="wbox mine" hidden></div><div id="wToast" class="wtoast"></div></div>'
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
    root.querySelector("#wBike").addEventListener("click", function () { if (!BT && !Q.length && !MENU) toggleBike(); });
    root.querySelector("#wSave").addEventListener("click", function () { if (BT || Q.length) { toast("대결 중에는 저장할 수 없어요"); return; } saveNow(); });
    addEventListener("pagehide", function () { if (ON && W && !LK.B) saveNow(1); });
    document.addEventListener("visibilitychange", function () { if (document.hidden && ON && W && !LK.B) saveNow(1); });
    setInterval(function () { if (ON && W && !BT) save(); }, 30000);
    root.querySelector("#wFly").addEventListener("click", function () { if (!BT && !Q.length) flyMenu(); });
    root.querySelector("#wDex").addEventListener("click", function () { if (!BT && !Q.length) dexMenu(); });
    ui.wText.addEventListener("click", function () { press("A"); });
    ui.wMenu.addEventListener("keydown", function (e) { if (e.target.id === "wName" && e.key === "Enter" && MENU && MENU.items[0]) { e.preventDefault(); MENU.items[0].f(); } });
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
    + "#world.on{display:flex}#world .wtop{width:100%;max-width:560px;display:flex;flex-wrap:nowrap;align-items:center;gap:4px;white-space:nowrap;overflow-x:auto;scrollbar-width:none}#world .slot{display:flex;gap:8px;justify-content:center;margin:6px 0}#world .slot span{width:52px;height:52px;display:grid;place-items:center;font-size:30px;font-weight:900;background:#fff;color:#c8304a;border:3px solid #ffd23a;border-radius:10px}#world .slotm{font-size:12px;text-align:center;margin:4px 0 8px;opacity:.85}#world .wtop .wbtn{padding:5px 8px;font-size:12px;flex:none}#world .wtop b{display:none}#wBits,#wArea{flex:none}#world .wtop b{font-size:18px}#world .wsp{flex:1}#world #wArea{background:rgba(255,255,255,.15);padding:3px 10px;border-radius:99px;font-size:13px}#world #wBits{font-size:13px;color:#c6f04a;font-weight:700}"
    + ".wbtn{flex:none;border:2px solid rgba(255,255,255,.5);background:transparent;color:#fff;border-radius:12px;padding:4px 8px;font:inherit;font-size:12.5px;cursor:pointer}#world .wtop #wArea{display:none}.wbtn.lm{background:#c6f04a;color:#14227a;border-color:#c6f04a;font-weight:800}"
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
    if (!ON || CUT || DOOR || FADE || ENC) return;
    if (BT && BT.lock && T < BT.lock) return;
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
  function hud() { var S = BYT.S; ui.wBits.textContent = (W.name ? W.name + " · " : "") + (S ? S.bits : 0) + " 비트 · 배지 " + W.badges.length + (W.champ ? " · 🏆" : ""); var fb = root.querySelector("#wFly"); if (fb) fb.hidden = !W.fly; var bb = root.querySelector("#wBike"); if (bb) { bb.hidden = !W.bike; bb.textContent = me.bike ? "🚶" : "🚲"; bb.title = me.bike ? "자전거에서 내리기" : "자전거 타기"; } }

  /* ---------- 걷기 ---------- */
  var DV = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
  function tryStep(d) {
    if (CUT || DOOR || FADE || ENC) return;
    if (IN) { me.dir = d; var ix = me.x + DV[d][0], iy = me.y + DV[d][1]; if (inSolid(ix, iy)) return; fol.x = me.x; fol.y = me.y; fol.dir = d; me.x = ix; me.y = iy; me.moving = 1; me.step++; return; }
    me.dir = d; var nx = me.x + DV[d][0], ny = me.y + DV[d][1];
    if (MAP[ny] && MAP[ny][nx] === "D") { var db = bld(nx, ny - 1) || bld(nx, ny); me.x = nx; me.y = ny; held = null; slide(me.px, me.py, db, function () { me.px = nx * TS; me.py = ny * TS; enterDoor(db); }, 120); return; }
    if (MAP[ny] && MAP[ny][nx] === "W" && !me.surf) {
      if (!W.surf) { if (!me.warnT || T > me.warnT) { toast("물결타기를 배우면 건널 수 있어요"); me.warnT = T + 2500; } return; }
      if (!hasSwimmer()) { if (!me.warnT || T > me.warnT) { toast("물 속성 바이트링이 파티에 있어야 해요"); me.warnT = T + 2500; } return; }
      me.surf = 1; me.bike = 0; toast(nm(swimmer()) + josa(nm(swimmer()), "을", "를") + " 타고 물결타기!");
    }
    if (solid(nx, ny)) return;
    if (!W.party.length) { var zz = zoneAt(nx, ny); if (!zz || !zz.town) { cutStart(me, [], me, function () { say(["단비 박사: 잠깐! 바이트링 없이 풀숲에 들어가면 위험해!", "연구소(하얀 지붕)로 와서 첫 바이트링을 받아 가렴."]); }); return; } }
    if (me.surf && MAP[ny][nx] !== "W" && MAP[ny][nx] !== "B") { me.surf = 0; fol.x = me.x; fol.y = me.y; fol.px = fol.x * TS; fol.py = fol.y * TS; }
    fol.x = me.x; fol.y = me.y; fol.dir = d;
    me.x = nx; me.y = ny; me.moving = 1; me.step++;
  }
  function nudge(d) { if (!ON || CUT || BT || Q.length || MENU || me.moving) return; if (me.dir !== d) { me.dir = d; me.turnT = T + 150; return; } tryStep(d); }
  function arrive() {
    if (W.nest || (W.eggs && W.eggs.length)) { if (nestTick()) return; }
    if (IN) { inArrive(); return; }
    var op = oilPos(); if (me.x === op[0] && me.y === op[1] && !W.bag.oil && !W.bag.lamp) { W.bag.oil = 1; held = null; save(); say(["풀숲 사이에서 무언가 반짝인다…", "🫙 반딧불 기름을 주웠다!", "(물결마을 동굴지기 할머니가 찾던 물건 같다)"]); return; }
    if (me.x === GEAR.x && me.y === GEAR.y && !W.bag.gear && !W.bike) { W.bag.gear = 1; held = null; save(); say(["반짝이는 무언가가 떨어져 있다…", "⚙️ 반짝 톱니바퀴를 주웠다!", "(초록숲마을 자전거 수리점 아저씨가 찾던 부품 같다)"]); return; }
    var z = zoneAt(me.x, me.y), a = z ? z.n : ""; if (a !== lastArea) { lastArea = a; ui.wArea.textContent = a; if (a) toast(z && z.r && z.r.cave && !W.bag.lamp ? a + " · 너무 깜깜해요" : a); if (z && z.town && W.vis.indexOf(z.town.id) < 0) W.vis.push(z.town.id); save(); }
    if (rivalCheck()) return;
    var t = MAP[me.y][me.x];
    if (z && z.r && (((z.r.cave || z.r.bio === "cave") && (t === "." || t === "=") && Math.random() < .08) || (t === "," && Math.random() < .12) || (t === "W" && me.surf && z.r.sea && Math.random() < .07))) { held = null; startWild({ lv: z.r.lv, pool: pool(z.r.wild) }); return; }
    /* 트레이너 시선: 바로 앞 3칸 */
    for (var i = 0; i < NPC.length; i++) { var n = NPC[i]; if (!n.trainer || W.beaten[n.id] || !n.dir) continue; var v = DV[n.dir]; for (var s = 1; s <= 3; s++) { if (n.x + v[0] * s === me.x && n.y + v[1] * s === me.y) { held = null; var st2 = []; for (var q = 1; q < s; q++) st2.push(n.dir); n.face = n.dir; cutStart(n, st2, n, function () { me.dir = OPP[n.dir]; say([n.trainer.n + ": " + n.talk[0]], function () { startTrainer(n.trainer, n.id); }); }); return; } if (solid(n.x + v[0] * s, n.y + v[1] * s)) break; } }
  }
  function interact() {
    if (IN) { inInteract(); return; }
    var v = DV[me.dir], fx = me.x + v[0], fy = me.y + v[1], n = npcAt(fx, fy);
    var fm = favMon(); if (fm && fol.x === fx && fol.y === fy) { fol.heart = T + 1500; var hp = fm.hp / stats(fm).hp, k = nm(fm); say(hp < .3 ? k + josa(k, "은", "는") + " 지쳐 보인다… 바이트링센터에 가자." : pick([k + josa(k, "은", "는") + " 기분이 좋아 보인다! ♥", k + josa(k, "이", "가") + " 몸을 비비며 다가왔다.", k + josa(k, "은", "는") + " 풀숲 쪽을 신나게 바라보고 있다.", k + josa(k, "이", "가") + " 폴짝 뛰었다!"])); return; }
    if (n) {
      if (n.trainer && !W.beaten[n.id]) { say([n.trainer.n + ": " + n.talk[0]], function () { startTrainer(n.trainer, n.id); }); return; }
      if (n.trainer) { say(n.trainer.n + ": " + n.trainer.win); return; }
      if (n.ship) { shipDesk(n); return; }
      if (n.lamp) { if (W.bag.lamp) { say("동굴지기 할머니: 랜턴은 잘 쓰고 있니? 동굴에 들어가면 저절로 불이 켜진단다."); return; }
        if (W.bag.oil) { W.bag.oil = 0; W.bag.lamp = 1; save(); say(["동굴지기 할머니: 어머나, 반딧불 기름을 찾아왔구나!", "이걸 이 낡은 랜턴에 채우면… 옳지, 불이 들어왔다!", "🏮 반딧불 랜턴을 받았다!", "동굴에 들어가면 저절로 켜져서 주변이 환하게 보여요."]); return; }
        say(["동굴지기 할머니: 달그림자 동굴은 한 치 앞도 안 보일 만큼 깜깜하단다.", "내 랜턴이 있으면 좋을 텐데, 기름이 다 떨어졌지 뭐냐.", "2번 길 시냇물가 어딘가에 '반딧불 기름' 병을 흘렸는데… 찾아다 주겠니?", "(번개 속성 바이트링이 파티에 있으면 캐릭터 주변은 조금 밝아져요)"]); return; }
      if (n.bike) { if (W.bike) { say("자전거 수리점 아저씨: 자전거는 잘 타고 있니? 가방이나 위쪽 🚲 버튼으로 타고 내릴 수 있단다."); return; }
        if (W.bag.gear) { W.bag.gear = 0; W.bike = 1; save(); hud(); say(["자전거 수리점 아저씨: 오오! 그건 내 반짝 톱니바퀴잖아!", "고마워서 어쩌지… 그래, 이걸로 고친 자전거를 너한테 줄게!", "🚲 자전거를 받았다!", "위쪽 🚲 버튼이나 가방에서 타고 내릴 수 있어요. 걷는 것보다 두 배 빨라요!"]); return; }
        say(["자전거 수리점 아저씨: 에휴, 달그림자 동굴에서 자전거 부품 '반짝 톱니바퀴'를 떨어뜨렸지 뭐야…", "찾아다 주면 멋진 자전거를 줄 텐데!"]); return; }
      if (n.give === "can" && !W.bag.can) { W.bag.can = 1; save(); say(n.talk.concat(["꽃집 할머니: 옜다, 이 물뿌리개를 가져가렴. 진짜 나무라면 좋아할 거고, 가짜라면… 깜짝 놀라겠지! 호호.", "물뿌리개를 받았다! 💧"])); return; }
      say(n.talk.slice()); return;
    }
    var lg = legAt(fx, fy);
    if (lg && !W.party.length) { say("무언가 반짝이는 기척이 있다… 지금은 다가가지 않는 게 좋겠다."); return; }
    if (lg) { var st = legState(lg); if (st === "here") { cutStart(lg, [], lg, function () { say(lg.hi, function () { startLegend(lg); }); }); return; } if (st === "hide") { say(lg.hint); return; } if (st === "gone") { say("아무것도 없다. 내일 다시 와 볼까?"); return; } }
    if (MAP[fy] && MAP[fy][fx] === "S") { say("[표지판] " + SIGN[fx + "," + fy]); return; }
    if (MAP[fy] && MAP[fy][fx] === "W") { say(W.surf ? (hasSwimmer() ? "물 쪽으로 걸어가면 물결타기로 건널 수 있어요." : "물 속성 바이트링이 파티에 있어야 물결타기를 할 수 있어요.") : "맑은 물이 반짝이고 있다. 물결타기를 배우면 건널 수 있을 것 같다."); return; }
    if (MAP[fy] && MAP[fy][fx] === "Y" && !W.wob) {
      if (!W.bag.can) { say(["이상한 나무가 길을 꽉 막고 있다.", "…가만 보니 살짝 꿈틀거리는 것 같은데? 물을 뿌려 보면 어떨까."]); return; }
      say(["물뿌리개로 물을 촤악 뿌렸다! 💧", "나무가 부르르 떨더니… 펄쩍 뛰어올랐다!", "나무척이가 덤벼들었다!"], function () { var id = DEXO.filter(function (q) { return SP[q].n === "나무척이"; })[0], m = mk(id, 20); seeDex(id); beginBattle({ wild: 1, foes: [m], n: "야생" }); BT.wob = 1; say("가랏, " + nm(W.party[BT.me]) + "!"); }); return;
    }
    if (MAP[fy] && MAP[fy][fx] === "Z" && !W.snore) {
      if (!W.bag.flute) { say(["거대한 바이트링이 길 한가운데서 쿨쿨 자고 있다.", "흔들어도 꿈쩍도 안 한다… 달빛마을 유령탑에 무슨 방법이 있다던데."]); return; }
      say(["깨움 피리를 불었다! ♪ 삐리리~", "쿨쿨거인이 눈을 번쩍 떴다!", "잠을 깨운 게 화가 났는지 덤벼든다!"], function () { var id = DEXO.filter(function (q) { return SP[q].n === "쿨쿨거인"; })[0], m = mk(id, 35); seeDex(id); beginBattle({ wild: 1, foes: [m], n: "야생" }); BT.snore = 1; say("가랏, " + nm(W.party[BT.me]) + "!"); }); return;
    }
    if (MAP[fy] && MAP[fy][fx] === "G") { var need = GATE[fx + "," + fy]; say(W.badges.length >= need ? "관문이 열려 있다." : "관문이 닫혀 있다. 배지 " + need + "개가 필요해요. (지금 " + W.badges.length + "개)"); return; }
  }
  var STARTERS = [["w0_0", "불"], ["w1_0", "물"], ["w3_0", "풀"]];
  function askWho(then) {
    say(["단비 박사: 그런데… 너는 남자 아이니, 여자 아이니?"], function () {
      menu("어느 쪽인가요?", [{ n: "남자 아이", f: function () { W.sex = "m"; closeMenu(); askName(then); } }, { n: "여자 아이", f: function () { W.sex = "f"; closeMenu(); askName(then); } }], null, { one: 1 });
    });
  }
  function askName(then) {
    var def = "솔라";
    say("단비 박사: 그렇구나! 그럼 네 이름은 뭐니?", function () {
      var ok = function () { var el = document.getElementById("wName"), v = (el ? el.value : "").trim().replace(/[<>]/g, "").slice(0, 8); if (!v) { if (el) { el.focus(); el.placeholder = "이름을 적어 주세요"; } return; } W.name = v; closeMenu(); save(); hud(); say("단비 박사: " + v + "! 좋은 이름이구나.", then); };
      menu("테이머 이름 (1~8자)", [{ n: "이 이름으로 할래", f: ok }], null, { one: 1, html: '<input id="wName" maxlength="8" autocomplete="off" value="' + esc(def) + '" style="width:100%;font:inherit;font-size:16px;padding:8px;margin:4px 0 8px;border-radius:8px;border:2px solid #c6f04a;box-sizing:border-box">' });
      setTimeout(function () { var el = document.getElementById("wName"); if (el) { el.focus(); el.select(); } }, 50);
    });
  }
  function labVisit(back) {
    if (!W.name) { say(["단비 박사: 어서 오렴! 나는 바이트링을 연구하는 단비 박사란다.", "먼저 너에 대해 알려 주겠니?"], function () { askWho(function () { labVisit(back); }); }); return; }
    if (W.party.length) { var c = W.caught.length; var myth = DEXO.filter(function (q) { return SP[q].myth; })[0];
      if (myth && !W.myth && c >= DEXO.length - 1) { W.myth = 1; var mm = mk(myth, 50); (W.party.length < 6 ? W.party : W.box).push(mm); seeDex(myth); save(); say(["단비 박사: 세상에… 도감이 거의 다 찼구나!", "사실 연구소 깊은 곳에 아주 오래된 알이 하나 있었단다. 이 섬 모든 바이트링의 시작이라고 전해지는 알이야.", "너라면 이 아이를 맡겨도 되겠어.", "✨ 기원의 비트를 받았다!"], back); return; }
      say(["단비 박사: 오, 왔구나! 도감은 잘 채우고 있니?", "지금까지 " + c + "종을 잡았구나. " + (c >= DEXO.length ? "세상에, 전부 다 모았어! 네가 최고의 테이머야!" : c >= 20 ? "대단한걸! 섬 깊은 곳엔 아직 못 본 바이트링이 있을 거야." : "풀숲, 물 위, 동굴마다 사는 바이트링이 달라. 여기저기 다녀 보렴!")], back); return; }
    say(["단비 박사: 자, " + W.name + "!", "이 섬에는 아직 아무도 모르는 바이트링이 " + DEXO.length + "종이나 살고 있어.", "네 첫 바이트링을 주려고 기다리고 있었단다.", "책상 위 캡슐 세 개 중에서 하나를 골라 보렴!"], function () { starterMenu(back); });
  }
  function starterMenu(back) {
    menu("첫 바이트링 고르기", STARTERS.map(function (o) { var sp = SP[o[0]]; return { n: sp.n, s: o[1] + " 속성", ic: o[0], f: function () { starterPick(o[0], back); } }; }), null, { one: 1 });
  }
  function starterPick(id, back) {
    var n = SP[id].n, desc = { "불": "꼬리 끝 불씨가 늘 따끈한 장난꾸러기야.", "물": "물웅덩이만 보면 뛰어드는 느긋한 아이야.", "풀": "머리 위 새싹으로 햇볕을 먹는 순둥이야." }[SP[id].t] || "";
    closeMenu();
    say(["단비 박사: " + n + josa(n, "을", "를") + " 골랐구나! " + desc, "정말 " + n + josa(n, "으로", "로") + " 할래?"], function () {
      menu(n + josa(n, "으로", "로") + " 할까요?", [{ n: "응, 이 아이로 할래!", f: function () {
        closeMenu(); var m = mk(id, 5); W.party.push(m); W.fav = m.uid; catchDex(id); W.startLi = SP[id].li; W.rivalLi = { 0: 1, 1: 3, 3: 0 }[SP[id].li]; W.bag.cap = (W.bag.cap || 0) + 5; W.bag.pot = (W.bag.pot || 0) + 3; save(); hud(); folReset();
        say([n + josa(n, "이", "가") + " 친구가 되었다! 🎉", "단비 박사: 캡슐 5개와 회복약 3개도 챙겨 가렴.", "그리고 이 도감을 채워 다오. 바이트링을 만나면 저절로 기록된단다.", "아, 내 조카 루나도 방금 " + SP[W_(W.rivalLi)].n + josa(SP[W_(W.rivalLi)].n, "을", "를") + " 데려갔어. 1번 길 어딘가에 있을 거야!", "풀숲에서 바이트링을 약하게 만든 다음 캡슐을 던져 보렴. 그럼 잘 다녀오렴!"], back);
      } }, { n: "다시 고를래", f: function () { closeMenu(); starterMenu(back); } }], null, { one: 1 });
    });
  }
  /* ---------- 둥지집(교배): 두 마리를 맡기면 걸음마다 경험치, 잘 맞으면 알 ---------- */
  var EGG_STEPS = 220, HATCH_STEPS = 400, EGG_MAX = 6;
  function nestOf() { W.nest = W.nest || { m: [], st: 0, egg: 0 }; W.eggs = W.eggs || []; return W.nest; }
  function nestMatch(a, b) { var A = SP[a.id], B = SP[b.id]; if (A.legend || B.legend) return 0; if (A.li === B.li) return 2; if (A.t === B.t) return 1; return 0; }
  function nestTick() {
    var N = nestOf();
    N.m.forEach(function (m) { if (m.lv >= MAXLV) return; m.exp += 1; while (m.exp >= needExp(m.lv) && m.lv < MAXLV) { m.exp -= needExp(m.lv); m.lv++; } });
    if (N.m.length === 2 && !N.egg) { var k = nestMatch(N.m[0], N.m[1]); if (k) { N.st += k; if (N.st >= EGG_STEPS) { N.st = 0; N.egg = 1; toast("🥚 둥지집에서 알이 생겼대요!"); } } }
    var hatched = null;
    W.eggs.forEach(function (e) { e.left--; if (e.left <= 0 && !hatched) hatched = e; });
    if (hatched) { W.eggs.splice(W.eggs.indexOf(hatched), 1); var id = "w" + hatched.li + "_0", m = mk(id, 5); m.egg = 1; catchDex(id); var where = W.party.length < 6 ? "파티" : "보관함"; (W.party.length < 6 ? W.party : W.box).push(m); held = null; save(); say(["어라…? 알이 흔들흔들…", "알에서 " + SP[id].n + josa(SP[id].n, "이", "가") + " 태어났다! 🐣", SP[id].n + josa(SP[id].n, "은", "는") + " " + where + "에 들어갔다."]); return 1; }
    return 0;
  }
  function nestVisit(back) {
    var N = nestOf(), who = "둥지집 할아버지: ";
    var lines = N.m.map(function (m) { return nm(m) + " Lv." + m.lv; });
    var mood = N.m.length < 2 ? "" : ["두 아이가 서로 관심이 없어 보이는구먼. (같은 속성끼리 맡겨 보게)", "두 아이가 꽤 사이좋게 지내고 있다네.", "두 아이가 아주 사이가 좋다네! (같은 계열)"][nestMatch(N.m[0], N.m[1])];
    var items = [];
    if (N.egg) items.push({ n: "🥚 알 받기", s: W.eggs.length >= EGG_MAX ? "알 가방이 꽉 찼어요" : "가방에 넣고 걸으면 부화", dis: W.eggs.length >= EGG_MAX, f: function () { var li = SP[N.m[Math.random() < .5 ? 0 : 1].id].li; W.eggs.push({ li: li, left: HATCH_STEPS }); N.egg = 0; save(); say([who + "옜다, 소중히 데리고 다니게.", "알을 받았다! 🥚 (" + HATCH_STEPS + "걸음쯤 걸으면 깨어나요)"], function () { nestVisit(back); }); } });
    items.push({ n: "바이트링 맡기기", s: N.m.length + "/2", dis: N.m.length >= 2, f: function () {
      partyMenu(function (i) { if (W.party.length <= 1) { toast("파티에 한 마리는 남겨야 해요"); return; } var m = W.party.splice(i, 1)[0]; if (W.fav === m.uid) W.fav = null; N.m.push(m); N.st = 0; save(); folReset(); say(who + nm(m) + josa(nm(m), "을", "를") + " 잘 돌봐 주겠네. 걷다 보면 조금씩 자랄 걸세.", function () { nestVisit(back); }); }, function () { nestVisit(back); });
    } });
    N.m.forEach(function (m, i) { items.push({ n: nm(m) + " 찾아가기", s: "Lv." + m.lv, ic: m.id, f: function () { N.m.splice(i, 1); m.hp = stats(m).hp; (W.party.length < 6 ? W.party : W.box).push(m); N.st = 0; save(); say(nm(m) + josa(nm(m), "이", "가") + " " + (W.party.indexOf(m) >= 0 ? "파티" : "보관함") + "로 돌아왔다!", function () { nestVisit(back); }); } }); });
    items.push({ n: "나가기", f: back });
    var intro = [who + "어서 오게, 여기는 바이트링 둥지집이라네.", "두 마리를 맡기면 내가 돌봐 주지. 사이가 좋으면 가끔 알을 낳는다네."];
    if (!N.seen) { N.seen = 1; say(intro, function () { nestVisit(back); }); return; }
    menu("둥지집" + (lines.length ? " · " + lines.join(", ") : "") + (mood ? " · " + mood : "") + (W.eggs.length ? " · 가진 알 " + W.eggs.length + "개" : ""), items, back, { one: 1 });
  }
  function enterDoor(b) {
    var back = function () { me.y += 1; me.py = me.y * TS; me.dir = "d"; folReset(); closeMenu(); hud(); };
    if (!b) { back(); return; }
    if (b.k === "gym") { var G0 = GYMS[b.id]; if (b.id === "g4" && !W.hq && W.badges.indexOf(G0.badge) < 0) { say(["체육관 문에 쪽지가 붙어 있다.", "\"검은버그단이 도시를 어지럽혀서 잠시 자리를 비웁니다. - 관장 우람\"", "(도시 아래쪽 검은 지붕 건물이 수상하다…)"], back); return; }
      var gi0 = Object.keys(GYMS).indexOf(b.id); if (W.badges.length < gi0 && W.badges.indexOf(G0.badge) < 0) { say("체육관 문에 쪽지가 붙어 있다. \"배지 " + gi0 + "개 이상인 도전자만 받습니다.\"", back); return; } }
    if (b.k === "league") { if (W.badges.length < 8) { say("바이트링 리그: 배지 8개를 모은 테이머만 들어올 수 있어요.", back); return; } if (!(W.rv || {}).r5) { back(); rivalStart(4); return; } }
    if (INNAME[b.k] || b.k === "gym") { fade(b, function () { enterInside(b); var ty = me.y; me.y = ty; slide(me.px, (ty + 1) * TS, null, null); me.dir = "u"; }); return; }
    if (b.k === "heal") { say(["바이트링센터에 어서 오세요! 지친 바이트링을 맡아서 쉬게 해 드릴게요.", "♪ 띠리리링… 모두 건강해졌어요! 또 오세요!"], function () { W.party.forEach(function (m) { m.hp = stats(m).hp; m.ppu = {}; }); W.heal = [b.door[0], b.door[1] + 1]; save(); menu("바이트링센터", [{ n: "보관함 열기", s: W.box.length + "마리", f: function () { boxMenu(back); } }, { n: "2층 통신대결실", s: "다른 테이머와 대결", f: function () { lkEnter(back); } }, { n: "나가기", f: back }], back); }); return; }
    if (b.k === "shop") { shopMenu(back); return; }
    if (b.k === "lab") { labVisit(back); return; }
    if (b.k === "nest") { nestVisit(back); return; }
    if (b.k === "home") { say(["우리 집이다. 따뜻한 냄새가 난다.", "(파티가 푹 쉬었다)"], function () { W.party.forEach(function (m) { m.hp = stats(m).hp; m.ppu = {}; }); back(); }); return; }
    if (b.k === "gym") {
      var G = GYMS[b.id];
      if (W.badges.indexOf(G.badge) >= 0) { say(G.n + ": 또 왔구나! 네 바이트링들 정말 많이 컸네.", back); return; }
      if (b.id === "g4" && !W.hq) { say(["체육관 문에 쪽지가 붙어 있다.", "\"검은버그단이 도시를 어지럽혀서 잠시 자리를 비웁니다. - 관장 우람\"", "(도시 아래쪽 검은 지붕 건물이 수상하다…)"], back); return; }
      var gi = Object.keys(GYMS).indexOf(b.id); if (W.badges.length < gi) { say("체육관 문에 쪽지가 붙어 있다. \"배지 " + gi + "개 이상인 도전자만 받습니다.\"", back); return; }
      say([G.n + ": " + G.hi], function () { back(); startTrainer({ n: G.n, team: G.team, bits: G.bits, win: G.win, badge: G.badge, gym: 1, surf: G.surf, fly: G.fly }, "gym_" + b.id); });
    }
    if (b.k === "tower") {
      if (W.bag.flute) { say("탑지기 할아버지: 유령이 이제 편히 쉬고 있단다. 고맙구나.", back); return; }
      say(["유령탑에 들어섰다… 서늘한 바람이 분다.", "꼭대기에서 흐느끼는 소리가 들린다…", "길 잃은 유령이 길을 막았다! \"돌아… 가… 집으로…\""], function () { back(); startTrainer({ n: "길 잃은 유령", team: [[8, 33], [17, 33]], bits: 0, win: "…고마워… 이제… 집이 보여…", tower: 1 }, "tower"); }); return;
    }
    if (b.k === "hq") {
      if (W.hq) { say("텅 빈 아지트다. 검은버그단은 모두 도망갔다.", back); return; }
      say(["수상한 건물에 몰래 들어갔다…", HQ[0].n + ": " + HQ[0].hi], function () { back(); hqStep(0); }); return;
    }
    if (b.k === "league") {
      if (W.badges.length < 8) { say("바이트링 리그: 배지 8개를 모은 테이머만 들어올 수 있어요.", back); return; }
      if (!(W.rv || {}).r5) { back(); rivalStart(4); return; }
      say(["바이트링 리그에 온 걸 환영해요!", "사천왕 넷과 챔피언을 연달아 이겨야 해요. 중간에 바이트링센터에 갈 수 없어요. 준비됐나요?"], function () { back(); leagueStep(0); });
    }
  }

  /* ---------- 건물 내부: 문으로 들어가면 작은 방 지도로 바뀐다 ----------
     칸: # 벽 . 바닥 R 깔개 M 출구 매트 S 올라가는 계단 s 내려가는 계단 , 풀바닥 (이것들만 걸을 수 있음)
         C 카운터 K 책장 P 보관함 컴퓨터 X 화분 T 탁자 B 침대 V 텔레비전 Q 캡슐 탁자 A 대결 탁자 F 울타리 O 슬롯머신 D·G 체육관 장식 */
  var IN = null;
  var GYMTH = {
    g1: { f1: "#bfe6ff", f2: "#a8d8f8", w: "#2a6ab0", w2: "#5aa0e0", d: "pool", g: "fount", c: "#3f8fff", title: "잔잔한 수성의 물결" },
    g2: { f1: "#4a4a5a", f2: "#3a3a4a", w: "#2a2a3a", w2: "#ffd23a", d: "coil", g: "rod", c: "#ffc93a", title: "샛별처럼 번쩍" },
    g3: { f1: "#8ad06a", f2: "#7cc05c", w: "#2f6a2e", w2: "#5cb84a", d: "bush", g: "tree", c: "#4cb84a", title: "푸른 별의 정원사" },
    g4: { f1: "#c87a5a", f2: "#b86a4a", w: "#6a3a2a", w2: "#e0603a", d: "rock", g: "pillar", c: "#a07a52", title: "붉은 바위산" },
    g5: { f1: "#5a3a2a", f2: "#4a2a1a", w: "#2a1a10", w2: "#ff6a3a", d: "lava", g: "torch", c: "#ff6a3a", title: "거대한 불꽃 폭풍" },
    g6: { f1: "#d8ecff", f2: "#c8e0fa", w: "#8ab0e0", w2: "#ffffff", d: "cloud", g: "ring", c: "#5fd3c0", title: "고리를 타는 바람" },
    g7: { f1: "#2a5a6a", f2: "#24505e", w: "#12303a", w2: "#8af0e8", d: "crystal", g: "candle", c: "#9a8cff", title: "푸른 별빛의 무희" },
    g8: { f1: "#1a1c3a", f2: "#16182e", w: "#0a0a1a", w2: "#3a5aff", d: "orb", g: "flame", c: "#3a5aff", title: "가장 먼 별의 그림자" }
  };
  var INTH = { heal: { f1: "#fff4f8", f2: "#ffe4ee", w: "#ff8ab0", w2: "#ffffff" }, shop: { f1: "#eef4ff", f2: "#dde8ff", w: "#4a8aff", w2: "#ffffff" }, lab: { f1: "#f4f6fa", f2: "#e4e8f0", w: "#7a90b0", w2: "#c8d4e8" },
    home: { f1: "#f0d8b0", f2: "#e8cca0", w: "#c87a3a", w2: "#ffe0b0" }, nest: { f1: "#f8ecc8", f2: "#f0e0b8", w: "#c89a3a", w2: "#fff0c8" }, tower: { f1: "#4a4060", f2: "#403856", w: "#2a2240", w2: "#6a5aa8" },
    hq: { f1: "#3a3a48", f2: "#33333f", w: "#1a1a24", w2: "#ff4f5a" }, league: { f1: "#fff2c8", f2: "#f8e8b0", w: "#c89a2a", w2: "#ffffff" }, dept: { f1: "#fff8f0", f2: "#f4ece0", w: "#ff9a3a", w2: "#ffffff" },
    casino: { f1: "#5a1a4a", f2: "#4a1240", w: "#2a0a24", w2: "#ffd23a" } };
  function T2(s) { return s; }
  /* ---------- 별빛호: 번개항 ↔ 화산마을 배. 금성 배지를 받으면 번개항 안내원이 승선권을 줌 ---------- */
  var PORTN = { t2: "번개항", t5: "화산마을" };
  function shipDesk(n) {
    var to = n.ship === "t2" ? "t5" : "t2";
    if (!W.bag.ticket) {
      if (n.ship === "t2" && W.badges.indexOf("금성 배지") >= 0) { W.bag.ticket = 1; save(); say(["선착장 안내원: 어머, 금성 배지! 라온 관장님을 이기셨군요.", "번개항에서는 관장님을 이긴 테이머께 기념 승선권을 드리고 있어요.", "🎫 별빛호 승선권을 받았다!", "선착장 안내원: 이 표 한 장이면 언제든 별빛호를 탈 수 있어요. 화산마을까지 단숨에 모셔다 드려요!"]); return; }
      say(["선착장 안내원: 별빛호 선착장입니다. 바다 건너 " + PORTN[to] + "까지 가는 배예요.", "죄송하지만 승선권이 있어야 탈 수 있어요.", n.ship === "t2" ? "번개항 금성 체육관 관장님을 이기면 기념 승선권을 드린답니다!" : "승선권은 번개항에서 나눠 준대요."]); return;
    }
    menu("별빛호 선착장 · " + PORTN[n.ship], [{ n: "🚢 " + PORTN[to] + "행 타기", s: "승선권을 보여 주고 배에 올라요", f: function () { closeMenu(); boardShip(to); } }, { n: "그만두기", f: closeMenu }], closeMenu, { one: 1 });
  }
  function boardShip(to) {
    var c = NPC.filter(function (q) { return q.ship === to; })[0], spot = [c.x, c.y + 1];
    if (solid(spot[0], spot[1])) { var cs = [[c.x - 1, c.y], [c.x + 1, c.y], [c.x, c.y - 1]]; for (var i = 0; i < cs.length; i++) if (!solid(cs[i][0], cs[i][1])) { spot = cs[i]; break; } }
    var b = { k: "ship", x: 0, y: 0, w: 0, h: 0, door: [spot[0], spot[1] - 1], town: to, from: me.x + "," + me.y };
    held = null; fade(null, function () { enterInside(b); me.dir = "u"; say(["뿌우우— 🎫 승선권을 보여 주고 별빛호에 올랐다!", "별빛호가 " + PORTN[to] + "을 향해 출항했다. 갑판 아래 객실도 둘러보자. 다 둘러봤으면 아래쪽 출입구로 내리면 된다."]); }, 320);
  }
  function inDef(b, fl) {
    var k = b.k, np = [], rows, n = function (x, y, o) { o.x = x; o.y = y; o.dir = o.dir || "d"; np.push(o); return o; };
    var ret = function () { closeMenu(); hud(); };
    if (k === "heal") {
      if (!fl) { rows = ["##########", "#K......S#", "#P.CCCC..#", "#........#", "#X......X#", "#..R..R..#", "#........#", "####MM####"];
        n(4, 1, { c: "#ffffff", hair: "#ff8ab0", girl: 1, f: function () { say(["간호사: 바이트링센터에 어서 오세요! 지친 바이트링을 쉬게 해 드릴게요.", "♪ 띠리리링… 모두 건강해졌어요! 또 오세요!"], function () { W.party.forEach(function (m) { m.hp = stats(m).hp; m.ppu = {}; }); W.heal = [b.door[0], b.door[1] + 1]; save(); }); } });
        n(7, 5, { c: "#7cd05a", hair: "#2a1d18", talk: ["2층에 올라가면 다른 테이머랑 통신대결을 할 수 있대!"] });
        n(1, 4, { c: "#ffb04a", hair: "#6b3d1f", dir: "r", talk: ["왼쪽 위 컴퓨터로 보관함의 바이트링을 꺼낼 수 있어."] }); }
      else { rows = ["##########", "#.......s#", "#........#", "#..AAAA..#", "#........#", "#...X....#", "##########"];
        n(5, 5, { c: "#4a8aff", hair: "#2a1d18", f: function () { lkEnter(ret); } }); }
    } else if (k === "shop") {
      rows = ["########", "#KKKKKK#", "#......#", "#CCC..X#", "#......#", "#X.....#", "###MM###"];
      n(2, 2, { c: "#4a8aff", hair: "#2a1d18", f: function () { shopMenu(ret); } });
      n(5, 4, { c: "#ff9ad5", hair: "#b8bccc", dir: "l", talk: ["번개항 둥지집에 두 마리를 맡기면 알이 생긴대요."] });
    } else if (k === "lab") {
      rows = ["##########", "#KKK..KKK#", "#........#", "#..QQQ...#", "#........#", "#V.....X.#", "#........#", "####MM####"];
      n(5, 2, { c: "#ffffff", hair: "#8a8aa0", f: function () { labVisit(ret); } });
      n(8, 4, { c: "#7ac0ff", hair: "#2a1d18", dir: "l", talk: ["조수: 박사님은 바이트링이 왜 진화하는지 연구하고 계셔."] });
    } else if (k === "home") {
      rows = ["########", "#KK.V.B#", "#......#", "#.TT...#", "#.TT...#", "#......#", "###MM###"];
      n(5, 4, { c: "#ff9a6a", hair: "#6b3d1f", girl: 1, f: function () { say(["엄마: 어서 오렴! " + (W.name || "") + ", 조금 쉬었다 가렴.", "(파티가 푹 쉬었다)"], function () { W.party.forEach(function (m) { m.hp = stats(m).hp; m.ppu = {}; }); save(); }); } });
    } else if (k === "nest") {
      rows = ["##########", "#K.......#", "#........#", "#FFFFFF..#", "#F,,,,F..#", "#F,,,,F..#", "#FFFFFF..#", "#........#", "####MM####"];
      n(4, 1, { c: "#c89a3a", hair: "#e8e8e8", f: function () { nestVisit(ret); } });
    } else if (k === "tower") {
      if (!fl) { rows = ["##########", "#K......S#", "#..X..X..#", "#........#", "#........#", "#........#", "####MM####"];
        n(2, 4, { c: "#6a5aa8", hair: "#e8e8e8", talk: [W.bag.flute ? "탑지기 할아버지: 유령이 이제 편히 쉬고 있단다. 고맙구나." : "탑지기 할아버지: 꼭대기에서 길 잃은 유령이 밤마다 운단다… 달래 줄 수 있겠니?"] }); }
      else { rows = ["##########", "#.......s#", "#........#", "#........#", "#........#", "#X......X#", "##########"];
        if (!W.bag.flute) n(4, 3, { ghost: 1, f: function () { say(["길 잃은 유령: 돌아… 가… 집으로…", "유령이 덤벼들었다!"], function () { startTrainer({ n: "길 잃은 유령", team: [[8, 33], [17, 33]], bits: 0, win: "…고마워… 이제 집에 갈 수 있어…", tower: 1 }, "tower"); }); } }); }
    } else if (k === "gym") {
      var G = GYMS[b.id], th = GYMTH[b.id], gi = Object.keys(GYMS).indexOf(b.id), nmL = G.n.split(" ").pop();
      rows = ["##########", "#GD....DG#", "#........#", "#DD....DD#", "#........#", "#........#", "#DD....DD#", "#........#", "#........#", "#G......G#", "#........#", "####MM####"];
      n(4, 1, { c: th.c, hair: "#1a1530", girl: [0, 2, 5, 6].indexOf(gi) >= 0 ? 1 : 0, f: function () {
        if (W.badges.indexOf(G.badge) >= 0) { say(nmL + ": 또 왔구나! 네 바이트링들 정말 많이 컸네."); return; }
        say([nmL + ": " + G.hi], function () { startTrainer({ n: nmL, title: th.title, team: G.team, bits: G.bits, win: G.win, badge: G.badge, gym: 1, surf: G.surf, fly: G.fly }, "gym_" + b.id); }); } });
      var t0 = G.team[0], t1 = G.team[1] || G.team[0], lv = t0[1];
      var mates = [["관원 ", ["한결", "보라", "서준", "다온", "가람", "이랑", "솔이", "누리"][gi]], ["관원 ", ["미루", "단아", "도윤", "시우", "하람", "온유", "새봄", "로아"][gi]]];
      n(1, 4, { id: "gt" + b.id + "a", c: th.c, hair: "#2a1d18", dir: "r", trainer: { n: G.n.split(" ")[0] + " 체육관 " + mates[0][0] + mates[0][1], team: [[t0[0], Math.max(2, lv - 3)], [t1[0], Math.max(2, lv - 2)]], bits: 80 + gi * 40, win: "관장님은 훨씬 강하다구!" }, talk: ["관장님께 가려면 나부터 이겨야지!"] });
      n(8, 7, { id: "gt" + b.id + "b", c: th.c, hair: "#6b3d1f", girl: 1, dir: "l", trainer: { n: G.n.split(" ")[0] + " 체육관 " + mates[1][0] + mates[1][1], team: [[t1[0], Math.max(2, lv - 2)]], bits: 80 + gi * 40, win: "좋은 승부였어. 관장님께 가 봐!" }, talk: ["우리 체육관 무늬 멋지지? 승부다!"] });
      n(6, 10, { c: "#ffffff", hair: "#2a1d18", dir: "l", talk: [G.n.split(" ")[0] + " 체육관에 온 걸 환영해! 관장은 '" + th.title + "' " + nmL + "! 관원들은 옆에서 갑자기 튀어나오니 조심해."] });
      return { rows: rows, npc: np, th: th, gym: b.id };
    } else if (k === "league") {
      rows = ["##########", "#G.DDDD.G#", "#........#", "#........#", "#R......R#", "#........#", "####MM####"];
      n(4, 2, { c: "#ffd23a", hair: "#2a1d18", f: function () {
        if (!(W.rv || {}).r5) { say("안내원: 입구에 누가 기다리고 있었는데… 못 봤어요?"); return; }
        say(["안내원: 바이트링 리그에 온 걸 환영해요!", "혜성·운석·성운·블랙홀의 사천왕 넷과 태양의 챔피언을 연달아 이겨야 해요. 중간에 바이트링센터에 갈 수 없어요.", "준비됐나요? 그럼 문을 열게요!"], function () { leagueStep(0); }); } });
      return { rows: rows, npc: np, th: { f1: "#fff2c8", f2: "#f8e8b0", w: "#c89a2a", w2: "#ffffff", d: "door", g: "statue" } };
    } else if (k === "hq") {
      rows = ["############", "#KPP.....PK#", "#..........#", "#..........#", "#########..#", "#..........#", "#..........#", "#..#########", "#..........#", "#..........#", "#########..#", "#..........#", "#X........X#", "#####MM#####"];
      if (!W.hq) {
        n(7, 11, { id: "hq0", c: "#2a2a3a", hair: "#ff4f5a", dir: "l", trainer: { n: HQ[0].n, team: HQ[0].team, bits: 150, win: HQ[0].win }, talk: [HQ[0].hi] });
        n(3, 8, { id: "hq1", c: "#2a2a3a", hair: "#ff4f5a", dir: "r", trainer: { n: HQ[1].n, team: HQ[1].team, bits: 270, win: HQ[1].win }, talk: [HQ[1].hi] });
        n(9, 5, { id: "hq2", c: "#5a2a4a", hair: "#ff4f5a", girl: 1, dir: "l", trainer: { n: "독침", title: "검은버그단 간부", team: HQ[2].team, bits: 390, win: HQ[2].win }, talk: [HQ[2].hi] });
        n(6, 2, { id: "hq3", c: "#1a1a24", hair: "#ff4f5a", dir: "d", trainer: { n: "녹스", title: "검은버그단 보스", team: HQ[3].team, bits: 510, win: HQ[3].win, hqBoss: 1 }, talk: [HQ[3].hi] });
      } else n(6, 2, { c: "#7a90b0", hair: "#2a1d18", talk: ["경찰: 검은버그단은 모두 도망갔어. 네 덕분이야!"] });
    } else if (k === "dept") {
      var D = [["##########", "#K......S#", "#........#", "#.CCC....#", "#X.RR...X#", "#........#", "####MM####"],
        ["##########", "#S......s#", "#........#", "#.CCC....#", "#........#", "#X......X#", "##########"],
        ["##########", "#s......S#", "#........#", "#.CCC....#", "#........#", "#X......X#", "##########"],
        ["##########", "#S......s#", "#........#", "#.CCC....#", "#........#", "#X......X#", "##########"],
        ["##########", "#s.......#", "#,,,,,,,,#", "#,,X,,X,,#", "#,,,,,,,,#", "#,,,,,,,,#", "##########"]];
      rows = D[fl] || D[0];
      if (fl === 0) { n(3, 2, { c: "#ff9a3a", hair: "#2a1d18", girl: 1, talk: ["안내원: 반짝백화점에 오신 걸 환영해요!", "2층 캡슐 코너 · 3층 약 코너 · 4층 특별 코너 · 옥상 하늘정원이에요."] }); n(6, 5, { c: "#7cd05a", hair: "#6b3d1f", dir: "l", talk: ["여기 슈퍼캡슐이면 야생 바이트링이 훨씬 잘 잡혀!"] }); }
      if (fl === 1) n(3, 2, { c: "#ff9a3a", hair: "#2a1d18", f: function () { deptMenu([["cap", "바이트캡슐", 30, "잡는 확률 보통"], ["scap", "슈퍼캡슐", 80, "잡는 확률 1.8배"]], "2층 캡슐 코너", ret); } });
      if (fl === 2) n(3, 2, { c: "#ff9a3a", hair: "#6b3d1f", girl: 1, f: function () { deptMenu([["pot", "회복약", 20, "HP +30"], ["spot", "고급 회복약", 60, "HP +80"], ["fpot", "만능 회복약", 150, "HP 모두 회복"]], "3층 약 코너", ret); } });
      if (fl === 3) n(3, 2, { c: "#ff9a3a", hair: "#2a1d18", f: function () { deptMenu([["candy", "경험치 사탕", 300, "경험치 +250"]], "4층 특별 코너", ret); } });
      if (fl === 4) n(5, 4, { c: "#5fd3c0", hair: "#2a1d18", talk: [], f: function () { var d = new Date().toDateString(); if (W.roofGift === d) { say("꼬마: 하늘 정말 예쁘지? 선물은 내일 또 줄게!"); return; } W.roofGift = d; W.bag.scap = (W.bag.scap || 0) + 1; save(); say(["꼬마: 옥상까지 올라왔구나! 오늘의 선물이야.", "슈퍼캡슐을 1개 받았다! ✨"]); } });
      return { rows: rows, npc: np, th: fl === 4 ? { f1: "#9ae07a", f2: "#8ad06a", w: "#8ab0e0", w2: "#ffffff" } : INTH.dept, name: "반짝백화점 " + (fl === 4 ? "옥상" : (fl + 1) + "층") };
    } else if (k === "house") {
      rows = ["########", "#K.V..B#", "#......#", "#.TT...#", "#.TT..X#", "#......#", "###MM###"];
      var TT = { t5: ["화산마을 할머니: 뜨끈한 온천물에 바이트링을 씻기면 털이 반질반질해진단다.", "이 동네 바이트링은 불에 강하지."], t8: ["그림자성 주민: 밤마다 성 꼭대기에서 푸른 불꽃이 보여…", "흑월 관장님은 무섭지만 사실 다정한 분이야."], t9: ["별빛고원 주민: 여기까지 왔다면 대단한 테이머구나!", "리그에 들어가기 전엔 꼭 바이트링센터에 들르렴."] }[b.town] || ["안녕! 놀러 왔구나."];
      n(4, 4, { c: "#7ac0a0", hair: "#6b3d1f", girl: b.town === "t5" ? 1 : 0, f: function () { var key = "h_" + b.town; W.gifts = W.gifts || {}; if (!W.gifts[key]) { W.gifts[key] = 1; W.bag.spot = (W.bag.spot || 0) + 1; save(); say(TT.concat(["먼 길 왔으니 이거라도 가져가렴.", "고급 회복약을 1개 받았다!"])); } else say(TT.slice()); } });
    } else if (k === "ship") {
      if (!fl) { rows = ["############", "#X...KK...X#", "#..........#", "#..........#", "#.........S#", "#X........X#", "#####MM#####"];
        n(5, 1, { c: "#ffffff", hair: "#6a6a7a", talk: ["선장 해든: 별빛호에 온 걸 환영한다! 바다는 잔잔하고 바람은 순풍이야.", "객실(오른쪽 계단 아래)에 선원들이 심심해하고 있으니 한판 붙어 주겠나?"] });
        n(2, 3, { id: "sh0", c: "#2a4a8a", hair: "#2a1d18", dir: "r", trainer: { n: "선원 바닷결", team: [[30, 17], [46, 18]], bits: 200, win: "으아, 파도에 휩쓸린 기분이야!" }, talk: ["갑판에서 한판! 바다 사나이의 바이트링을 보여 주지!"] });
        n(9, 2, { c: "#ff9ad5", hair: "#e0a93a", girl: 1, dir: "l", talk: ["여행객: 저 멀리 보이는 연기 나는 산이 화산마을이래요. 온천이 유명하대요!"] }); }
      else { rows = ["############", "#B..#B..#B.#", "#...#...#..#", "##.###.###.#", "#..........#", "#X.......s.#", "############"];
        n(2, 1, { id: "sh1", c: "#2a4a8a", hair: "#6b3d1f", dir: "d", trainer: { n: "선원 물보라", team: [[39, 18], [9, 18]], bits: 220, win: "객실에서 졌다고 선장님한테 말하지 마!" }, talk: ["객실 청소 중이었는데, 마침 잘 왔다!"] });
        n(6, 1, { id: "sh2", c: "#1a3a6a", hair: "#2a1d18", girl: 1, dir: "d", trainer: { n: "갑판장 너울", team: [[1, 19], [46, 19], [63, 20]], bits: 300, win: "제법이네! 별빛호 최고의 테이머로 인정해 주지." }, talk: ["선원들을 이겼다고? 그럼 나를 넘어 봐!"] });
        n(10, 1, { c: "#c0c0d0", hair: "#b8bccc", talk: ["(곤히 자고 있다… 쿨…쿨…)"], f: function () { W.gifts = W.gifts || {}; if (!W.gifts.ship) { W.gifts.ship = 1; W.bag.spot = (W.bag.spot || 0) + 1; save(); say(["여행객 할아버지: 으음…? 아이고, 깜빡 잠들었구먼.", "뱃멀미엔 이게 최고지. 하나 가져가렴.", "고급 회복약을 1개 받았다!"]); } else say("여행객 할아버지: 쿨… 쿨… (다시 잠들었다)"); } }); }
      return { rows: rows, npc: np, th: { f1: "#e8c89a", f2: "#d8b48a", w: "#3a6ab0", w2: "#ffffff" }, name: "별빛호 " + (fl ? "객실" : "갑판") };
    } else if (k === "casino") {
      rows = ["##########", "#OO.OO.OO#", "#........#", "#OO.OO.OO#", "#........#", "#........#", "#CCC.....#", "#........#", "####MM####"];
      n(2, 5, { c: "#ffd23a", hair: "#2a1d18", girl: 1, f: function () { prizeMenu(ret); } });
      n(3, 2, { c: "#8a5cff", hair: "#6b3d1f", dir: "u", talk: ["별 세 개만 나와라… 별 세 개만…"] });
      n(7, 4, { c: "#ff6a8a", hair: "#2a1d18", dir: "u", talk: ["슬롯머신 앞에서 A를 누르면 한 판에 10비트야. 너무 빠지지는 마!"] });
    }
    return { rows: rows, npc: np, th: INTH[k] || INTH.shop };
  }
  var INNAME = { house: "주민의 집", heal: "바이트링센터", shop: "상점", lab: "바이트링 연구소", home: "우리 집", nest: "둥지집", tower: "유령탑", hq: "검은버그단 아지트", league: "바이트링 리그", dept: "반짝백화점", casino: "별똥별 카지노", ship: "별빛호" };
  function inLoad(b, fl, at) {
    var D = inDef(b, fl); IN = { b: b, fl: fl, rows: D.rows, npc: D.npc, th: D.th, gym: D.gym, w: D.rows[0].length, h: D.rows.length, ret: [b.door[0], b.door[1] + 1] };
    var nm2 = D.name || (b.k === "gym" ? GYMS[b.id].n.split(" ")[0] + " 체육관" : INNAME[b.k] + (b.k === "heal" || b.k === "tower" ? (fl ? " 2층" : " 1층") : ""));
    var p = null;
    if (at) { for (var y = 0; y < IN.h; y++) for (var x = 0; x < IN.w; x++) if (IN.rows[y][x] === at) p = [x, y]; }
    if (p) { var cand = [[p[0], p[1] + 1], [p[0] - 1, p[1]], [p[0] + 1, p[1]]]; for (var i = 0; i < cand.length; i++) if (!inSolid(cand[i][0], cand[i][1])) { p = cand[i]; break; } }
    else { var mx = IN.rows[IN.h - 1].indexOf("M"); p = [mx >= 0 ? mx : 1, IN.h - 2]; }
    me.x = p[0]; me.y = p[1]; me.px = me.x * TS; me.py = me.y * TS; me.dir = at ? "d" : "u"; me.moving = 0; me.surf = 0; me.bike = 0; fol.x = me.x; fol.y = Math.min(IN.h - 1, me.y + 1); if (inSolid(fol.x, fol.y)) fol.y = me.y; fol.px = fol.x * TS; fol.py = fol.y * TS;
    lastArea = nm2; ui.wArea.textContent = nm2;
  }
  function enterInside(b) { held = null; inLoad(b, 0, null); if (b.k === "hq" && !W.hq) say("수상한 건물에 몰래 들어갔다… 검은버그단 녀석들이 곳곳에 서 있다!"); }
  function exitInside() { var r = IN.ret; IN = null; me.x = r[0]; me.y = r[1]; me.px = me.x * TS; me.py = me.y * TS; me.dir = "d"; me.moving = 0; folReset(); arriveQuiet(); save(); }
  function inTile(x, y) { if (!IN || y < 0 || x < 0 || y >= IN.h || x >= IN.w) return "#"; return IN.rows[y][x]; }
  function inNpc(x, y) { if (!IN) return null; for (var i = 0; i < IN.npc.length; i++) { var n = IN.npc[i]; if (n.x === x && n.y === y) return n; } return null; }
  function inSolid(x, y) { var t = inTile(x, y); if (".RMSs,".indexOf(t) < 0) return true; return !!inNpc(x, y); }
  function inArrive() {
    var t = inTile(me.x, me.y);
    if (t === "M" && IN.b.k === "ship") { var sb = IN.b; held = null; fade(null, function () { exitInside(); me.dir = "d"; say(["뿌우우— 별빛호가 " + PORTN[sb.town] + "에 도착했다!", "선장 해든: 즐거운 여행 되게! 돌아올 때도 별빛호를 이용해 주게."]); }, 360); return; }
    if (t === "M") { var ob = IN.b; held = null; fade(ob, function () { exitInside(); me.dir = "d"; slide(me.x * TS, (me.y - 1) * TS, ob, null); }); return; }
    if (t === "S" || t === "s") { var fl2 = IN.fl + (t === "S" ? 1 : -1), at2 = t === "S" ? "s" : "S"; held = null; fade(null, function () { inLoad(IN.b, fl2, at2); }, 160); return; }
    for (var i = 0; i < IN.npc.length; i++) { var n = IN.npc[i]; if (!n.trainer || W.beaten[n.id] || !n.dir) continue; var v = DV[n.dir];
      for (var s = 1; s <= 3; s++) { var X = n.x + v[0] * s, Y = n.y + v[1] * s; if (X === me.x && Y === me.y) { held = null; var st2 = []; for (var q = 1; q < s; q++) st2.push(n.dir); n.face = n.dir; cutStart(n, st2, n, function () { me.dir = OPP[n.dir]; say([(n.trainer.title ? n.trainer.n : n.trainer.n) + ": " + n.talk[0]], function () { startTrainer(n.trainer, n.id); }); }); return; } if (inSolid(X, Y)) break; } }
  }
  function inInteract() {
    var v = DV[me.dir], fx = me.x + v[0], fy = me.y + v[1], n = inNpc(fx, fy), t = inTile(fx, fy);
    if (!n && "CO".indexOf(t) >= 0 && t === "C") n = inNpc(fx + v[0], fy + v[1]);
    if (n) {
      if (n.dir !== undefined && !n.trainer) n.face = OPP[me.dir];
      if (n.trainer && !W.beaten[n.id]) { n.face = OPP[me.dir]; say([n.trainer.n + ": " + n.talk[0]], function () { startTrainer(n.trainer, n.id); }); return; }
      if (n.trainer) { say(n.trainer.n + ": " + n.trainer.win); return; }
      if (n.f) { n.f(); return; } say(n.talk.slice()); return;
    }
    var b = IN.b;
    if (t === "P") { boxMenu(function () { closeMenu(); }); return; }
    if (t === "B") { say(["포근한 침대다. 잠깐 누웠다…", "(파티가 푹 쉬었다)"], function () { W.party.forEach(function (m) { m.hp = stats(m).hp; m.ppu = {}; }); save(); }); return; }
    if (t === "V") { say(pick(["텔레비전: \"오늘의 바이트링 뉴스! 별빛고원 리그에 새 도전자가 나타날까요?\"", "텔레비전: \"요리 시간! 오늘은 비트 쿠키를 구워 볼게요~\"", "텔레비전: \"검은버그단을 조심하세요! 돌담도시 주민 여러분…\""])); return; }
    if (t === "K") { say(b.k === "lab" ? pick(["《바이트링의 진화》 레벨이 오르면 모습이 바뀌는 아이가 있다.", "《알의 비밀》 같은 속성끼리 맡기면 알이 생긴다고 한다."]) : b.k === "hq" ? "《검은버그단 작전 일지》 …섬의 바이트링 데이터를 모두 빼돌린다…" : "책이 빼곡하게 꽂혀 있다."); return; }
    if (t === "Q") { if (!W.party.length) { var prof = IN.npc[0]; if (prof && prof.f) prof.f(); } else say("빈 캡슐 받침대다. 첫 바이트링들이 여기 있었다."); return; }
    if (t === "O") { slotMenu(); return; }
    if (t === "A") { say("통신대결용 탁자다. 안내원에게 말을 걸면 대결할 수 있어요."); return; }
    if (t === "X") { say("잘 자란 화분이다."); return; }
    if (t === "D" || t === "G") { if (IN.gym) say(pick(["체육관 장식이 반짝반짝 빛난다.", "관장의 속성을 닮은 장식이다."])); else if (b.k === "league") say("거대한 문이다. 사천왕의 방으로 이어진다."); return; }
  }
  function deptMenu(list, title, back) {
    var S = BYT.S;
    menu(title + " · " + S.bits + " 비트", list.map(function (it) { return { n: it[1], s: it[2] + " 비트 · " + it[3] + " · 가진 수 " + (W.bag[it[0]] || 0), f: function () { if (S.bits < it[2]) { toast("비트가 모자라요"); return; } S.bits -= it[2]; W.bag[it[0]] = (W.bag[it[0]] || 0) + 1; save(); hud(); toast(it[1] + " 1개 샀어요"); deptMenu(list, title, back); } }; }).concat([{ n: "그만 볼래요", f: back }]), back, { one: 1 });
  }
  /* 카지노: 비트(게임 안 화폐)로만 하는 슬롯머신과 경품 */
  var SLOT = ["🍒", "🔔", "⭐", "🌙", "7"];
  function slotMenu(res) {
    var S = BYT.S, show = function (r, msg) { return '<div class="slot">' + r.map(function (c) { return "<span>" + c + "</span>"; }).join("") + '</div><p class="slotm">' + (msg || "한 판 10비트 · 7 7 7 = 300 · ⭐⭐⭐ = 100 · 🌙🌙🌙 = 60 · 🔔🔔🔔 = 40 · 🍒🍒🍒 = 30 · 🍒 두 개 = 10") + "</p>"; };
    menu("슬롯머신 · " + S.bits + " 비트", [{ n: "돌리기 (10비트)", dis: S.bits < 10, f: spin }, { n: "그만하기", f: closeMenu }], closeMenu, { one: 1, html: show(res ? res.r : ["7", "7", "7"], res && res.msg) });
    function spin() {
      if (S.bits < 10) return; S.bits -= 10; hud(); var w = [30, 26, 18, 16, 10], rol = function () { var r = Math.random() * 100, a = 0; for (var i = 0; i < 5; i++) { a += w[i]; if (r < a) return SLOT[i]; } return SLOT[0]; };
      var fin = [rol(), rol(), rol()], k = 0, iv = setInterval(function () { k++; var cur = fin.map(function (c, i) { return k > 6 + i * 4 ? c : SLOT[Math.floor(Math.random() * 5)]; }); MENU.html = show(cur, "빙글빙글…"); MENU.items[0].dis = true; drawMenu();
        if (k > 6 + 2 * 4) { clearInterval(iv); var win = 0; if (fin[0] === fin[1] && fin[1] === fin[2]) win = { "7": 300, "⭐": 100, "🌙": 60, "🔔": 40, "🍒": 30 }[fin[0]]; else if (fin.filter(function (c) { return c === "🍒"; }).length === 2) win = 10;
          S.bits += win; save(); hud(); slotMenu({ r: fin, msg: win ? "🎉 " + win + " 비트를 땄다!" : "아쉽다! 다음엔 꼭…" }); } }, 70);
    }
  }
  function prizeMenu(back) {
    var S = BYT.S, P = [["w18_0", 15, 3000], ["w19_0", 15, 3000], ["w20_0", 18, 5000]];
    menu("경품 교환소 · " + S.bits + " 비트", P.map(function (q) { var sp = SP[q[0]]; return { n: sp.n + " Lv." + q[1], s: q[2] + " 비트 · " + sp.t + " 속성", ic: q[0], dis: S.bits < q[2], f: function () { S.bits -= q[2]; var m = mk(q[0], q[1]); catchDex(q[0]); var where = W.party.length < 6 ? "파티" : "보관함"; (W.party.length < 6 ? W.party : W.box).push(m); save(); hud(); say([sp.n + josa(sp.n, "을", "를") + " 받았다! 🎁", sp.n + josa(sp.n, "은", "는") + " " + where + "에 들어갔다."], function () { prizeMenu(back); }); } }; }).concat([{ n: "그만 볼래요", f: back }]), back, { one: 1 });
  }
  /* 내부 그리기 */
  function drawInside() {
    var th = IN.th, Wp = IN.w * TS, Hp = IN.h * TS;
    var ox = Wp <= 160 ? Math.round((Wp - 160) / 2) : Math.max(0, Math.min(Wp - 160, Math.round(me.px + 8 - 80)));
    var oy = Hp <= 144 ? Math.round((Hp - 144) / 2) : Math.max(0, Math.min(Hp - 144, Math.round(me.py + 8 - 76)));
    px(0, 0, 160, 144, "#0a0814");
    for (var y = 0; y < IN.h; y++) for (var x = 0; x < IN.w; x++) inTileDraw(IN.rows[y][x], x * TS - ox, y * TS - oy, x, y, th);
    var ppl = IN.npc.slice(); ppl.forEach(function (n) { var X = (n.px != null ? n.px : n.x * TS) - ox, Y = (n.py != null ? n.py : n.y * TS) - oy;
      if (n.ghost) { g.globalAlpha = .55 + Math.sin(T / 300) * .2; g.drawImage(spriteOf("w8_0"), X, Y - 4 + Math.sin(T / 400) * 2, 16, 16); g.globalAlpha = 1; return; }
      drawPerson(X, Y - 2, n.face || n.dir || "d", walkFrame(n), n.c, n.hair, null, n.girl); if (n.trainer && !W.beaten[n.id]) { px(X + 7, Y - 8, 2, 4, "#ff4f5a"); px(X + 7, Y - 3, 2, 1, "#ff4f5a"); } });
    if (IN.b.k === "nest" && W.nest && W.nest.m) W.nest.m.forEach(function (m, i) { var X = (2 + i * 2) * TS - ox, Y = (4 + (i % 2)) * TS - oy + Math.round(Math.sin(T / 400 + i) * 1.5); g.save(); g.translate(X + 8, Y); if (Math.floor(T / 2000 + i) % 2) g.scale(-1, 1); g.drawImage(spriteOf(m.id), -7, 0, 14, 14); g.restore(); });
    var L = myLook(), fr = me.moving ? (me.step % 2 ? 1 : 2) : 0;
    if (fol.py <= me.py) drawFolAt(ox, oy);
    drawPerson(me.px - ox, me.py - oy - 2, me.dir, fr, L.top, L.hair, L.skin, W.sex === "f");
    if (fol.py > me.py) drawFolAt(ox, oy);
    drawBang(ox, oy);
    if (IN.b.k === "tower" || IN.b.k === "hq") { var cxp = me.px - ox + 8, cyp = me.py - oy + 6, rg = g.createRadialGradient(cxp, cyp, 26, cxp, cyp, 90); rg.addColorStop(0, "rgba(10,8,20,0)"); rg.addColorStop(1, "rgba(10,8,20,.75)"); g.fillStyle = rg; g.fillRect(0, 0, 160, 144); }
  }
  function inTileDraw(t, X, Y, x, y, th) {
    if (X < -16 || Y < -16 || X > 176 || Y > 160) return;
    var fl = (x + y) % 2 ? th.f1 : th.f2;
    if (t === "#") { var below = inTile(x, y + 1); px(X, Y, 16, 16, th.w); if (below !== "#") { px(X, Y + 6, 16, 10, mix(th.w, "#ffffff", .25)); px(X, Y + 6, 16, 2, th.w2); px(X, Y + 15, 16, 1, mix(th.w, "#000000", .3)); } else px(X, Y, 16, 1, mix(th.w, "#000000", .2)); return; }
    if (t === ",") { px(X, Y, 16, 16, (x + y) % 2 ? "#8ad06a" : "#7cc05c"); px(X + 3 + (x % 3), Y + 5, 1, 3, "#5aa04a"); px(X + 10, Y + 10, 1, 3, "#5aa04a"); return; }
    px(X, Y, 16, 16, fl);
    if (IN.gym && IN.gym === "g2" && t === ".") { if ((x * 3 + y) % 4 === 0) px(X, Y + 8, 16, 1, "rgba(255,210,58,.35)"); if ((x + y * 5) % 5 === 0) px(X + 8, Y, 1, 16, "rgba(255,210,58,.35)"); }
    if (IN.gym && (IN.gym === "g7" || IN.gym === "g8") && t === "." && (x * 7 + y * 3) % 5 === 0) { var tw = Math.floor(T / 400 + x + y) % 3 ? .9 : .3; px(X + (x * 5) % 12 + 2, Y + (y * 7) % 12 + 2, 1, 1, "rgba(255,255,255," + tw + ")"); }
    if (IN.gym === "g6" && t === "." && (x + y * 2) % 4 === 0) { px(X + 2, Y + 8, 8, 3, "rgba(255,255,255,.7)"); px(X + 4, Y + 6, 5, 2, "rgba(255,255,255,.7)"); }
    if (IN.gym === "g3" && t === "." && (x * 3 + y) % 4 === 0) { px(X + 4, Y + 9, 1, 3, "#4c9a3a"); px(X + 11, Y + 4, 1, 3, "#4c9a3a"); }
    if (t === "R") { px(X + 1, Y + 1, 14, 14, mix(th.w, "#ffffff", .45)); px(X + 3, Y + 3, 10, 10, mix(th.w, "#ffffff", .2)); return; }
    if (t === "M") { px(X + 1, Y + 3, 14, 12, "#c84a4a"); px(X + 2, Y + 5, 12, 1, "#e87a6a"); px(X + 2, Y + 11, 12, 1, "#e87a6a"); return; }
    if (t === "S" || t === "s") { var c1 = t === "S" ? "#c8b48a" : "#8a7a5a"; for (var i = 0; i < 4; i++) { px(X + 1, Y + i * 4, 14, 3, mix(c1, "#ffffff", i * .08)); px(X + 1, Y + i * 4 + 3, 14, 1, mix(c1, "#000000", .3)); } return; }
    if (t === "C") { px(X, Y + 2, 16, 12, "#b07a4a"); px(X, Y + 2, 16, 3, "#e0b07a"); px(X, Y + 13, 16, 1, "#6a4a2a"); return; }
    if (t === "K") { px(X + 1, Y, 14, 15, "#7a4a2a"); for (var r = 0; r < 3; r++) { px(X + 2, Y + 1 + r * 5, 12, 4, "#3a2a1a"); for (var c = 0; c < 4; c++) px(X + 2 + c * 3, Y + 2 + r * 5, 2, 3, ["#ff6a6a", "#4a8aff", "#ffd23a", "#7cd05a"][(c + r + x) % 4]); } return; }
    if (t === "P") { px(X + 1, Y + 8, 14, 7, "#8a8aa0"); px(X + 3, Y + 1, 10, 8, "#3a3a4a"); px(X + 4, Y + 2, 8, 6, Math.floor(T / 500) % 2 ? "#5ad0ff" : "#8ae0ff"); return; }
    if (t === "X") { px(X + 5, Y + 10, 6, 5, "#b0603a"); px(X + 3, Y + 2, 10, 8, "#3f9a3a"); px(X + 5, Y + 1, 6, 3, "#5cb84a"); px(X + 6, Y + 4, 2, 2, "#8ae07a"); return; }
    if (t === "T") { px(X, Y + 3, 16, 10, "#c48a4a"); px(X, Y + 3, 16, 2, "#e0b07a"); px(X + 1, Y + 13, 2, 3, "#7a4a2a"); px(X + 13, Y + 13, 2, 3, "#7a4a2a"); return; }
    if (t === "B") { px(X + 1, Y, 14, 16, "#7a4a2a"); px(X + 2, Y + 1, 12, 5, "#ffffff"); px(X + 2, Y + 6, 12, 9, "#ff8ab0"); px(X + 2, Y + 6, 12, 1, "#ffb0c8"); return; }
    if (t === "V") { px(X + 1, Y + 2, 14, 11, "#2a2a3a"); px(X + 2, Y + 3, 12, 8, ["#5ad0ff", "#ffd23a", "#7cd05a"][Math.floor(T / 700) % 3]); px(X + 5, Y + 13, 6, 2, "#4a4a5a"); return; }
    if (t === "Q") { px(X, Y + 3, 16, 10, "#c8d4e8"); px(X, Y + 3, 16, 2, "#ffffff"); if (!W.party.length) { px(X + 4, Y + 5, 8, 6, "#1a1530"); px(X + 5, Y + 6, 6, 2, "#ff4f5a"); px(X + 5, Y + 8, 6, 2, "#ffffff"); px(X + 7, Y + 7, 2, 2, "#1a1530"); } return; }
    if (t === "A") { px(X, Y + 2, 16, 12, "#3f9a3a"); px(X, Y + 2, 16, 1, "#ffffff"); px(X, Y + 13, 16, 1, "#ffffff"); if (x % 2) px(X + 15, Y + 2, 1, 12, "#ffffff"); return; }
    if (t === "F") { px(X, Y + 5, 16, 2, "#a8743a"); px(X, Y + 10, 16, 2, "#a8743a"); px(X + 2, Y + 3, 2, 11, "#c48a4a"); px(X + 12, Y + 3, 2, 11, "#c48a4a"); return; }
    if (t === "O") { px(X + 1, Y, 14, 15, "#c8304a"); px(X + 2, Y + 1, 12, 3, "#ffd23a"); px(X + 3, Y + 5, 10, 5, "#ffffff"); for (var k = 0; k < 3; k++) px(X + 4 + k * 3, Y + 6, 2, 3, ["#ff3a4a", "#ffd23a", "#3a5aff"][(k + Math.floor(T / 150) + x) % 3]); px(X + 13, Y + 4, 2, 5, "#e0e0e0"); if (Math.floor(T / 300 + x) % 2) px(X + 2, Y + 11, 12, 1, "#ffd23a"); return; }
    if (t === "D" || t === "G") inDeco(t === "D" ? (th.d || "box") : (th.g || "statue"), X, Y, x, y);
  }
  function inDeco(k, X, Y, x, y) {
    var tt = T / 1;
    if (k === "pool") { px(X, Y, 16, 16, "#3f8fff"); var w = (Math.floor(tt / 400) + x) % 4; px(X + 2 + w * 2, Y + 4, 5, 1, "#bfe8ff"); px(X + 8 - w, Y + 11, 5, 1, "#bfe8ff"); return; }
    if (k === "fount") { px(X + 2, Y + 9, 12, 6, "#8ab0e0"); px(X + 3, Y + 10, 10, 3, "#3f8fff"); var h = 3 + Math.floor(tt / 200) % 3; px(X + 7, Y + 8 - h, 2, h + 2, "#bfe8ff"); px(X + 5, Y + 7 - h, 6, 1, "#bfe8ff"); return; }
    if (k === "coil") { px(X + 4, Y + 3, 8, 12, "#5a5a6a"); for (var i = 0; i < 4; i++) px(X + 3, Y + 4 + i * 3, 10, 1, "#c8a85a"); if (Math.floor(tt / 120 + x) % 4 === 0) { px(X + 7, Y, 2, 3, "#fff6a0"); px(X + 9, Y - 2, 2, 2, "#ffd23a"); } return; }
    if (k === "rod") { px(X + 7, Y + 2, 2, 13, "#c8c8d8"); px(X + 5, Y + 13, 6, 2, "#5a5a6a"); var on = Math.floor(tt / 250) % 2; px(X + 6, Y, 4, 3, on ? "#fff6a0" : "#ffd23a"); return; }
    if (k === "bush") { px(X + 1, Y + 3, 14, 12, "#2f7a2e"); px(X + 3, Y + 2, 10, 4, "#4cb84a"); px(X + 4, Y + 6, 2, 2, "#ff8ab0"); px(X + 10, Y + 9, 2, 2, "#ffd23a"); return; }
    if (k === "tree") { px(X + 6, Y + 10, 4, 6, "#7a4a2a"); px(X + 1, Y + 1, 14, 10, "#2f7a2e"); px(X + 3, Y, 8, 4, "#4cb84a"); return; }
    if (k === "rock") { px(X + 2, Y + 5, 12, 10, "#8a5a4a"); px(X + 3, Y + 4, 9, 4, "#b07a5a"); px(X + 4, Y + 5, 3, 2, "#d0a080"); px(X + 2, Y + 14, 12, 1, "#4a2a1a"); return; }
    if (k === "pillar") { px(X + 3, Y, 10, 16, "#a0604a"); px(X + 3, Y, 10, 2, "#d08060"); px(X + 5, Y + 3, 2, 12, "#c07050"); return; }
    if (k === "lava") { px(X, Y, 16, 16, "#d03a1a"); var lw = (Math.floor(tt / 300) + x) % 3; px(X + 2 + lw * 3, Y + 5, 4, 2, "#ffb000"); px(X + 9 - lw, Y + 11, 3, 2, "#ffd23a"); return; }
    if (k === "torch") { px(X + 6, Y + 6, 4, 10, "#5a3a2a"); var f = Math.floor(tt / 120) % 3; px(X + 5, Y + 1 + f % 2, 6, 6 - f % 2, "#ff6a3a"); px(X + 6, Y + 3, 4, 3, "#ffd23a"); return; }
    if (k === "cloud") { var bob = Math.round(Math.sin(tt / 600 + x) * 1); px(X + 1, Y + 6 + bob, 14, 7, "#ffffff"); px(X + 3, Y + 3 + bob, 9, 5, "#ffffff"); px(X + 1, Y + 12 + bob, 14, 1, "#c8dcf0"); return; }
    if (k === "ring") { px(X + 4, Y + 3, 8, 9, "#f0d89a"); px(X + 5, Y + 2, 6, 11, "#f0d89a"); px(X, Y + 7, 16, 1, "#fff4c8"); px(X + 1, Y + 8, 14, 1, "#c8a85a"); px(X + 6, Y + 13, 4, 3, "#8ab0e0"); return; }
    if (k === "crystal") { var gl = Math.floor(tt / 300 + x) % 2; px(X + 5, Y + 2, 6, 12, gl ? "#8af0e8" : "#5ad0d0"); px(X + 6, Y, 4, 3, "#bff8f4"); px(X + 2, Y + 8, 4, 6, "#9a8cff"); px(X + 10, Y + 7, 4, 7, "#9a8cff"); return; }
    if (k === "candle") { px(X + 6, Y + 7, 4, 9, "#f2ece0"); var cf = Math.floor(tt / 150) % 2; px(X + 6 + cf, Y + 3, 3, 4, "#8af0ff"); px(X + 7, Y + 4, 1, 2, "#ffffff"); return; }
    if (k === "orb") { var p2 = Math.floor(tt / 400) % 2; px(X + 3, Y + 3, 10, 10, "#0a0a1a"); px(X + 4, Y + 4, 8, 8, p2 ? "#3a2a6a" : "#2a1a5a"); px(X + 5, Y + 5, 2, 2, "#8a7aff"); return; }
    if (k === "flame") { px(X + 5, Y + 11, 6, 5, "#2a2a4a"); var f2 = Math.floor(tt / 130) % 3; px(X + 5, Y + 3 + f2 % 2, 6, 8 - f2 % 2, "#3a5aff"); px(X + 6, Y + 5, 4, 4, "#8ab0ff"); return; }
    if (k === "door") { px(X, Y, 16, 16, "#8a5a2a"); px(X + 1, Y + 1, 14, 15, "#c89a3a"); px(X + 7, Y + 1, 2, 15, "#8a5a2a"); px(X + 5, Y + 8, 2, 2, "#ffd23a"); px(X + 9, Y + 8, 2, 2, "#ffd23a"); return; }
    if (k === "statue") { px(X + 4, Y + 11, 8, 5, "#8a8aa0"); px(X + 5, Y + 3, 6, 8, "#c8c8d8"); px(X + 6, Y + 1, 4, 3, "#ffd23a"); return; }
    px(X + 2, Y + 2, 12, 12, "#8a8aa0");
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
    var useHp = function (k) { partyMenu(function (i) { var m = W.party[i], s = stats(m); if (!W.bag[k] || m.hp >= s.hp) { toast("쓸 수 없어요"); return; } W.bag[k]--; m.hp = Math.min(s.hp, m.hp + ITEMS[k].hp); save(); toast(nm(m) + " HP 회복!"); bagMenu(); }, bagMenu); };
    var list = [];
    ["cap", "scap", "pot", "spot", "fpot", "candy"].forEach(function (k) { if (k !== "cap" && k !== "pot" && !W.bag[k]) return; list.push({ n: ITEMS[k].n, s: (W.bag[k] || 0) + "개 · " + itemDesc(k), f: function () {
      if (ITEMS[k].cap) { say("풀숲에서 만난 야생 바이트링에게 던지면 잡을 수 있어요. 체력이 적을수록 잘 잡혀요."); return; }
      if (ITEMS[k].hp) { useHp(k); return; }
      partyMenu(function (i) { if (!W.bag.candy) return; W.bag.candy--; closeMenu(); var m = W.party[i]; gainExp(m, ITEMS.candy.exp, function () { save(); bagMenu(); }); }, bagMenu); } }); });
    if (W.bike) list.push({ n: "🚲 자전거", s: me.bike ? "타는 중" : "내려 있음", f: function () { closeMenu(); toggleBike(); } });
    if (W.bag.ticket) list.push({ n: "🎫 별빛호 승선권", s: "번개항 ↔ 화산마을 배", f: function () { say("번개항이나 화산마을 선착장 안내원에게 보여 주면 별빛호를 탈 수 있다."); } });
    if (W.bag.lamp) list.push({ n: "🏮 반딧불 랜턴", s: "어두운 동굴에서 저절로 켜져요", f: function () { say("동굴에 들어가면 저절로 불이 켜진다."); } });
    if (W.bag.oil) list.push({ n: "🫙 반딧불 기름", s: "물결마을 동굴지기 할머니께", f: function () { say("물결마을 동굴지기 할머니가 찾던 기름 같다."); } });
    if (W.bag.gear && !W.bike) list.push({ n: "⚙️ 반짝 톱니바퀴", s: "자전거 수리점에 가져가요", f: function () { say("초록숲마을 자전거 수리점 아저씨가 찾던 부품 같다."); } });
    menu("가방", list.concat([
      { n: "🥚 알", s: (W.eggs || []).length ? W.eggs.map(function (e) { return e.left + "걸음"; }).join(", ") : "없어요", f: function () { say((W.eggs || []).length ? "걸어 다니면 알이 깨어나요. 남은 걸음: " + W.eggs.map(function (e) { return e.left; }).join(", ") : "번개항 둥지집에 두 마리를 맡기면 알을 얻을 수 있어요."); } },
      { n: "배지 " + W.badges.length + "개", s: W.badges.join(", ") || "아직 없어요" }, { n: "닫기", f: closeMenu }]), closeMenu);
  }
  function dexMenu() {
    var html = '<div class="dexg">' + DEXO.map(function (id) { var seen = W.seen.indexOf(id) >= 0, got = W.caught.indexOf(id) >= 0; return '<div class="dx' + (SP[id].legend ? ' lg' : '') + '"><canvas data-dx="' + id + '" width="16" height="16"></canvas><br>' + String(SP[id].no).padStart(2, "0") + " " + (seen ? esc(SP[id].n) : "???") + (got ? " ●" : "") + "</div>"; }).join("") + "</div>";
    menu("랜드 도감 · 만남 " + W.seen.length + " · 잡음 " + W.caught.length + " / " + DEXO.length, [{ n: "닫기", f: closeMenu }], closeMenu, { one: 1, html: html });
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
    var lv = rnd(z.lv[0], z.lv[1]), id = evolveFor(wildPick(z), lv); var m = mk(id, lv);
    held = null; me.moving = 0; ENC = { t: T, x: me.x, y: me.y, leg: 0, then: function () {
      seeDex(id); beginBattle({ wild: 1, foes: [m], n: "야생" }); BT.intro = 1;
      say(["앗! 야생 " + SP[id].n + josa(SP[id].n, "이", "가") + " 튀어나왔다!", "가랏, " + nm(W.party[BT.me]) + "!"]); } };
  }
  function startLegend(L) {
    var id = legSp(LEGS.indexOf(L)), m = mk(id, L.lv); seeDex(id);
    beginBattle({ wild: 1, foes: [m], n: "전설" }); BT.leg = L.id;
    say(["전설의 바이트링 " + SP[id].n + josa(SP[id].n, "이", "가") + " 앞을 막아섰다!", "가랏, " + nm(W.party[BT.me]) + "!"]);
  }
  function startTrainer(tr, id) {
    var foes = tr.team.map(function (t) { return mkE(typeof t[0] === "number" ? W_(t[0]) : t[0], t[1]); }); foes.forEach(function (f) { seeDex(f.id); });
    beginBattle({ wild: 0, foes: foes, n: tr.n, tr: tr, tid: id });
    say([tr.title ? "'" + tr.title + "' " + tr.n + josa(tr.n, "이가", "가") + " 싸움을 걸어왔다!" : tr.n + josa(tr.n, "이", "가") + " 승부를 걸어왔다!", tr.n + josa(tr.n, "은", "는") + " " + SP[foes[0].id].n + josa(SP[foes[0].id].n, "을", "를") + " 내보냈다!", "가랏, " + nm(W.party[BT.me]) + "!"]);
  }
  function hqStep(i) { var E = HQ[i]; startTrainer({ n: E.n, team: E.team, bits: 150 + i * 120, win: E.win, hq: i }, "hq" + i); }
  function leagueStep(i) { var E = LEAGUE[i]; if (i === 0) say(E.n + ": " + E.hi, function () { go(); }); else go(); function go() { var sp2 = E.n.lastIndexOf(" "); startTrainer({ n: E.n.slice(sp2 + 1), title: E.n.slice(0, sp2), team: E.team, bits: 500 + i * 250, win: E.win, league: i }, "lg" + i); } }
  /* 라이벌 루나: 내 시작 계열 다음 계열을 고름 */
  var OILP = null;
  function oilPos() { if (OILP) return OILP; for (var r = 0; r < 8 && !OILP; r++) for (var dy = -r; dy <= r && !OILP; dy++) for (var dx = -r; dx <= r && !OILP; dx++) { var x = 27 + dx, y = 65 + dy; if (MAP[y] && ".,".indexOf(MAP[y][x]) >= 0 && !solid(x, y)) OILP = [x, y]; } return OILP || (OILP = [27, 65]); }
  function lightR() { var e = W.party.some(function (m) { return SP[m.id].t === "번개" && m.hp > 0; }); return W.bag.lamp ? (e ? 78 : 66) : e ? 30 : 13; }
  function drawDark(ox, oy) {
    var z = zoneAt(me.x, me.y); if (!z || !z.r || !z.r.cave) return;
    var cx = me.px + 8 - ox, cy = me.py + 8 - oy, r = lightR() + Math.sin(T / 300) * (W.bag.lamp ? 1.5 : .8);
    var gr = g.createRadialGradient(cx, cy, r * .55, cx, cy, r); gr.addColorStop(0, "rgba(4,3,12,0)"); gr.addColorStop(1, "rgba(4,3,12,.97)");
    g.fillStyle = gr; g.fillRect(0, 0, 160, 144);
    if (W.bag.lamp) { g.fillStyle = "rgba(255,200,90,.07)"; g.beginPath(); g.arc(cx, cy, r * .6, 0, 6.283); g.fill(); }
    else if (r > 20) { g.fillStyle = "rgba(255,230,90,.06)"; g.beginPath(); g.arc(cx, cy, r * .5, 0, 6.283); g.fill(); }
  }
  var WEPOCH = 2; /* 올리면 모든 계정의 월드 진행을 처음(남/여 고르기)부터 다시 시작 */
  var RV = null, GEAR = { x: 6, y: 46 };
  function toggleBike() { if (!W.bike) return; if (IN) { toast("건물 안에서는 탈 수 없어요"); return; } if (me.surf) { toast("물 위에서는 탈 수 없어요"); return; } me.bike = me.bike ? 0 : 1; toast(me.bike ? "🚲 자전거에 탔어요!" : "자전거에서 내렸어요"); hud(); }
  /* ---------- 이벤트 연출: "!" 표시 후 걸어오기/걸어가기 ---------- */
  var CUT = null, OPP = { u: "d", d: "u", l: "r", r: "l" };
  function cutStart(obj, steps, bangOn, then) { if (obj.px == null) { obj.px = obj.x * TS; obj.py = obj.y * TS; } held = null; CUT = { o: obj, st: steps || [], i: 0, mv: 0, bang: bangOn, bangT: bangOn ? T + 750 : T, then: then }; }
  function cutTick(dt) {
    var C = CUT, o = C.o; if (T < C.bangT) return;
    if (!C.mv) { if (C.i >= C.st.length) { CUT = null; o.walking = 0; if (C.then) C.then(); return; } var d = C.st[C.i++]; o.dir = o.face = d; o.stepN = (o.stepN || 0) + 1; o.x += DV[d][0]; o.y += DV[d][1]; C.mv = 1; o.walking = 1; }
    var tx = o.x * TS, ty = o.y * TS, sp = dt * .075; o.anim = (o.anim || 0) + dt / 260;
    o.px += Math.sign(tx - o.px) * Math.min(sp, Math.abs(tx - o.px)); o.py += Math.sign(ty - o.py) * Math.min(sp, Math.abs(ty - o.py));
    if (o.px === tx && o.py === ty) C.mv = 0;
  }
  function walkFrame(o) { return o.walking ? ((o.stepN || 0) % 2 ? 1 : 2) : 0; }
  function drawBang(ox, oy) { if (!CUT || T >= CUT.bangT || !CUT.bang) return; var b = CUT.bang, X = (b.px != null ? b.px : b.x * TS) - ox, Y = (b.py != null ? b.py : b.y * TS) - oy - 16, pop = Math.min(1, (T - (CUT.bangT - 750)) / 120);
    px(X + 4, Y + 1 + (1 - pop) * 4, 8, 11 * pop, "#1a1530"); px(X + 5, Y + 2 + (1 - pop) * 4, 6, 9 * pop, "#ffffff"); if (pop >= 1) { px(X + 7, Y + 3, 2, 4, "#ff3a4a"); px(X + 7, Y + 8, 2, 2, "#ff3a4a"); } }
  /* 비어 있는 칸으로만 최대 n칸 걷는 길 */
  function freeRun(x, y, d, n) { var out = []; for (var k = 1; k <= n; k++) { var X = x + DV[d][0] * k, Y = y + DV[d][1] * k; if (solid(X, Y) || !MAP[Y] || MAP[Y][X] === "W" || (X === me.x && Y === me.y)) break; out.push(d); } return out; }
  var RIVAL = [
    { r: [8, 77, 20, 80], need: 0, lv: [5], lines: [], hi: ["잠깐! 너도 바이트링 받았구나?", "나는 루나. 오늘부터 네 라이벌이야! 누가 먼저 챔피언이 되나 겨뤄 보자!"], win: "칫, 첫판은 네가 이겼네. 다음엔 안 져!" },
    { r: [36, 55, 54, 63], need: 2, lv: [14, 15, 17], lines: [11, 9], hi: ["또 만났네! 배지 두 개? 나도 두 개야.", "실력이 얼마나 늘었나 볼까!"], win: "으윽… 숲에서 수련 좀 더 하고 올게!" },
    { r: [75, 80, 88, 91], need: 4, lv: [27, 27, 28, 30], lines: [11, 9, 4], hi: ["바다를 건너왔구나! 나도 방금 도착했어.", "화산보다 뜨거운 승부 한판!"], win: "졌다! 그래도 다음 체육관은 내가 먼저 깰 거야!" },
    { r: [60, 10, 70, 24], need: 7, lv: [37, 38, 38, 39, 41], lines: [11, 9, 4, 16], hi: ["여기까지 왔구나. 배지 일곱 개… 나도 마찬가지야.", "이번엔 진심으로 간다!"], win: "…강해졌구나. 별빛고원에서 기다릴게." },
    { r: null, need: 8, lv: [48, 49, 49, 50, 50, 52], lines: [11, 9, 4, 16, 6], hi: ["기다리고 있었어!", "리그에 들어가기 전에, 마지막으로 나랑 붙자. 이긴 쪽이 챔피언에 도전하는 거야!"], win: "…네가 이겼어. 가서 챔피언이 돼. 진심으로 응원할게!" }
  ];
  function rivalTeam(k) {
    var E = RIVAL[k], st = W_(W.rivalLi != null ? W.rivalLi : ((W.startLi != null ? W.startLi : SP[W.party[0].id].li) + 1) % 9), team = [];
    E.lines.forEach(function (li, i) { team.push([W_(li), E.lv[i]]); }); team.push([st, E.lv[E.lv.length - 1]]); return team;
  }
  function rivalCheck() {
    if (!W.party.length) return false;
    W.rv = W.rv || {};
    for (var k = 0; k < 4; k++) { var E = RIVAL[k]; if (W.rv["r" + (k + 1)] || W.badges.length < E.need) continue; if (me.x >= E.r[0] && me.x <= E.r[2] && me.y >= E.r[1] && me.y <= E.r[3]) { held = null; rivalStart(k); return true; } }
    return false;
  }
  function rivalStart(k) {
    var E = RIVAL[k], dirs = [me.dir, "u", "d", "l", "r"], best = null;
    dirs.forEach(function (d) { if (best && best.n >= 4) return; var run = freeRun(me.x, me.y, d, 5); if (run.length >= 1 && (!best || run.length > best.n)) best = { d: d, n: run.length }; });
    if (!best) best = { d: "r", n: 1 };
    var dist = Math.min(4, best.n); me.dir = best.d; RV = { x: me.x + DV[best.d][0] * dist, y: me.y + DV[best.d][1] * dist, dir: OPP[best.d] };
    var steps = []; for (var q = 1; q < dist; q++) steps.push(OPP[best.d]);
    cutStart(RV, steps, me, function () { RV.dir = OPP[best.d]; say(E.hi.map(function (l) { return "라이벌 루나: " + l; }), function () { startTrainer({ n: "루나", title: "라이벌", team: rivalTeam(k), bits: 200 + k * 300, win: E.win, rival: k + 1 }, "rival" + k); }); });
  }
  function flyMenu() {
    if (IN) { toast("건물 안에서는 날 수 없어요"); return; }
    if (!W.fly) { toast("아직 하늘날기를 배우지 않았어요"); return; }
    var f = flyer(); if (!f) { say("비행 속성 바이트링이 파티에 있어야 하늘날기를 할 수 있어요."); return; }
    menu(nm(f) + josa(nm(f), "을", "를") + " 타고 어디로 날아갈까요?", TOWNS.filter(function (t) { return W.vis.indexOf(t.id) >= 0; }).map(function (t) { return { n: t.n, f: function () { closeMenu(); flyTo(t); } }; }).concat([{ n: "그만두기", f: closeMenu }]), closeMenu);
  }
  function flyTo(t) { me.surf = 0; me.bike = 0; var hb = BLD.filter(function (b) { return b.k === "heal" && b.town === t.id; })[0]; me.x = hb ? hb.door[0] : t.cx; me.y = hb ? hb.door[1] + 1 : t.cy; me.px = me.x * TS; me.py = me.y * TS; me.dir = "d"; folReset(); me.flyT = T; lastArea = ""; arriveQuiet(); toast("휘익! " + t.n + "에 도착!"); save(); }
  function arriveQuiet() { var z = zoneAt(me.x, me.y); lastArea = z ? z.n : ""; ui.wArea.textContent = lastArea; }
  function beginBattle(o) {
    var li = lead(); if (li < 0) { W.party.forEach(function (m) { m.hp = stats(m).hp; m.ppu = {}; }); li = 0; }
    BT = { wild: o.wild, foes: o.foes, fi: 0, me: li, n: o.n, tr: o.tr, tid: o.tid, t0: T, fx: null, buf: { me: 0, foe: 0 }, catchA: null, used: [li] };
    closeMenu(); held = null; boxes();
  }
  function foe() { return BT.foes[BT.fi]; }
  /* 체력바: 실제 HP를 향해 천천히 따라가는 표시값 */
  function shown(k, mon) { BT.sh = BT.sh || {}; if (BT.sh[k + "u"] !== mon.uid) { BT.sh[k + "u"] = mon.uid; BT.sh[k] = Math.max(0, mon.hp); } return BT.sh[k]; }
  function hpTick(dt) {
    if (!BT || !BT.sh) return;
    [["f", foe(), "bF"], ["m", mine(), "bM"]].forEach(function (q) {
      var k = q[0], mon = q[1]; if (!mon || BT.sh[k + "u"] !== mon.uid) return; var mx = stats(mon).hp, cur = BT.sh[k], tg = Math.max(0, mon.hp); if (cur === tg) return;
      var st = Math.max(mx * dt / 900, dt / 40); cur = cur > tg ? Math.max(tg, cur - st) : Math.min(tg, cur + st); BT.sh[k] = cur;
      var el = document.getElementById(q[2]); if (el) { var pc = Math.max(0, cur / mx * 100); el.style.width = pc + "%"; el.className = pc < 25 ? "low" : pc < 50 ? "mid" : ""; }
      if (k === "m") { var tx = document.getElementById("hM"); if (tx) tx.textContent = "HP " + Math.round(cur) + " / " + mx; }
    });
  }
  function mine() { return W.party[BT.me]; }
  function boxes() {
    if (!BT) { ui.wFoe.hidden = ui.wMe.hidden = true; return; }
    var f = foe(), m = mine(), fs = stats(f), ms = stats(m);
    var bar = function (h, mx, id) { var p = Math.max(0, h / mx * 100); return '<div class="hp"><i id="' + id + '" class="' + (p < 25 ? "low" : p < 50 ? "mid" : "") + '" style="width:' + p + '%"></i></div>'; };
    var shF = shown("f", f), shM = shown("m", m);
    ui.wFoe.hidden = false; ui.wMe.hidden = false;
    ui.wFoe.innerHTML = "<b>" + esc(nm(f)) + "</b> <small>Lv." + f.lv + " · " + SP[f.id].t + (BT.wild && W.caught.indexOf(f.id) >= 0 ? " · ●" : "") + "</small>" + bar(shF, fs.hp, "bF");
    ui.wMe.innerHTML = "<b>" + esc(nm(m)) + "</b> <small>Lv." + m.lv + "</small>" + bar(shM, ms.hp, "bM") + "<small id=\"hM\">HP " + Math.round(Math.max(0, shM)) + " / " + ms.hp + "</small>" + '<div class="xpr"><span>EXP</span><div class="xp"><i style="width:' + Math.min(100, m.exp / needExp(m.lv) * 100) + '%"></i></div><small>' + m.exp + "/" + needExp(m.lv) + "</small></div>";
  }
  function battleMenu() {
    if (!BT || Q.length) return;
    if (BT.link) { lkMenu(); return; }
    menu(nm(mine()) + josa(nm(mine()), "은", "는") + " 무엇을 할까?", [
      { n: "싸우기", f: fightMenu }, { n: "가방", f: bBag }, { n: "바이트링", f: function () { partyMenu(function (i) { bSwitch(i, false); }, battleMenu); } }, { n: BT.wild ? "도망치기" : "도망 못 감", dis: !BT.wild, f: bRun }
    ], null);
  }
  function fightMenu() {
    var mv = movesOf(mine());
    var me0 = mine(), link = !!BT.link, items = mv.map(function (m) { var left = ppLeft(me0, m), mx = ppMax(m); return { n: m.n, s: (m.buff ? "공격력 올리기" : "위력 " + m.p + (m.t ? " · " + m.t : "")) + (link ? "" : " · 남은 " + Math.max(0, left) + "/" + mx), dis: !link && left <= 0, f: function () { if (BT.link) { lkChoose({ k: "mv", i: mv.indexOf(m) }); return; } closeMenu(); turn({ k: "mv", mv: m }); } }; });
    if (!link && items.every(function (it) { return it.dis; })) items.unshift({ n: "몸부림", s: "기술을 다 써서 힘껏 버둥거린다 · 위력 30", f: function () { closeMenu(); turn({ k: "mv", mv: STRUGGLE }); } });
    menu("기술을 고르세요", items.concat([{ n: "돌아가기", f: battleMenu }]), battleMenu);
  }
  var ITEMS = { cap: { n: "바이트캡슐", cap: 1 }, scap: { n: "슈퍼캡슐", cap: 1 }, pot: { n: "회복약", hp: 30 }, spot: { n: "고급 회복약", hp: 80 }, fpot: { n: "만능 회복약", hp: 99999 }, candy: { n: "경험치 사탕", exp: 250 } };
  function itemDesc(k) { var I = ITEMS[k]; return I.cap ? (k === "scap" ? "잡는 확률 1.8배" : "야생 바이트링을 잡아요") : I.hp ? (I.hp > 9999 ? "HP 모두 회복" : "HP +" + I.hp) : "경험치 +" + I.exp; }
  function bBag() {
    var items = [];
    ["cap", "scap"].forEach(function (k) { if (BT.wild && (k === "cap" || W.bag[k])) items.push({ n: ITEMS[k].n, s: (W.bag[k] || 0) + "개", dis: !W.bag[k], f: function () { closeMenu(); turn({ k: "cap", kind: k }); } }); });
    ["pot", "spot", "fpot"].forEach(function (k) { if (k !== "pot" && !W.bag[k]) return; items.push({ n: ITEMS[k].n + " (" + itemDesc(k) + ")", s: (W.bag[k] || 0) + "개", dis: !W.bag[k], f: function () { partyMenu(function (i) { var m = W.party[i], s = stats(m); if (m.hp <= 0 || m.hp >= s.hp) { toast("쓸 수 없어요"); return; } closeMenu(); turn({ k: "pot", i: i, it: k }); }, bBag); } }); });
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
    var a = side === "me" ? mine() : foe(), d = side === "me" ? foe() : mine(), lines = [nm(a) + "의 " + mv.n + "!"]; usePP(a, mv);
    if (mv.buff) { if (BT.buf[side] >= 3) lines.push("더 이상 오르지 않는다!"); else { BT.buf[side]++; lines.push(nm(a) + "의 공격력이 올라갔다!"); } BT.fx = { k: "buff", side: side, t: T }; say(lines, done); return; }
    if (Math.random() < .05) { lines.push("하지만 빗나갔다!"); say(lines, done); return; }
    var r = dmg(a, d, mv, BT.buf[side], 0), big = (mv.p || 0) >= 80, hitAt = big ? 760 : 480;
    var F = BT.fx = { k: "atk", side: side, t: T, ty: mv.t, big: big, n: r.n, crit: r.crit, at: hitAt }; BT.lock = T + hitAt + 900;
    setTimeout(function () { if (!BT || BT.fx !== F) return; d.hp = Math.max(0, d.hp - r.n); F.hit = 1; }, hitAt);
    say(lines, function () { if (!F.hit) d.hp = Math.max(0, d.hp - r.n), F.hit = 1; var L = []; if (r.crit) L.push("급소에 맞았다!"); if (L.length) say(L, done); else done(); });
  }
  function foeAct(done) {
    var f = foe(); if (f.hp <= 0) { done(); return; }
    var mv = movesOf(f).filter(function (q) { return ppLeft(f, q) > 0; }); if (!mv.length) mv = [STRUGGLE]; var pickM = BT.wild ? pick(mv) : mv.reduce(function (b, m) { return (m.p || 0) > (b.p || 0) ? m : b; }, mv[0]);
    if (!BT.wild && Math.random() < .25) pickM = pick(mv);
    act("foe", pickM, done);
  }
  function turn(c) {
    if (c.k === "cap") { throwCap(c.kind); return; }
    if (c.k === "pot") { var m = W.party[c.i], s = stats(m), it = c.it || "pot"; W.bag[it] = Math.max(0, (W.bag[it] || 0) - 1); m.hp = Math.min(s.hp, m.hp + ITEMS[it].hp); boxes(); say(nm(m) + "의 HP가 회복됐다!", function () { foeAct(afterRound); }); return; }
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
    if (m.lv >= MAXLV) { m.exp = 0; boxes(); say(nm(m) + josa(nm(m), "은", "는") + " 이미 최고 레벨이다!", after); return; }
    while (m.exp >= needExp(m.lv) && m.lv < MAXLV) { var before = stats(m); m.exp -= needExp(m.lv); m.lv++; var aft = stats(m); m.hp += aft.hp - before.hp; L.push(nm(m) + josa(nm(m), "은", "는") + " 레벨 " + m.lv + josa(String(m.lv), "이", "가") + " 되었다!"); if (m.lv === 8) L.push("기합 넣기를 배웠다!"); if (m.lv === 18) L.push(TMV[SP[m.id].t][1] + josa(TMV[SP[m.id].t][1], "을", "를") + " 배웠다!"); }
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
        if (tr.surf && !W.surf) { W.surf = 1; L.push("물결타기를 배웠다! 물 속성 바이트링이 있으면 물 위를 건널 수 있어요. 🌊"); }
        if (tr.fly && !W.fly) { W.fly = 1; L.push("하늘날기를 배웠다! 비행 속성 바이트링이 있으면 위쪽 '날기' 버튼으로 가 본 마을에 날아갈 수 있어요. 🕊"); }
        if (tr.rival) { W.rv = W.rv || {}; W.rv["r" + (tr.rival)] = 1; if (RV) RV.leave = 1; }
        if (tr.tower) { W.bag.flute = 1; L.push("유령이 빛이 되어 하늘로 올라갔다…", "탑지기 할아버지: 오오, 유령을 달래 주었구나! 이 '깨움 피리'를 가져가렴. 아무리 깊이 잠든 녀석도 벌떡 일어나지.", "깨움 피리를 받았다! 🎶"); }
        if (tr.hqBoss) { W.hq = 1; L.push("검은버그단이 아지트에서 도망쳤다! 돌담도시에 평화가 돌아왔다.", "이제 화성 체육관 관장 우람이 돌아왔대요!"); }
        if (tr.league !== undefined) { var nx = tr.league + 1; if (nx < LEAGUE.length) { say(L, function () { endBattle(); say(["다음 방으로 걸어갔다…", LEAGUE[nx].n + ": " + LEAGUE[nx].hi], function () { leagueStep(nx); }); }); return; }
          W.champ = (W.champ || 0) + 1; L.push("🏆 명예의 전당에 이름이 올랐다! 별빛고원의 챔피언이 되었다!"); }
        say(L, endBattle);
      }); });
    });
  }
  function meDown() {
    say(nm(mine()) + josa(nm(mine()), "은", "는") + " 지쳐 쓰러졌다!", function () {
      if (lead() < 0) {
        say(["싸울 수 있는 바이트링이 없다…", "급히 마지막으로 들른 바이트링센터로 돌아갔다."], function () { var S = BYT.S; var lost = Math.floor(S.bits * .1); S.bits -= lost; W.party.forEach(function (m) { m.hp = stats(m).hp; m.ppu = {}; }); me.surf = 0; me.bike = 0; IN = null; RV = null; me.x = W.heal[0]; me.y = W.heal[1]; me.px = me.x * TS; me.py = me.y * TS; me.dir = "d"; folReset(); endBattle(); arriveQuiet(); if (lost) toast(lost + " 비트를 잃었어요"); });
        return;
      }
      partyMenu(function (i) { bSwitch(i, true); }, null);
      MENU.title = "다음 바이트링을 고르세요"; MENU.back = null; drawMenu();
    });
  }
  function throwCap(kind) {
    kind = kind || "cap"; W.bag[kind] = Math.max(0, (W.bag[kind] || 0) - 1); var f = foe(), s = stats(f);
    var ch = Math.max(.06, Math.min(.97, (1 - (f.hp / s.hp) * .78) * (1 - f.lv / 90) * (SP[f.id].legend ? .22 : SP[f.id].max === 1 ? .55 : 1) * (kind === "scap" ? 1.8 : 1)));
    var shakes = 0; for (var i = 0; i < 3; i++) if (Math.random() < Math.pow(ch, 1 / 3)) shakes++; else break;
    var ok = shakes === 3; BT.catchA = { t: T, shakes: shakes, ok: ok };
    say((kind === "scap" ? "슈퍼캡슐" : "바이트캡슐") + "을 던졌다!", function () {
      setTimeout(function () {
        if (!BT) return;
        if (ok) {
          var m = foe(); m.exp = 0; catchDex(m.id); if (BT.leg) { W.leg = W.leg || {}; W.leg[BT.leg] = "caught"; } var where = W.party.length < 6 ? "파티" : "보관함"; if (W.party.length < 6) W.party.push(m); else W.box.push(m);
          say(["좋았어! " + SP[m.id].n + josa(SP[m.id].n, "을", "를") + " 잡았다!", SP[m.id].n + josa(SP[m.id].n, "은", "는") + " " + where + "에 들어갔다."], endBattle);
        } else { BT.catchA = null; say(pick(["아앗! 캡슐에서 튀어나왔다!", "아깝다! 거의 잡았는데!", "캡슐이 열려 버렸다!"]), function () { foeAct(afterRound); }); }
      }, 400 + shakes * 650);
    });
  }
  function rivalLeave() { var o = RV; if (!o) return; var d = OPP[o.dir] || "u", run = freeRun(o.x, o.y, d, 6); if (run.length < 2) ["u", "d", "l", "r"].forEach(function (q) { var r2 = freeRun(o.x, o.y, q, 6); if (r2.length > run.length) run = r2; }); if (!run.length) { RV = null; return; } cutStart(o, run, null, function () { RV = null; }); }
  function endBattle() { if (BT && BT.wob) { W.wob = 1; toast("길이 열렸어요!"); } if (BT && BT.snore) { W.snore = 1; toast("길이 열렸어요!"); } BT = null; boxes(); closeMenu(); save(); hud(); if (RV && RV.leave) setTimeout(rivalLeave, 200); }
  function seeDex(id) { if (W.seen.indexOf(id) < 0) W.seen.push(id); }
  function catchDex(id) { seeDex(id); if (W.caught.indexOf(id) < 0) W.caught.push(id); }

  /* ---------- 그리기 ---------- */
  function px(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }
  var BP = { meadow: ["#7cd05a", "#5cb03a", "#3f9a3a", "#2f7a2e", "#4fb84a"], forest: ["#5cb84a", "#46a03a", "#2f7a2e", "#1f5a22", "#3f9a3a"], rock: ["#c8b08a", "#b09a74", "#8a7a6a", "#6a5a4a", "#a09080"],
    beach: ["#f0dca0", "#e0c888", "#5cb84a", "#3f9a3a", "#7cd05a"], sea: ["#f0dca0", "#e0c888", "#5cb84a", "#3f9a3a", "#7cd05a"], volcano: ["#8a5a4a", "#7a4a3a", "#5a3a2a", "#3a2a1a", "#7a5a3a"],
    cloud: ["#e8f4ff", "#c8dcf0", "#ffffff", "#b8cce8", "#f8fbff"], night: ["#5a6a9a", "#4a5a8a", "#2a3a6a", "#1a2450", "#3a4a7a"], cave: ["#8a8a9a", "#7a7a8a", "#5a5a6a", "#3a3a4a", "#6a6a7a"] };
  /* 타일 그림(사용자 제공 16×16, world-art/tiles.png 한 줄 아틀라스). 없으면 코드 그림 */
  var ART = { ok: 0, img: new Image() }; ART.img.onload = function () { ART.ok = 1; }; ART.img.src = "world-art/tiles.png?v=1";
  var GREEN = { meadow: 1, forest: 1, beach: 1, sea: 1 };
  function at(i, X, Y) { g.drawImage(ART.img, i * 16, 0, 16, 16, X, Y, 16, 16); }
  function artTile(t, X, Y, tx, ty, alt) {
    var b = biome(tx, ty), gr = [0, 0, 1, 2, 3][alt];
    if (t === "W") { var f = Math.floor(T / 600) % 4; at((b === "sea" ? 20 : 16) + f, X, Y); return 1; }
    if (t === "B") { at(29, X, Y); return 1; }
    if (b === "cave") {
      if (t === "T" || t === "P") { at(34 + (tx + ty) % 2, X, Y); return 1; }
      if (t === "." || t === "=" || t === ",") { at(30 + (tx * 3 + ty) % 4, X, Y); return 1; }
      if (t === "R") { at(30, X, Y); at(36, X, Y); return 1; }
      return 0;
    }
    if (!GREEN[b]) return 0;
    if (t === "=") { at(15, X, Y); return 1; }
    if (t === ".") { at(gr, X, Y); return 1; }
    if (t === ",") { at(7 + (tx * 5 + ty * 3) % 8, X, Y); return 1; }
    if (t === "F") { at(4 + alt % 3, X, Y); return 1; }
    if (t === "T") { at(gr, X, Y); at(24, X, Y); return 1; }
    if (t === "P") { at(gr, X, Y); at(25, X, Y); return 1; }
    if (t === "R") { at(gr, X, Y); at(26, X, Y); return 1; }
    if (t === "S") { at(gr, X, Y); at(27, X, Y); return 1; }
    if (t === "#") { at(gr, X, Y); at(28, X, Y); return 1; }
    return 0;
  }
  function tile(t, X, Y, tx, ty) {
    var alt = (tx * 7 + ty * 13) % 5, P = BP[biome(tx, ty)] || BP.meadow;
    if (ART.ok && artTile(t, X, Y, tx, ty, alt)) return;
    if ((t === "T" || t === "P") && biome(tx, ty) === "cave") { px(X, Y, 16, 16, "#3a3442"); px(X + 1, Y + 1, 14, 6, "#4e4658"); px(X + 2 + alt, Y + 9, 6, 4, "#2a2432"); px(X + 3, Y + 2, 4, 2, "#6a6278"); return; }
    if (t === "T" || t === "P") { px(X, Y, 16, 16, P[0]); var c1 = t === "P" ? P[3] : P[2], c2 = t === "P" ? mix(P[3], "#000000", .25) : P[3];
      if (t === "P") { px(X + 7, Y + 1, 2, 2, c1); px(X + 5, Y + 3, 6, 3, c1); px(X + 3, Y + 6, 10, 3, c1); px(X + 2, Y + 9, 12, 3, c2); px(X + 7, Y + 12, 2, 3, "#5a3a2a"); return; }
      px(X + 2, Y + 1, 12, 10, c2); px(X + 3, Y + 2, 6, 4, c1); px(X + 1, Y + 4, 14, 5, c2); px(X + 6, Y + 10, 4, 5, biome(tx, ty) === "cloud" ? "#a0b0c8" : "#7a4a2a"); px(X + 4, Y + 2, 2, 2, P[4]); return; }
    if (t === "W") { px(X, Y, 16, 16, biome(tx, ty) === "volcano" ? "#2a6ad0" : "#2f8fe6"); var w = (Math.floor(T / 400) + tx + ty) % 4; px(X + 2 + w * 2, Y + 4, 5, 1, "#8ad0ff"); px(X + 8 - w, Y + 11, 5, 1, "#8ad0ff"); return; }
    if (t === "B") { px(X, Y, 16, 16, "#2f8fe6"); px(X + 1, Y, 14, 16, "#b07a4a"); for (var b = 0; b < 16; b += 4) px(X + 1, Y + b, 14, 1, "#8a5a32"); return; }
    if (t === "L") { px(X, Y, 16, 16, "#d03a1a"); var lw = (Math.floor(T / 300) + tx) % 3; px(X + 2 + lw * 3, Y + 5, 4, 2, "#ffb000"); px(X + 9 - lw, Y + 11, 3, 2, "#ffd23a"); return; }
    if (t === "=") { var pc = biome(tx, ty) === "cloud" ? "#ffffff" : biome(tx, ty) === "night" ? "#8a8ab0" : biome(tx, ty) === "volcano" ? "#a87a5a" : biome(tx, ty) === "cave" ? "#a8a8b0" : "#e8c98a"; px(X, Y, 16, 16, pc); if (alt === 1) px(X + 4, Y + 6, 2, 2, mix(pc, "#000000", .12)); if (alt === 3) px(X + 10, Y + 11, 2, 1, mix(pc, "#000000", .12)); return; }
    var near = (MAP[ty + 1] && MAP[ty + 1][tx] === "W") || (MAP[ty - 1] && MAP[ty - 1][tx] === "W") || MAP[ty][tx + 1] === "W" || MAP[ty][tx - 1] === "W";
    px(X, Y, 16, 16, near && biome(tx, ty) !== "cloud" ? "#f0dca0" : P[0]); if (alt === 0) { px(X + 3, Y + 4, 1, 2, P[1]); px(X + 11, Y + 10, 1, 2, P[1]); }
    if (t === ",") { var sw = (me.x === tx && me.y === ty) ? 1 : 0, g1 = biome(tx, ty) === "night" ? "#3a8a6a" : biome(tx, ty) === "volcano" ? "#6a8a2a" : "#2f9a2a", g2 = mix(g1, "#ffffff", .2); for (var i = 0; i < 4; i++) { var gx = X + 1 + i * 4, gy = Y + 3 + (i % 2) * 6; px(gx, gy + 3, 3, 4, g1); px(gx + 1 - sw, gy, 1, 4, g2); px(gx, gy + 2, 1, 2, g2); px(gx + 2, gy + 1, 1, 3, g2); } return; }
    if (t === "F") { var cs = biome(tx, ty) === "cloud" ? ["#ffffff", "#bfe0ff", "#ffd6f2", "#fff6a0"] : ["#ff6a8a", "#ffd23a", "#ffffff", "#ff9ad5"]; px(X + 3, Y + 4, 3, 3, cs[alt % 4]); px(X + 4, Y + 5, 1, 1, "#ffb000"); px(X + 10, Y + 10, 3, 3, cs[(alt + 1) % 4]); px(X + 11, Y + 11, 1, 1, "#ffb000"); return; }
    if (t === "R") { px(X + 2, Y + 5, 12, 9, "#6a6a7a"); px(X + 3, Y + 4, 9, 4, "#9a9aaa"); px(X + 4, Y + 5, 3, 2, "#c8c8d8"); px(X + 2, Y + 13, 12, 1, "#3a3a4a"); return; }
    if (t === "#") { px(X, Y + 6, 16, 2, "#a8743a"); px(X, Y + 11, 16, 2, "#a8743a"); px(X + 2, Y + 4, 2, 11, "#c48a4a"); px(X + 12, Y + 4, 2, 11, "#c48a4a"); return; }
    if (t === "G") { if (W.badges.length >= (GATE[tx + "," + ty] || 0)) return; px(X, Y + 5, 16, 3, "#ff4f5a"); px(X, Y + 10, 16, 3, "#ffffff"); px(X + 1, Y + 3, 2, 12, "#5a3a2a"); px(X + 13, Y + 3, 2, 12, "#5a3a2a"); return; }
    if (t === "Z") { if (W.snore) return; if (SNORE && Math.abs(tx - SNORE.x) + Math.abs(ty - SNORE.y) <= 1) return; px(X + 2, Y + 6, 12, 8, "#5a7a8a"); px(X + 3, Y + 5, 10, 2, "#7a9aaa"); return; }
    if (t === "Y") { if (W.wob) return; if (WOB && tx === WOB.x && ty === WOB.y) { var wid = DEXO.filter(function (q) { return SP[q].n === "나무척이"; })[0]; g.drawImage(spriteOf(wid), X, Y + Math.round(Math.sin(T / 700)), 16, 16); return; } px(X + 2, Y + 4, 12, 10, "#3f8a3a"); px(X + 4, Y + 3, 8, 3, "#5cb84a"); px(X + 3, Y + 13, 10, 1, "#2a5a22"); return; }
    if (t === "S") { px(X + 7, Y + 8, 2, 7, "#7a4a2a"); px(X + 2, Y + 2, 12, 8, "#c48a4a"); px(X + 3, Y + 3, 10, 6, "#e8c98a"); px(X + 4, Y + 5, 8, 1, "#7a4a2a"); return; }
  }
  var ROOF = { tower: ["#6a5aa8", "#3a2a6a"], hq: ["#2a2a3a", "#ff4f5a"], heal: ["#ff6a9a", "#d04a7a"], shop: ["#4a8aff", "#2a5ad0"], home: ["#ff8a3d", "#d0602a"], lab: ["#e8f0f8", "#7a90b0"], nest: ["#ffd88a", "#c89a3a"], casino: ["#c8304a", "#ffd23a"], house: ["#7ac0a0", "#4a907a"], dept: ["#ff9a3a", "#d06a1a"], gym: ["#8a5cff", "#5a3ad0"], league: ["#ffc93a", "#d09a1a"] };
  function drawBld(b, ox, oy) {
    var X = b.x * TS - ox, Y = b.y * TS - oy, w = b.w * TS, h = b.h * TS, R = ROOF[b.k];
    px(X, Y + h * .45, w, h * .55, "#fff4dc"); px(X, Y + h - 2, w, 2, "#c8b48a");
    px(X - 2, Y, w + 4, h * .5, R[0]); px(X - 2, Y + h * .5 - 3, w + 4, 3, R[1]); for (var i = 0; i < w; i += 6) px(X + i, Y + 3, 3, 2, "rgba(255,255,255,.35)");
    var dx = b.door[0] * TS - ox, dy = b.door[1] * TS - oy; px(dx + 3, dy - 2, 10, 2, R[1]); if (doorOpen(b) || (DOOR && DOOR.b === b && DOOR.close != null)) { var oa = DOOR && DOOR.b === b && DOOR.close != null ? DOOR.close / 180 : 1; px(dx + 3, dy, 10, 16, "#1a1020"); px(dx + 3, dy, Math.round(10 * (1 - oa)) , 16, "#5a3a2a"); px(dx + 3 + 10 - 2, dy, 2, 16, "rgba(255,214,120,.35)"); } else { px(dx + 3, dy, 10, 16, "#5a3a2a"); px(dx + 10, dy + 8, 2, 2, "#ffd23a"); }
    for (var k = 0; k < b.w; k++) { var wx = (b.x + k) * TS - ox; if (b.x + k === b.door[0]) continue; if (k % 2 === 0) { px(wx + 4, Y + h * .55 + 3, 8, 7, "#8ad0ff"); px(wx + 4, Y + h * .55 + 3, 8, 1, "#5a6290"); } }
    /* 지붕 표식 */
    var cx = X + w / 2, cy = Y + h * .22;
    if (b.k === "heal") { px(cx - 4, cy - 1, 8, 3, "#fff"); px(cx - 1, cy - 4, 3, 9, "#fff"); }
    if (b.k === "shop") { px(cx - 4, cy - 3, 8, 6, "#fff"); px(cx - 2, cy - 5, 4, 2, "#fff"); px(cx - 3, cy - 2, 6, 4, "#2a5ad0"); }
    if (b.k === "casino") { var on = Math.floor(T / 250) % 2; px(cx - 6, cy - 3, 12, 7, "#2a0a24"); for (var q = 0; q < 3; q++) px(cx - 5 + q * 4, cy - 2, 3, 5, ["#ff3a4a", "#ffd23a", "#3a5aff"][(q + (on ? 1 : 0)) % 3]); for (var q2 = 0; q2 < w; q2 += 4) px(X + q2, Y + 1, 2, 2, (q2 / 4 + (on ? 1 : 0)) % 2 ? "#ffd23a" : "#ffffff"); }
    if (b.k === "dept") { px(cx - 7, cy - 3, 14, 7, "#ffffff"); px(cx - 6, cy - 2, 12, 5, "#ff9a3a"); px(cx - 2, cy - 1, 4, 3, "#ffffff"); px(cx - 4, cy, 8, 1, "#ffffff"); }
    if (b.k === "nest") { px(cx - 3, cy - 3, 6, 7, "#fff8e8"); px(cx - 2, cy - 4, 4, 1, "#fff8e8"); px(cx - 1, cy - 1, 3, 2, "#ff9ad5"); }
    if (b.k === "lab") { px(cx - 1, cy - 4, 3, 5, "#4a8aff"); px(cx - 3, cy, 7, 4, "#4a8aff"); px(cx - 2, cy + 1, 5, 2, "#8affd0"); }
    if (b.k === "gym") { var PC = { g1: "#b8c4d8", g2: "#ffd27a", g3: "#4a9aff", g4: "#e0603a", g5: "#e8b07a", g6: "#f0d89a", g7: "#8af0e8", g8: "#3a5aff" }[b.id] || "#ffd23a";
      px(cx - 4, cy - 3, 8, 7, "#1a1530"); px(cx - 3, cy - 4, 6, 9, "#1a1530"); px(cx - 3, cy - 2, 6, 5, PC); px(cx - 2, cy - 3, 4, 7, PC); px(cx - 2, cy - 2, 2, 2, "rgba(255,255,255,.6)");
      if (b.id === "g3") { px(cx, cy - 1, 2, 2, "#4cb84a"); px(cx - 2, cy + 1, 2, 1, "#4cb84a"); }
      if (b.id === "g6") { px(cx - 7, cy, 14, 1, "#fff4c8"); px(cx - 6, cy + 1, 12, 1, "#c8a85a"); }
      if (b.id === "g5") px(cx, cy + 1, 2, 1, "#c0402a");
    }
    else if (b.k === "league") { for (var s = 0; s < 5; s++) { var a = s * 1.2566 - 1.57; px(cx + Math.cos(a) * 5 - 1, cy + Math.sin(a) * 5 - 1, 3, 3, "#ffd23a"); } px(cx - 2, cy - 2, 4, 4, "#ffd23a"); }
  }
  function drawPerson(X, Y, dir, frame, top, hair, skin, girl) {
    skin = skin || "#ffe0c4"; var O = "#1a1530", P = "#2a3a6a", SH = "#4a3a3a", side = dir === "l" || dir === "r", fw = dir === "r" ? 1 : -1;
    px(X + 3, Y + 15, 10, 2, "rgba(0,0,0,.18)");
    /* 다리: 걸을 때 한 발씩 들고(앞·뒤) 또는 앞뒤로 벌림(옆) */
    if (!side) {
      var lL = frame === 1 ? 1 : 0, lR = frame === 2 ? 1 : 0;
      px(X + 5, Y + 12 - lL, 2, 3, P); px(X + 9, Y + 12 - lR, 2, 3, P);
      px(X + 5, Y + 14 - lL, 2, 1, SH); px(X + 9, Y + 14 - lR, 2, 1, SH);
    } else if (frame) {
      var a = frame === 1 ? 0 : 1;
      px(X + 7 + fw * 2, Y + 12, 2, 3, a ? mix(P, "#000000", .25) : P); px(X + 7 - fw * 2, Y + 12, 2, 3, a ? P : mix(P, "#000000", .25));
      px(X + 7 + fw * 2 + (fw > 0 ? 1 : -1), Y + 14, 2, 1, SH); px(X + 7 - fw * 2, Y + 14, 2, 1, SH);
    } else { px(X + 6, Y + 12, 4, 3, P); px(X + 6, Y + 14, 4, 1, SH); }
    /* 몸·머리는 걸음마다 1픽셀 들썩 */
    Y -= frame ? 1 : 0;
    px(X + 4, Y + 8, 8, 5, top); px(X + 4, Y + 12, 8, 1, mix(top, "#000000", .3));
    if (side) { var sw = frame === 1 ? fw * 2 : frame === 2 ? -fw * 2 : 0; px(X + 7 + sw, Y + 9, 2, 3, mix(top, "#000000", .2)); px(X + 7 + sw, Y + 12, 2, 1, skin); }
    else { var aL = frame === 2 ? 1 : 0, aR = frame === 1 ? 1 : 0; px(X + 3, Y + 9 + aL, 1, 3, top); px(X + 12, Y + 9 + aR, 1, 3, top); px(X + 3, Y + 11 + aL, 1, 1, skin); px(X + 12, Y + 11 + aR, 1, 1, skin); }
    /* 머리 */
    px(X + 3, Y + 1, 10, 8, O); px(X + 4, Y + 2, 8, 6, skin);
    if (dir === "u") { px(X + 4, Y + 1, 8, 7, hair); }
    else {
      px(X + 4, Y + 1, 8, 3, hair);
      if (dir === "d") { px(X + 4, Y + 4, 1, 2, hair); px(X + 11, Y + 4, 1, 2, hair); px(X + 5, Y + 5, 2, 2, O); px(X + 9, Y + 5, 2, 2, O); px(X + 5, Y + 5, 1, 1, "#fff"); px(X + 9, Y + 5, 1, 1, "#fff"); px(X + 4, Y + 7, 1, 1, "#ffb0c0"); px(X + 11, Y + 7, 1, 1, "#ffb0c0"); }
      if (dir === "l") { px(X + 9, Y + 1, 3, 6, hair); px(X + 5, Y + 5, 2, 2, O); }
      if (dir === "r") { px(X + 4, Y + 1, 3, 6, hair); px(X + 9, Y + 5, 2, 2, O); }
    }
    if (girl) {
      /* 긴 머리 + 치마(걸을 때 살랑) */
      var fl = frame ? (frame === 1 ? 1 : -1) : 0;
      if (dir === "d") { px(X + 2, Y + 3, 2, 8, hair); px(X + 12, Y + 3, 2, 8, hair); }
      else if (dir === "u") { px(X + 3, Y + 7, 10, 4, hair); px(X + 4, Y + 11, 8, 1, mix(hair, "#000000", .25)); }
      else { var bx = (dir === "l" ? X + 10 : X + 3) - fw * (frame ? 1 : 0); px(bx, Y + 3, 3, 8, hair); px(bx, Y + 11, 3, 1, mix(hair, "#000000", .25)); }
      px(X + 3 + (fl < 0 ? -1 : 0), Y + 11, 10 + (fl ? 1 : 0), 2, mix(top, "#000000", .15)); px(X + 3, Y + 12, 10, 1, mix(top, "#000000", .35));
      px(X + 7, Y + 4, 2, 1, "#ff7aa8");
    }
  }
  function drawBiker(X, Y, dir, fr, L) {
    var spin = Math.floor(T / 90) % 2, O = "#1a1530", side = dir === "l" || dir === "r";
    px(X + 2, Y + 15, 12, 2, "rgba(0,0,0,.2)");
    if (side) { [[1, 9], [10, 9]].forEach(function (w) { px(X + w[0], Y + w[1], 5, 6, O); px(X + w[0] + 1, Y + w[1] + 1, 3, 4, spin ? "#c8c8d8" : "#8a8aa0"); }); px(X + 4, Y + 10, 8, 2, "#ff4f5a"); px(X + (dir === "r" ? 11 : 2), Y + 6, 3, 1, "#c8c8d8"); }
    else { px(X + 6, Y + 9, 4, 7, O); px(X + 7, Y + 10, 2, 5, spin ? "#c8c8d8" : "#8a8aa0"); px(X + 3, Y + 7, 10, 2, "#ff4f5a"); px(X + 2, Y + 7, 2, 1, "#c8c8d8"); px(X + 12, Y + 7, 2, 1, "#c8c8d8"); }
    drawPerson(X, Y - 5, dir, 0, L.top, L.hair, L.skin, W.sex === "f");
  }
  function myLook() { var B = BYT, L = (B.S && B.S.tr) || {}; return { top: B.TTEEC[L.tc || 0] || "#ff4f8b", hair: B.THAIRC[L.hc || 0] || "#2a1d18", skin: B.TSKIN[L.sk || 0] || "#ffe0c4" }; }
  function drawWorld() {
    if (IN) { drawInside(); return; }
    var ox = Math.round(me.px + 8 - 80), oy = Math.round(me.py + 8 - 76);
    ox = Math.max(0, Math.min(MW * TS - 160, ox)); oy = Math.max(0, Math.min(MH * TS - 144, oy));
    var tx0 = Math.floor(ox / TS), ty0 = Math.floor(oy / TS);
    for (var ty = ty0; ty <= ty0 + VH + 1; ty++) for (var tx = tx0; tx <= tx0 + VW + 1; tx++) { if (ty >= MH || tx >= MW) continue; var t = MAP[ty][tx]; if (t === "H" || t === "D") t = "."; tile(t, tx * TS - ox, ty * TS - oy, tx, ty); }
    BLD.forEach(function (b) { if ((b.y + b.h) * TS > oy && b.y * TS < oy + 144) drawBld(b, ox, oy); });
    if (SNORE && !W.snore) { var zX = SNORE.x * TS - ox, zY = SNORE.y * TS - oy; if (zX > -40 && zY > -40 && zX < 200 && zY < 180) { var zid = DEXO.filter(function (q) { return SP[q].n === "쿨쿨거인"; })[0]; g.drawImage(spriteOf(zid), zX - 8, zY - 14 + Math.round(Math.sin(T / 900)), 32, 32); if (Math.floor(T / 700) % 2) { px(zX + 20, zY - 18, 4, 1, "#ffffff"); px(zX + 23, zY - 17, 1, 1, "#ffffff"); px(zX + 20, zY - 16, 4, 1, "#ffffff"); } } }
    NPC.forEach(function (n) { if (n.gateNeed && W.badges.length >= n.gateNeed) return; var X = (n.px != null ? n.px : n.x * TS) - ox, Y = (n.py != null ? n.py : n.y * TS) - oy; if (X < -16 || Y < -16 || X > 160 || Y > 144) return; var face = n.face || n.dir || "d"; if (n.swim) { px(X + 1, Y + 9, 14, 6, "#3fa9ff"); px(X + 2, Y + 10, 12, 1, "#bfe8ff"); } drawPerson(X, Y - 2 + (n.swim ? 3 : 0), face, walkFrame(n), n.c, n.hair); if (n.trainer && !W.beaten[n.id]) { px(X + 7, Y - 8, 2, 4, "#ff4f5a"); px(X + 7, Y - 3, 2, 1, "#ff4f5a"); } });
    LEGS.forEach(function (lg, i) { if (legState(lg) !== "here") { if (legState(lg) === "hide" && Math.floor(T / 600) % 3 === 0) { var X0 = lg.x * TS - ox, Y0 = lg.y * TS - oy; px(X0 + 7, Y0 + 6, 2, 2, "#ffffff"); } return; } var X = lg.x * TS - ox, Y = lg.y * TS - oy, bob = Math.sin(T / 300) * 1.5; if (X < -24 || Y < -24 || X > 170 || Y > 154) return;
      g.globalAlpha = .35 + .2 * Math.sin(T / 250); g.fillStyle = SP[legSp(i)].pal.c; g.beginPath(); g.ellipse(X + 8, Y + 14, 9, 3, 0, 0, 6.283); g.fill(); g.globalAlpha = 1; g.drawImage(spriteOf(legSp(i)), X, Y - 4 + bob, 16, 16);
      for (var k = 0; k < 3; k++) { var a = T / 500 + k * 2.09; px(X + 8 + Math.cos(a) * 10, Y + 4 + Math.sin(a) * 6, 1, 1, "#ffffff"); } });
    drawWorld2(ox, oy); drawDark(ox, oy);
  }
  function drawFolAt(ox, oy) { var fm = favMon(); (function () { if (!fm || (fol.x === me.x && fol.y === me.y)) return; var X = fol.px - ox, Y = fol.py - oy, hop = me.moving ? Math.abs(Math.sin(me.anim * Math.PI)) * 2 : Math.abs(Math.sin(T / 400)) * .8;
      px(X + 3, Y + 13, 10, 2, "rgba(0,0,0,.18)"); g.save(); g.translate(X + 8, Y + 15 - hop); if (fol.dir === "r") g.scale(-1, 1); g.drawImage(spriteOf(fm.id), -7, -14, 14, 14); g.restore();
      if (T < fol.heart) { var hy = Y - 6 - (1 - (fol.heart - T) / 1500) * 6; px(X + 6, hy, 2, 2, "#ff4f8b"); px(X + 9, hy, 2, 2, "#ff4f8b"); px(X + 5, hy + 1, 7, 2, "#ff4f8b"); px(X + 6, hy + 3, 5, 1, "#ff4f8b"); px(X + 7, hy + 4, 3, 1, "#ff4f8b"); } })();
  }
  function drawWorld2(ox, oy) {
    var drawFol = function () { drawFolAt(ox, oy); };
    if (fol.py <= me.py && !me.surf) drawFol();
    var L = myLook(), fr = me.moving ? (me.step % 2 ? 1 : 2) : 0;
    if (me.surf) { var sm = swimmer(), sX = me.px - ox, sY = me.py - oy; g.save(); g.translate(sX + 8, sY + 6); if (me.dir === "r") g.scale(-1, 1); g.drawImage(spriteOf(sm.id), -9, -4, 18, 18); g.restore(); px(sX, sY + 13, 16, 2, "rgba(255,255,255,.6)"); drawPerson(sX, sY - 9, me.dir, 0, L.top, L.hair, L.skin); }
    else if (me.bike) drawBiker(me.px - ox, me.py - oy, me.dir, fr, L);
    else drawPerson(me.px - ox, me.py - oy - 2, me.dir, fr, L.top, L.hair, L.skin, W.sex === "f");
    if (fol.py > me.py && !me.surf) drawFol();
    if (!W.bag.oil && !W.bag.lamp) { var oq = oilPos(), oX = oq[0] * TS - ox, oY = oq[1] * TS - oy; if (oX > -16 && oY > -16 && oX < 176 && oY < 160 && Math.floor(T / 400) % 3) { px(oX + 6, oY + 6, 4, 5, "#ffe27a"); px(oX + 7, oY + 4, 2, 2, "#c89a3a"); px(oX + 3, oY + 3, 1, 1, "#fff6c0"); px(oX + 12, oY + 5, 1, 1, "#fff6c0"); } }
    if (!W.bag.gear && !W.bike) { var gX = GEAR.x * TS - ox, gY = GEAR.y * TS - oy; if (gX > -16 && gY > -16 && gX < 176 && gY < 160 && Math.floor(T / 350) % 3) { px(gX + 6, gY + 6, 4, 4, "#ffd23a"); px(gX + 7, gY + 4, 2, 8, "#fff6a0"); px(gX + 4, gY + 7, 8, 2, "#fff6a0"); } }
    if (RV) drawPerson((RV.px != null ? RV.px : RV.x * TS) - ox, (RV.py != null ? RV.py : RV.y * TS) - oy - 2, RV.dir || "d", walkFrame(RV), "#2a3a8a", "#ff7a3d", null, 1);
    drawBang(ox, oy);
    var cz = zoneAt(me.x, me.y); if (cz && cz.r && cz.r.cave) { var cxp = me.px - ox + 8, cyp = me.py - oy + 6, rg = g.createRadialGradient(cxp, cyp, 18, cxp, cyp, 78); rg.addColorStop(0, "rgba(10,8,20,0)"); rg.addColorStop(1, "rgba(10,8,20,.88)"); g.fillStyle = rg; g.fillRect(0, 0, 160, 144); }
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
    var slide = Math.min(1, t / 500), fx = BT.fx, hitF = fx && ((fx.k === "hit" && T - fx.t < 500) || (fx.k === "atk" && T - fx.t > fx.at && T - fx.t < fx.at + 500)); var hitE = fx && fx.k === "atk" ? T - fx.t - fx.at : T - (fx ? fx.t : 0);
    /* 상대 */
    var fX = 94 + (1 - slide) * 80, fY = 18;
    var showF = f.hp > 0 || (T % 200 < 100 && false);
    if (BT.catchA) {
      var ct = T - BT.catchA.t, q = Math.min(1, ct / 400);
      if (q < 1) { var bx = 30 + q * 86, by = 110 - Math.sin(q * Math.PI) * 80 - q * 30; capsule(bx, by, 0); g.globalAlpha = 1; g.drawImage(spriteOf(f.id), fX, fY, 48, 48); }
      else { var sh = Math.floor((ct - 400) / 650), wob = sh < BT.catchA.shakes ? Math.sin((ct - 400) / 80) * 3 : 0; capsule(118, 56, wob); }
    } else if (f.hp > 0) {
      var blink = hitF && fx.side === "me" && Math.floor(hitE / 70) % 2;
      var fz = SP[f.id].legend ? 60 : 48, sil = BT.intro && t < 760, hop = BT.intro && t >= 760 && t < 1060 ? -Math.sin((t - 760) / 300 * Math.PI) * 6 : 0; if (!blink) g.drawImage(sil ? silhouette(f.id) : spriteOf(f.id), fX - (fz - 48) / 2 + (hitF && fx.side === "me" ? Math.round(5 * Math.max(0, 1 - hitE / 300)) : 0) - lungeOf("foe"), fY - (fz - 48) + Math.sin(T / 400) * 1.2 + hop, fz, fz);
    }
    /* 내 바이트링 */
    var mX = 14 - (1 - slide) * 80, mY = 74;
    if (m.hp > 0) { var bl = hitF && fx.side === "foe" && Math.floor(hitE / 70) % 2, lunge = (fx && fx.k === "hit" && hitF && fx.side === "me" ? Math.sin((T - fx.t) / 500 * Math.PI) * 8 : 0) + lungeOf("me") - (hitF && fx.side === "foe" ? Math.round(5 * Math.max(0, 1 - hitE / 300)) : 0); if (!bl) { g.save(); g.translate(mX + 56 + lunge, mY); g.scale(-1, 1); g.drawImage(spriteOf(m.id), 0, 0, 56, 56); g.restore(); } }
    if (fx && fx.k === "buff" && T - fx.t < 700) { var bxp = fx.side === "me" ? 42 : 118, byp = fx.side === "me" ? 100 : 42; for (var i = 0; i < 6; i++) { var a = i + (T - fx.t) / 120; px(bxp + Math.cos(a) * 16, byp - (T - fx.t) / 30 + Math.sin(a) * 4, 2, 2, "#ff4f5a"); } }
    if (hitF && fx.k === "hit") { var hx2 = fx.side === "me" ? 118 : 42, hy2 = fx.side === "me" ? 42 : 100, k = (T - fx.t) / 500; for (var j = 0; j < 8; j++) { var an = j * .785; px(hx2 + Math.cos(an) * k * 22, hy2 + Math.sin(an) * k * 22, 3, 3, j % 2 ? "#ffd23a" : "#ffffff"); } }
    if (fx && fx.k === "atk") skillFx(fx);
    if (BT.intro) { /* 줄무늬가 걷히고, 그림자였던 바이트링이 번쩍 드러남 */
      if (t < 420) { var rows2 = 18, h2 = 144 / rows2; for (var r2 = 0; r2 < rows2; r2++) { var k2 = Math.max(0, 1 - Math.max(0, t - (r2 % 3) * 40) / 300), w2 = Math.round(160 * k2); g.fillStyle = "#0b0818"; g.fillRect(r2 % 2 === 0 ? 160 - w2 : 0, r2 * h2, w2, h2 + .5); } }
      if (t >= 760 && t < 1000) { g.globalAlpha = 1 - (t - 760) / 240; g.fillStyle = "#ffffff"; g.fillRect(0, 0, 160, 144); g.globalAlpha = 1; }
      if (t >= 760 && t < 1300) { var pq = (t - 760) / 540; for (var s2 = 0; s2 < 10; s2++) { var an2 = s2 * .628 + pq * 2; starAt(118 + Math.cos(an2) * (10 + pq * 26), 42 + Math.sin(an2) * (8 + pq * 18), 2.6 * (1 - pq) + .6, s2 % 2 ? "#ffd23a" : "#ffffff", 1 - pq, an2); } }
      if (t > 1400) BT.intro = 0;
    }
    if (fx && fx.k === "evo" && T - fx.t < 1400) { g.fillStyle = "rgba(255,255,255," + (1 - (T - fx.t) / 1400) + ")"; g.fillRect(0, 0, 160, 144); }
  }
  /* ---------- 기술 이펙트: 돌진 → 속성별 기술 → 맞는 순간(체력 감소·숫자·흔들림) ---------- */
  function lungeOf(side) { var fx = BT && BT.fx; if (!fx || fx.k !== "atk" || fx.side !== side) return 0; var e = T - fx.t, L = fx.ty ? 260 : fx.at; if (e > L + 200) return 0; return e < L ? Math.sin(e / L * Math.PI / 2) * (fx.ty ? 7 : 22) : (1 - (e - L) / 200) * (fx.ty ? 7 : 22); }
  function battleShake() { var fx = BT && BT.fx; if (!fx || fx.k !== "atk") return [0, 0]; var e = T - fx.t - fx.at; if (e < 0 || e > (fx.big ? 420 : 220)) return [0, 0]; var a = (fx.big ? 3 : 1.5) * (1 - e / (fx.big ? 420 : 220)); return [Math.round(Math.sin(e / 18) * a), Math.round(Math.cos(e / 23) * a)]; }
  function hrand(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function glow(x, y, r, col, a) { var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = a == null ? 1 : a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.globalAlpha = 1; }
  function dot(x, y, r, col, a) { g.globalAlpha = a == null ? 1 : Math.max(0, Math.min(1, a)); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.globalAlpha = 1; }
  function starAt(x, y, r, col, a, rot) { g.save(); g.globalAlpha = Math.max(0, Math.min(1, a)); g.translate(x, y); g.rotate(rot || 0); g.fillStyle = col; g.beginPath(); for (var i = 0; i < 10; i++) { var rr = i % 2 ? r * .42 : r, an = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.fill(); g.restore(); }
  var FXC = { "불": ["#ff5a1f", "#ffb02e", "#fff2a0"], "물": ["#1f8fff", "#6ad0ff", "#e8fbff"], "풀": ["#2f9a3a", "#7ad85a", "#e8ffd0"], "번개": ["#ffd23a", "#fff27a", "#ffffff"], "비행": ["#5fd3c0", "#bff4ec", "#ffffff"], "바위": ["#7a5a3a", "#b08a5a", "#e8d8b8"], "요정": ["#ff6ac8", "#ffb0e6", "#fff6ff"], "어둠": ["#2a1a4a", "#7a4ad8", "#d8b8ff"], "유령": ["#6a4ad8", "#b09aff", "#f0e8ff"] };
  function skillFx(fx) {
    var e = T - fx.t, me = fx.side === "me", A = me ? [42, 100] : [118, 42], B = me ? [118, 42] : [42, 100], C = FXC[fx.ty] || ["#ffffff", "#ffd23a", "#ffffff"], big = fx.big, at = fx.at;
    var q = Math.max(0, Math.min(1, (e - (big ? 300 : 160)) / (at - (big ? 300 : 160)))), h = e - at, N = big ? 2 : 1;
    g.save();
    /* 큰 기술: 모으기 */
    if (big && e < at) { var cg = Math.min(1, e / 300); glow(A[0], A[1], 14 + cg * 14 + Math.sin(e / 40) * 2, C[1], .55 * cg); for (var i = 0; i < 10; i++) { var an = i * .628 + e / 140, rr = 26 * (1 - ((e / 300 + hrand(i)) % 1)); dot(A[0] + Math.cos(an) * rr, A[1] + Math.sin(an) * rr * .7, 1.3, C[2], cg); } }
    if (e < at && q > 0) {
      var X = A[0] + (B[0] - A[0]) * q, Y = A[1] + (B[1] - A[1]) * q - Math.sin(q * Math.PI) * 14;
      if (fx.ty === "불") { for (var k = 0; k < 10 * N; k++) { var tq = Math.max(0, q - k * .025); dot(A[0] + (B[0] - A[0]) * tq + (hrand(k) - .5) * 6, A[1] + (B[1] - A[1]) * tq - Math.sin(tq * Math.PI) * 14 + (hrand(k + 9) - .5) * 6, 3.5 - k * .25 / N, k % 3 ? C[1] : C[0], .9 - k * .07 / N); } glow(X, Y, 12 * N, C[2], .9); dot(X, Y, 4 * N, C[2]); }
      else if (fx.ty === "물") { for (var k2 = 0; k2 < 12 * N; k2++) { var tq2 = Math.max(0, q - k2 * .03); dot(A[0] + (B[0] - A[0]) * tq2, A[1] + (B[1] - A[1]) * tq2 - Math.sin(tq2 * Math.PI) * 10 + Math.sin(k2 + e / 50) * 2, 3 - k2 * .15 / N, k2 % 2 ? C[1] : C[0], .9); } dot(X - 1, Y - 1, 1.5, "#ffffff"); }
      else if (fx.ty === "풀") { for (var k3 = 0; k3 < 6 * N; k3++) { var tq3 = Math.max(0, q - k3 * .06), an3 = e / 60 + k3; g.save(); g.translate(A[0] + (B[0] - A[0]) * tq3 + Math.cos(an3) * 8, A[1] + (B[1] - A[1]) * tq3 + Math.sin(an3) * 6); g.rotate(an3 * 2); g.fillStyle = k3 % 2 ? C[1] : C[0]; g.beginPath(); g.ellipse(0, 0, 4, 1.8, 0, 0, 6.283); g.fill(); g.restore(); } }
      else if (fx.ty === "번개") { if (q > .3) { g.strokeStyle = C[2]; g.lineWidth = 2 * N; g.beginPath(); var bx = B[0], by = -4; g.moveTo(bx, by); for (var z = 1; z <= 6; z++) { by = (B[1] + 4) * z / 6; g.lineTo(bx + (z % 2 ? 1 : -1) * (5 + hrand(z + Math.floor(e / 50)) * 6), by); } g.stroke(); g.strokeStyle = C[0]; g.lineWidth = 1; g.stroke(); } glow(A[0], A[1] - 10, 10, C[1], .7); for (var z2 = 0; z2 < 5; z2++) dot(A[0] + (hrand(z2 + e) - .5) * 24, A[1] - 14 + (hrand(z2 * 3 + e) - .5) * 16, 1, C[2]); }
      else if (fx.ty === "비행") { g.lineWidth = 2; for (var k4 = 0; k4 < 3 * N; k4++) { var tq4 = Math.max(0, q - k4 * .12); g.strokeStyle = k4 % 2 ? C[0] : C[2]; g.globalAlpha = .9 - k4 * .15; g.beginPath(); g.arc(A[0] + (B[0] - A[0]) * tq4, A[1] + (B[1] - A[1]) * tq4, 8 + k4 * 2, me ? -1.2 : 1.9, me ? 1.2 : 4.3); g.stroke(); } g.globalAlpha = 1; }
      else if (fx.ty === "바위") { for (var k5 = 0; k5 < 4 * N; k5++) { var fq = Math.min(1, q * 1.4 - k5 * .12); if (fq <= 0) continue; var rx = B[0] + (k5 - 1.5 * N) * 8, ry = -10 + (B[1] + 6) * fq; g.fillStyle = C[0]; g.fillRect(rx - 4, ry - 4, 8, 7); g.fillStyle = C[1]; g.fillRect(rx - 3, ry - 4, 5, 3); } }
      else if (fx.ty === "요정") { for (var k6 = 0; k6 < 7 * N; k6++) { var tq6 = Math.max(0, q - k6 * .05), an6 = e / 90 + k6 * .9; starAt(A[0] + (B[0] - A[0]) * tq6 + Math.cos(an6) * 7, A[1] + (B[1] - A[1]) * tq6 + Math.sin(an6) * 7, 3 - k6 * .2 / N, k6 % 2 ? C[0] : C[2], 1 - k6 * .1 / N, an6); } }
      else if (fx.ty === "어둠") { glow(X, Y, 14 * N, C[1], .8); dot(X, Y, 5 * N, C[0]); for (var k7 = 0; k7 < 8; k7++) { var an7 = -e / 70 + k7 * .785; dot(X + Math.cos(an7) * 9 * N, Y + Math.sin(an7) * 9 * N, 1.2, C[2], .8); } }
      else if (fx.ty === "유령") { for (var k8 = 0; k8 < 4 * N; k8++) { var tq8 = Math.max(0, q - k8 * .08), wx = A[0] + (B[0] - A[0]) * tq8 + Math.sin(e / 60 + k8 * 2) * 8, wy = A[1] + (B[1] - A[1]) * tq8 + Math.cos(e / 70 + k8) * 5; glow(wx, wy, 8, C[1], .7); dot(wx, wy - 1, 3, C[2], .9); dot(wx, wy + 2, 2, C[0], .8); } }
    }
    /* 맞는 순간 */
    if (h >= 0 && h < 700) {
      var p = h / 700, P = 1 - p;
      if (big && h < 160) { g.globalAlpha = (1 - h / 160) * .55; g.fillStyle = C[2]; g.fillRect(0, 0, 160, 144); g.globalAlpha = 1; }
      glow(B[0], B[1], 10 + p * 26 * N, C[1], P * .8);
      g.strokeStyle = C[2]; g.lineWidth = 2; g.globalAlpha = P; g.beginPath(); g.arc(B[0], B[1], 4 + p * 24 * N, 0, 6.283); g.stroke(); g.globalAlpha = 1;
      var cnt = 10 * N;
      for (var j = 0; j < cnt; j++) {
        var an2 = j / cnt * 6.283 + hrand(j) * .5, sp = (14 + hrand(j + 3) * 18) * N, d2 = p * sp, x2 = B[0] + Math.cos(an2) * d2, y2 = B[1] + Math.sin(an2) * d2 * .8;
        if (fx.ty === "불") { dot(x2, y2 - p * 10, 2.5 * P + .5, j % 2 ? C[0] : C[1], P); }
        else if (fx.ty === "물") { dot(x2, y2 + p * p * 22, 2 * P + .6, j % 2 ? C[1] : C[2], P); }
        else if (fx.ty === "풀") { g.save(); g.translate(B[0] + Math.cos(an2 + p * 5) * d2, B[1] + Math.sin(an2 + p * 5) * d2 * .7); g.rotate(an2 + p * 8); g.globalAlpha = P; g.fillStyle = j % 2 ? C[0] : C[1]; g.beginPath(); g.ellipse(0, 0, 3.5, 1.6, 0, 0, 6.283); g.fill(); g.restore(); }
        else if (fx.ty === "번개") { g.strokeStyle = j % 2 ? C[0] : C[2]; g.globalAlpha = P; g.lineWidth = 1; g.beginPath(); g.moveTo(B[0] + Math.cos(an2) * d2 * .4, B[1] + Math.sin(an2) * d2 * .4); g.lineTo(x2 + (hrand(j + h) - .5) * 4, y2); g.stroke(); g.globalAlpha = 1; }
        else if (fx.ty === "비행") { g.strokeStyle = C[2]; g.globalAlpha = P; g.lineWidth = 1; g.beginPath(); g.arc(B[0], B[1], 6 + d2 * .8, an2 + p * 4, an2 + p * 4 + .8); g.stroke(); g.globalAlpha = 1; }
        else if (fx.ty === "바위") { g.globalAlpha = P; g.fillStyle = j % 2 ? C[1] : C[2]; g.fillRect(x2 - 2, y2 - 2 + p * p * 16, 3, 3); g.globalAlpha = 1; if (j < 4) glow(B[0] + (j - 1.5) * 10, B[1] + 10, 10 * p + 4, "rgba(200,180,150,.8)", P * .6); }
        else if (fx.ty === "요정") { if (j % 3 === 0) { g.globalAlpha = P; g.fillStyle = C[0]; var hx = x2, hy = y2 - p * 8; g.fillRect(hx - 2, hy, 2, 2); g.fillRect(hx + 1, hy, 2, 2); g.fillRect(hx - 2, hy + 1, 5, 2); g.fillRect(hx - 1, hy + 3, 3, 1); g.globalAlpha = 1; } else starAt(x2, y2, 2.5 * P + .8, j % 2 ? C[1] : C[2], P, p * 6 + j); }
        else if (fx.ty === "어둠") { dot(x2, y2, 2 * P + .5, j % 2 ? C[0] : C[1], P); }
        else if (fx.ty === "유령") { var py = B[1] + 14 - p * 30 - hrand(j) * 10, pxx = B[0] + (j / cnt - .5) * 40; glow(pxx, py, 5, C[1], P * .9); dot(pxx, py, 1.6, C[2], P); }
        else { starAt(x2, y2, 2.5 * P + .5, j % 2 ? "#ffd23a" : "#ffffff", P, j); }
      }
      if (fx.ty === "어둠" && h < 400) { g.globalAlpha = (1 - h / 400) * .35; g.fillStyle = "#140a28"; g.fillRect(0, 0, 160, 144); g.globalAlpha = 1; }
      if (!fx.ty) { starAt(B[0], B[1], 9 * P + 3, "#ffffff", P, 0); starAt(B[0], B[1], 5 * P + 2, "#ffd23a", P, .3); }
    }
    /* 데미지 숫자 */
    if (h >= 0 && h < 1100 && fx.n) {
      var a2 = h < 800 ? 1 : 1 - (h - 800) / 300, up = Math.min(1, h / 250), ny = B[1] - 22 - up * 10 + (h < 250 ? Math.sin(h / 250 * Math.PI) * -4 : 0);
      g.globalAlpha = a2; g.font = "bold " + (fx.crit ? 13 : 10) + "px sans-serif"; g.textAlign = "center"; g.lineWidth = 3; g.strokeStyle = "#1a1030"; var tx2 = "-" + fx.n; g.strokeText(tx2, B[0], ny); g.fillStyle = fx.crit ? "#ffd23a" : "#ffffff"; g.fillText(tx2, B[0], ny);
      if (fx.crit) { g.font = "bold 8px sans-serif"; g.strokeText("급소!", B[0], ny - 12); g.fillStyle = "#ff5a5a"; g.fillText("급소!", B[0], ny - 12); }
      g.globalAlpha = 1; g.textAlign = "left";
    }
    g.restore();
  }
  function capsule(x, y, wob) { g.save(); g.translate(x, y); g.rotate(wob * .12); px(-5, -5, 10, 5, "#ff4f8b"); px(-5, 0, 10, 5, "#ffffff"); px(-5, -1, 10, 2, "#1a1530"); px(-2, -2, 4, 4, "#1a1530"); px(-1, -1, 2, 2, "#c6f04a"); g.restore(); }

  /* ---------- 야생 등장 연출: 풀숲 흔들림 + ! → 번쩍 두 번 → 데이터 줄무늬가 화면을 덮음 ---------- */
  var ENC = null, ENC_T = 1250;
  function encDraw() {
    if (!ENC) return; var e = T - ENC.t;
    var ox = Math.max(0, Math.min(MW * TS - 160, Math.round(me.px + 8 - 80))), oy = Math.max(0, Math.min(MH * TS - 144, Math.round(me.py + 8 - 76)));
    var X = me.px - ox, Y = me.py - oy;
    if (e < 420) { /* 풀잎이 튀고 머리 위에 ! */
      for (var i = 0; i < 6; i++) { var an = -Math.PI / 2 + (i - 2.5) * .45, d = Math.min(1, e / 300) * 12; px(X + 8 + Math.cos(an) * d, Y + 12 + Math.sin(an) * d + (e / 300) * (e / 300) * 6, 2, 2, i % 2 ? "#7ad85a" : "#3f9a3a"); }
      var by = Y - 14 - Math.max(0, 4 - e / 40); px(X + 3, by, 10, 11, "#ffffff"); px(X + 3, by, 10, 1, "#1a1030"); px(X + 3, by + 10, 10, 1, "#1a1030"); px(X + 3, by, 1, 11, "#1a1030"); px(X + 12, by, 1, 11, "#1a1030"); px(X + 7, by + 2, 2, 5, "#ff4f5a"); px(X + 7, by + 8, 2, 1, "#ff4f5a");
    }
    if (e > 380 && e < 700) { var f = Math.floor((e - 380) / 80); if (f % 2 === 0) { g.fillStyle = "rgba(255,255,255,.85)"; g.fillRect(0, 0, 160, 144); } }
    if (e > 660) {
      var q = Math.min(1, (e - 660) / 480), rows = 18, h = 144 / rows;
      for (var r = 0; r < rows; r++) {
        var start = (r % 3) * .12 + (r % 2) * .05, k = Math.max(0, Math.min(1, (q - start) / (1 - .3))), w = Math.round(160 * k), left = r % 2 === 0;
        g.fillStyle = "#0b0818"; g.fillRect(left ? 0 : 160 - w, r * h, w, h + .5);
        if (k > 0 && k < 1) { var ex = left ? w : 160 - w; g.fillStyle = r % 3 ? "#7ad8ff" : "#c6f04a"; g.fillRect(ex - (left ? 3 : 0), r * h + 1, 3, h - 2); for (var b = 0; b < 3; b++) { var bx = ex + (left ? -1 : 1) * (6 + b * 7 + ((r * 7 + b * 13 + Math.floor(e / 40)) % 5)); px(bx, r * h + 2 + b % 2 * 2, 2, 2, b % 2 ? "#ffffff" : "#7ad8ff"); } }
      }
      if (q >= 1) { g.fillStyle = "#0b0818"; g.fillRect(0, 0, 160, 144); }
    }
  }
  function silhouette(id) { var k = "sil" + id; if (SCACHE[k]) return SCACHE[k]; var c = document.createElement("canvas"); c.width = c.height = 16; var x = c.getContext("2d"); x.drawImage(spriteOf(id), 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = "#1a1030"; x.fillRect(0, 0, 16, 16); return SCACHE[k] = c; }
  /* 문 열고 걸어 들어가기/나오기, 화면 어두워졌다 밝아지기 */
  var DOOR = null, FADE = null;
  function slide(fx, fy, b, then, wait) { me.px = fx; me.py = fy; me.moving = 1; me.step++; DOOR = { b: b, then: then, wait: wait || 0, half: 0 }; }
  function doorTick(dt) {
    if (DOOR.wait > 0) { DOOR.wait -= dt; me.moving = 0; return; }
    var tx = me.x * TS, ty = me.y * TS, sp = dt * .06; me.moving = 1;
    me.px += Math.sign(tx - me.px) * Math.min(sp, Math.abs(tx - me.px)); me.py += Math.sign(ty - me.py) * Math.min(sp, Math.abs(ty - me.py));
    if (!DOOR.half && Math.abs(ty - me.py) + Math.abs(tx - me.px) < 8) { DOOR.half = 1; me.step++; }
    if (me.px === tx && me.py === ty) { me.moving = 0; var f = DOOR.then, b = DOOR.b; DOOR = { b: b, close: 180 }; if (f) f(); }
  }
  function fade(b, mid, dur) { FADE = { b: b, t: 0, mid: mid, d: dur || 260, done: 0 }; }
  function fadeTick(dt) { FADE.t += dt; if (!FADE.done && FADE.t >= FADE.d) { FADE.done = 1; var m = FADE.mid; m(); } if (FADE.t >= FADE.d * 2) FADE = null; }
  function doorOpen(b) { return (DOOR && DOOR.b === b && !DOOR.close) || (FADE && FADE.b === b && !FADE.done); }
  function fadeDraw() { if (!FADE) return; var a = FADE.t < FADE.d ? FADE.t / FADE.d : 1 - (FADE.t - FADE.d) / FADE.d; g.fillStyle = "rgba(8,6,20," + Math.max(0, Math.min(1, a)).toFixed(3) + ")"; g.fillRect(0, 0, 160, 144); }
  function loop(ts) {
    if (!ON) return; var dt = Math.min(50, ts - (last || ts)); last = ts; T = ts;
    if (ENC && T - ENC.t > ENC_T) { var ef = ENC.then; ENC = null; ef(); }
    if (FADE) fadeTick(dt);
    if (DOOR && DOOR.close != null) { DOOR.close -= dt; if (DOOR.close <= 0) DOOR = null; }
    if (DOOR && DOOR.close == null) { if (!FADE || FADE.done) doorTick(dt); }
    else if (FADE) {}
    else if (ENC) {}
    else if (CUT && !BT && !Q.length && !MENU) cutTick(dt);
    else if (!BT && !Q.length && !MENU) {
      if (me.moving) {
        var tx = me.x * TS, ty = me.y * TS, sp = dt * (me.bike ? .17 : .085); me.anim = (me.anim || 0) + dt / 260;
        me.px += Math.sign(tx - me.px) * Math.min(sp, Math.abs(tx - me.px)); me.py += Math.sign(ty - me.py) * Math.min(sp, Math.abs(ty - me.py));
        var fx2 = fol.x * TS, fy2 = fol.y * TS; fol.px += Math.sign(fx2 - fol.px) * Math.min(sp, Math.abs(fx2 - fol.px)); fol.py += Math.sign(fy2 - fol.py) * Math.min(sp, Math.abs(fy2 - fol.py));
        if (me.px === tx && me.py === ty) { me.moving = 0; fol.px = fol.x * TS; fol.py = fol.y * TS; arrive(); if (held && !BT && !Q.length && !MENU) tryStep(held); }
      } else if (held && T >= (me.turnT || 0)) tryStep(held);
    }
    g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false;
    if (BT) { hpTick(dt); var shk = battleShake(); g.setTransform(2, 0, 0, 2, shk[0] * 2, shk[1] * 2); drawBattle(); } else { drawWorld(); fadeDraw(); encDraw(); }
    requestAnimationFrame(loop);
  }

  /* ---------- 통신대결 (바이트링센터 2층) ----------
     전송: Supabase Realtime broadcast(채널 bytling-world-link), 없으면 같은 브라우저 탭끼리 BroadcastChannel.
     접속 표시는 2초마다 인사(hi) 보내기, 7초 안 오면 나간 것으로 봄.
     전투는 도전자=0번, 받은 쪽=1번으로 같은 순서·같은 난수(시드)로 양쪽이 똑같이 계산한다. */
  var LK = { on: 0, id: Math.random().toString(36).slice(2, 10), peers: {}, net: null, hb: 0, inv: null, B: null };
  function lkNet() {
    if (LK.net) return LK.net;
    var cfg = window.BYTLING_SUPABASE || {}, db = window.BYTLING_DB || (window.supabase && cfg.url && cfg.key ? window.supabase.createClient(cfg.url, cfg.key) : null);
    if (db && !/[?&]linklocal/.test(location.search)) {
      window.BYTLING_DB = db; var ch = db.channel("bytling-world-link", { config: { broadcast: { self: false } } });
      ch.on("broadcast", { event: "m" }, function (e) { lkRecv(e.payload); }); ch.subscribe();
      LK.net = { send: function (p) { ch.send({ type: "broadcast", event: "m", payload: p }); }, close: function () { try { db.removeChannel(ch); } catch (e) {} } };
    } else if (window.BroadcastChannel) {
      var bc = new BroadcastChannel("bytling-world-link"); bc.onmessage = function (e) { lkRecv(e.data); };
      LK.net = { send: function (p) { bc.postMessage(p); }, close: function () { bc.close(); } };
    }
    return LK.net;
  }
  function lkSend(p) { p.from = LK.id; if (LK.net) LK.net.send(p); }
  function lkMe() { var top = W.party.reduce(function (a, m) { return Math.max(a, m.lv); }, 0); return { n: W.name || (window.BYTLING_CLOUD && BYTLING_CLOUD.nick) || "테이머", c: W.party.length, top: top, busy: !!LK.B }; }
  function lkTeam() { return W.party.map(function (m) { return { id: m.id, lv: m.lv, nick: m.nick || null }; }); }
  function lkBuild(t) { return t.filter(function (q) { return SP[q.id]; }).slice(0, 6).map(function (q, i) { var m = { id: q.id, lv: Math.max(1, Math.min(MAXLV, q.lv | 0)), exp: 0, uid: "lk" + i, nick: q.nick ? String(q.nick).slice(0, 10) : undefined }; m.hp = stats(m).hp; return m; }); }
  function lkRecv(p) {
    if (!p || p.from === LK.id || !LK.on) return;
    if (p.k === "hi") { var was = LK.peers[p.from]; LK.peers[p.from] = { me: p.me, t: Date.now() }; if (!was && MENU && MENU.lobby) lkLobby(); return; }
    if (p.k === "bye") { delete LK.peers[p.from]; if (LK.B && LK.B.op === p.from) lkGone(); else if (MENU && MENU.lobby) lkLobby(); return; }
    if (p.to !== LK.id) return;
    if (p.k === "ch") { if (LK.B || LK.inv || !MENU || !MENU.lobby) { lkSend({ k: "no", to: p.from, why: "busy" }); return; } LK.inv = p; var nmx = String(p.me && p.me.n || "테이머").slice(0, 10);
      menu(nmx + "님이 통신대결을 신청했어요! (파티 " + (p.team || []).length + "마리)", [{ n: "받기", f: function () { var q = LK.inv; LK.inv = null; if (!q) return; lkSend({ k: "ok", to: q.from, team: lkTeam(), me: lkMe() }); lkStart(1, q.from, q.seed, q.team, nmx); } }, { n: "거절하기", f: function () { var q = LK.inv; LK.inv = null; if (q) lkSend({ k: "no", to: q.from }); lkLobby(); } }], null, { one: 1 }); MENU.lobby = 1; return; }
    if (p.k === "ok" && LK.wait && LK.wait.to === p.from) { var w = LK.wait; LK.wait = null; lkStart(0, p.from, w.seed, p.team, String(p.me && p.me.n || "테이머").slice(0, 10)); return; }
    if (p.k === "no" && LK.wait && LK.wait.to === p.from) { LK.wait = null; say(p.why === "busy" ? "상대가 지금 다른 대결 중이에요." : "상대가 대결을 거절했어요.", lkLobby); return; }
    if (p.k === "c" && LK.B && LK.B.op === p.from) { LK.B.inbox[p.key] = p.c; lkCheck(); return; }
  }
  function lkBeat() { if (!LK.on) return; lkSend({ k: "hi", me: lkMe() }); var now = Date.now(), ch = 0; Object.keys(LK.peers).forEach(function (k) { if (now - LK.peers[k].t > 7000) { delete LK.peers[k]; ch = 1; if (LK.B && LK.B.op === k) lkGone(); } }); if (ch && MENU && MENU.lobby) lkLobby(); }
  function lkEnter(back) {
    if (!W.party.length) { say("바이트링이 있어야 통신대결을 할 수 있어요.", back); return; }
    if (!lkNet()) { say("이 기기에서는 통신 연결을 할 수 없어요.", back); return; }
    LK.on = 1; LK.back = back; LK.peers = {}; clearInterval(LK.hb); LK.hb = setInterval(lkBeat, 2000); lkBeat();
    say(["2층 통신대결실로 올라갔다.", "안내원: 지금 2층에 있는 테이머와 대결할 수 있어요. 이기면 30비트를 드려요!", "대결이 끝나면 바이트링은 원래 체력으로 돌아와요."], lkLobby);
  }
  function lkLeave() { if (LK.on) lkSend({ k: "bye" }); LK.on = 0; clearInterval(LK.hb); LK.peers = {}; LK.wait = null; LK.inv = null; if (LK.net) { LK.net.close(); LK.net = null; } }
  function lkLobby() {
    if (!LK.on || LK.B) return;
    var ids = Object.keys(LK.peers);
    var items = ids.map(function (k) { var q = LK.peers[k].me || {}; return { n: String(q.n || "테이머").slice(0, 10) + (q.busy ? " (대결 중)" : ""), s: "파티 " + (q.c | 0) + "마리 · 최고 Lv." + (q.top | 0), dis: !!q.busy || !!LK.wait, f: function () { lkChallenge(k, String(q.n || "테이머").slice(0, 10)); } }; });
    items.push({ n: "1층으로 내려가기", f: function () { lkLeave(); closeMenu(); if (LK.back) LK.back(); } });
    menu(LK.wait ? "상대의 대답을 기다리는 중…" : ids.length ? "누구에게 대결을 신청할까요?" : "아직 2층에 아무도 없어요. 친구에게 바이트링센터 2층으로 오라고 해 보세요!", items, function () { lkLeave(); closeMenu(); if (LK.back) LK.back(); }, { one: 1 });
    MENU.lobby = 1;
  }
  function lkChallenge(k, n) { var seed = (Math.random() * 2147483647) | 0; LK.wait = { to: k, seed: seed }; lkSend({ k: "ch", to: k, seed: seed, team: lkTeam(), me: lkMe() }); lkLobby();
    setTimeout(function () { if (LK.wait && LK.wait.to === k) { LK.wait = null; say(n + "님이 대답하지 않았어요.", lkLobby); } }, 20000); }
  function rngOf(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function lkStart(side, op, seed, oteam, on) {
    var real = W.party, mineT = lkBuild(lkTeam()), foes = lkBuild(oteam || []);
    if (!foes.length) { say("상대 파티 정보를 받지 못했어요.", lkLobby); return; }
    LK.B = { side: side, op: op, seed: seed | 0, n: on, real: real, T: side === 0 ? [mineT, foes] : [foes, mineT], a: [0, 0], buf: [0, 0], r: 0, f: 0, inbox: {}, need: null, mine: null };
    W.party = mineT; lkBeat();
    beginBattle({ wild: 0, foes: foes, n: on, tr: { n: on, bits: 30, win: "" }, tid: null }); BT.link = 1; BT.me = 0; BT.fi = 0; BT.used = [0];
    say(on + josa(on, "이", "가") + " 승부를 걸어왔다!", function () { say([on + josa(on, "은", "는") + " " + nm(foes[0]) + josa(nm(foes[0]), "을", "를") + " 내보냈다!", "가랏, " + nm(mineT[0]) + "!"], battleMenu); });
  }
  function lkMenu() {
    menu(nm(mine()) + josa(nm(mine()), "은", "는") + " 무엇을 할까?", [
      { n: "싸우기", f: fightMenu }, { n: "바이트링", f: function () { partyMenu(function (i) { if (i === BT.me) { toast("이미 나와 있어요"); return; } if (W.party[i].hp <= 0) { toast("지쳐서 싸울 수 없어요"); return; } lkChoose({ k: "sw", i: i }); }, battleMenu); } },
      { n: "기권하기", f: function () { menu("정말 기권할까요?", [{ n: "기권할래", f: function () { lkSend({ k: "c", to: LK.B.op, key: "r" + LK.B.r, c: { k: "quit" } }); lkFinish(-1, "기권했다…"); } }, { n: "계속 싸울래", f: battleMenu }], battleMenu, { one: 1 }); } }
    ], null);
  }
  function lkWaitMenu() { menu("상대의 선택을 기다리는 중…", [{ n: "· · ·", dis: 1 }], null, { one: 1 }); }
  function lkChoose(c) { var L = LK.B, key = L.need ? "f" + L.f : "r" + L.r; L.inbox[key + ":" + L.side] = c; lkSend({ k: "c", to: L.op, key: key, c: c }); lkWaitMenu(); lkCheck(); }
  function lkCheck() {
    var L = LK.B; if (!L || !BT) return; var os = 1 - L.side;
    /* 받은 쪽 키는 상대 번호를 붙여 보관 */
    Object.keys(L.inbox).forEach(function (k) { if (k.indexOf(":") < 0) { L.inbox[k + ":" + os] = L.inbox[k]; delete L.inbox[k]; } });
    var q = L.inbox["r" + L.r + ":" + os]; if (q && q.k === "quit") { lkFinish(1, L.n + josa(L.n, "이", "가") + " 기권했다!"); return; }
    if (L.need) { var key = "f" + L.f, ok = [0, 1].every(function (s) { return !L.need[s] || L.inbox[key + ":" + s]; }); if (!ok) return;
      var lines = []; [0, 1].forEach(function (s) { if (!L.need[s]) return; var c = L.inbox[key + ":" + s]; L.a[s] = Math.max(0, Math.min(L.T[s].length - 1, c.i | 0)); L.buf[s] = 0; var m = L.T[s][L.a[s]]; lines.push(s === L.side ? "가랏, " + nm(m) + "!" : L.n + josa(L.n, "은", "는") + " " + nm(m) + josa(nm(m), "을", "를") + " 내보냈다!"); });
      L.need = null; L.f++; lkSync(); closeMenu(); say(lines, battleMenu); return; }
    var c0 = L.inbox["r" + L.r + ":0"], c1 = L.inbox["r" + L.r + ":1"]; if (!c0 || !c1) return;
    closeMenu(); lkRound(c0, c1);
  }
  function lkSync() { var L = LK.B; BT.me = L.a[L.side]; BT.fi = L.a[1 - L.side]; BT.buf.me = L.buf[L.side]; BT.buf.foe = L.buf[1 - L.side]; boxes(); }
  function lkRound(c0, c1) {
    var L = LK.B, R = rngOf(L.seed + L.r * 7919 + 13), C = [c0, c1], ev = [], who = function (s) { return s === L.side ? "" : L.n + "의 "; };
    L.r++; var a0 = L.a.slice(), b0 = L.buf.slice();
    L.T.forEach(function (t) { t.forEach(function (m) { m._hp0 = m.hp; }); });
    var push = function (e) { e.a = L.a.slice(); e.b = L.buf.slice(); ev.push(e); };
    [0, 1].forEach(function (s) { if (C[s].k === "sw") { var i = Math.max(0, Math.min(L.T[s].length - 1, C[s].i | 0)); if (L.T[s][i].hp > 0) { var old = L.T[s][L.a[s]]; L.a[s] = i; L.buf[s] = 0; push({ s: s === L.side ? [nm(old) + ", 돌아와!", "가랏, " + nm(L.T[s][i]) + "!"] : [L.n + josa(L.n, "은", "는") + " " + nm(L.T[s][i]) + josa(nm(L.T[s][i]), "으로", "로") + " 바꿨다!"], sw: 1 }); } } });
    var ord = [0, 1].filter(function (s) { return C[s].k === "mv"; });
    if (ord.length === 2) { var s0 = stats(L.T[0][L.a[0]]).spd, s1 = stats(L.T[1][L.a[1]]).spd; if (s1 > s0 || (s1 === s0 && R() < .5)) ord = [1, 0]; }
    ord.forEach(function (s) {
      var a = L.T[s][L.a[s]], d = L.T[1 - s][L.a[1 - s]]; if (a.hp <= 0 || d.hp <= 0) return;
      var mvs = movesOf(a), mv = mvs[Math.max(0, Math.min(mvs.length - 1, C[s].i | 0))], lines = [who(s) + nm(a) + "의 " + mv.n + "!"];
      if (mv.buff) { if (L.buf[s] >= 3) lines.push("더 이상 오르지 않는다!"); else { L.buf[s]++; lines.push(who(s) + nm(a) + "의 공격력이 올라갔다!"); } push({ s: lines, fx: { k: "buff", side: s === L.side ? "me" : "foe" } }); return; }
      if (R() < .05) { lines.push("하지만 빗나갔다!"); push({ s: lines }); return; }
      var A = stats(a), D = stats(d), crit = R() < .07, roll = .85 + R() * .15;
      var n = Math.max(1, Math.round(((a.lv * .4 + 2) * mv.p * (A.atk * (1 + .25 * L.buf[s])) / Math.max(1, D.def) / 28 + 2) * roll * (crit ? 1.5 : 1) * (mv.t === SP[a.id].t ? 1.15 : 1)));
      d.hp = Math.max(0, d.hp - n); var after = []; if (crit) after.push("급소에 맞았다!"); if (d.hp <= 0) after.push((1 - s === L.side ? "" : L.n + "의 ") + nm(d) + josa(nm(d), "은", "는") + " 쓰러졌다!");
      push({ s: lines, hit: { d: d, hp: d.hp }, after: after, fx: { k: "hit", side: s === L.side ? "me" : "foe" } });
    });
    /* 계산은 끝났으니 HP·자리를 라운드 시작 상태로 되돌리고, 사건마다 다시 반영하며 보여 준다 */
    var fa = L.a.slice(), fb = L.buf.slice(); ev.forEach(function (e) { if (e.hit) e.hit.d.hp = e.hit.d._hp0; });
    L.a = a0; L.buf = b0; lkSync(); ev.end = { a: fa, b: fb };
    lkPlay(ev, 0);
  }
  function lkPlay(ev, k) {
    var L = LK.B; if (!L || !BT) return;
    if (k >= ev.length) { if (ev.end) { L.a = ev.end.a; L.buf = ev.end.b; } lkSync(); lkAfter(); return; }
    var e = ev[k], show = function () { L.a = e.a.slice(); L.buf = e.b.slice(); lkSync(); };
    if (e.sw) show();
    say(e.s, function () { if (e.hit) e.hit.d.hp = e.hit.hp; show(); if (e.fx) BT.fx = { k: e.fx.k, side: e.fx.side, t: T }; boxes(); if (e.after && e.after.length) say(e.after, function () { lkPlay(ev, k + 1); }); else lkPlay(ev, k + 1); });
  }
  function lkAfter() {
    var L = LK.B, alive = [0, 1].map(function (s) { return L.T[s].some(function (m) { return m.hp > 0; }); });
    if (!alive[0] || !alive[1]) { var me = alive[L.side], op = alive[1 - L.side]; lkFinish(me && !op ? 1 : !me && op ? -1 : 0); return; }
    var down = [0, 1].map(function (s) { return L.T[s][L.a[s]].hp <= 0; });
    if (down[0] || down[1]) { L.need = down;
      if (down[L.side]) { partyMenu(function (i) { if (W.party[i].hp <= 0) { toast("지쳐서 싸울 수 없어요"); return; } lkChoose({ k: "sw", i: i }); }, null); MENU.title = "다음 바이트링을 고르세요"; MENU.back = null; drawMenu(); }
      else lkWaitMenu();
      lkCheck(); return; }
    battleMenu();
  }
  function lkFinish(res, pre) {
    var L = LK.B; if (!L) return; var S = BYT.S, lines = pre ? [pre] : [];
    if (res > 0) { lines.push(L.n + josa(L.n, "과", "와") + "의 통신대결에서 이겼다! 🎉"); if (S) S.bits += 30; lines.push("30 비트를 받았다!"); }
    else if (res < 0) lines.push(L.n + josa(L.n, "과", "와") + "의 통신대결에서 졌다…");
    else lines.push("무승부! 둘 다 대단한 승부였다.");
    lines.push("바이트링들의 체력이 원래대로 돌아왔다.");
    W.party = L.real; LK.B = null; closeMenu(); say(lines, function () { endBattle(); lkBeat(); lkLobby(); });
  }
  function lkGone() { if (!LK.B) return; lkFinish(1, LK.B.n + "의 연결이 끊어졌다."); }

  /* ---------- 열기/닫기 ---------- */
  function open() {
    BYT = window.BYT; var S = BYT && BYT.S; if (!S || S.blank) return false;
    if (!root) { buildMap(); buildDom(); }
    if (!S.world || !S.world.party || S.world.we !== WEPOCH) { S.world = newWorld(S.mon && S.mon.sp); W = S.world; ON = true; root.classList.add("on"); place(); fixPos(); hud(); save();
      say(["바이트링 월드의 랜드에 온 걸 환영해!", "새싹마을 위쪽 하얀 지붕 건물이 바이트링 연구소야.", "단비 박사님이 기다리고 계셔. 첫 바이트링을 받으러 가 보자!"]);
    } else { W = S.world; if (W.mapv !== 2) { W.mapv = 2; W.x = 14; W.y = 87; W.dir = "u"; W.heal = null; W.beaten = {}; W.vis = ["t0"]; W.rv = {}; W.leg = {}; W.startLi = SP[W.party[0].id].li; setTimeout(function () { say(["섬이 훨씬 넓어졌어요! 마을 10곳과 체육관 8곳이 생겼어요.", "지금까지 모은 바이트링과 배지는 그대로예요. 새싹마을에서 다시 출발해요."]); }, 300); }
      var BMIG = {"물결 배지": "수성 배지", "번쩍 배지": "금성 배지", "새싹 배지": "지구 배지", "바위 배지": "화성 배지", "불꽃 배지": "목성 배지", "구름 배지": "토성 배지", "달빛 배지": "천왕성 배지", "그림자 배지": "해왕성 배지"}; W.badges = (W.badges || []).map(function (b) { return BMIG[b] || b; }); W.vis = W.vis || ["t0"]; W.rv = W.rv || {}; W.bag = W.bag || { cap: 0, pot: 0 }; W.beaten = W.beaten || {}; W.seen = W.seen || []; W.caught = W.caught || []; W.badges = W.badges || []; W.box = W.box || []; ON = true; root.classList.add("on"); place(); fixPos(); hud(); }
    window.WORLD.on = true; requestAnimationFrame(loop); return true;
  }
  function fixPos() {
    var hb = BLD.filter(function (b) { return b.k === "heal" && b.town === "t0"; })[0];
    if (!W.heal || !(MAP[W.heal[1] - 1] && MAP[W.heal[1] - 1][W.heal[0]] === "D")) W.heal = [hb.door[0], hb.door[1] + 1];
    if (me.surf) return; var ok = function (x, y) { return MAP[y] && ".,=FB".indexOf(MAP[y][x]) >= 0 && !npcAt(x, y); };
    if (ok(me.x, me.y)) return;
    for (var r = 1; r < 12; r++) for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) if (ok(me.x + dx, me.y + dy)) { me.x += dx; me.y += dy; me.px = me.x * TS; me.py = me.y * TS; folReset(); return; }
  }
  function place() { me.x = W.x; me.y = W.y; me.dir = W.dir || "d"; me.px = me.x * TS; me.py = me.y * TS; me.moving = 0; folReset(); me.surf = MAP[me.y] && MAP[me.y][me.x] === "W" ? 1 : 0; lastArea = area(me.x, me.y); ui.wArea.textContent = lastArea; }
  function close() { if (!root) return; if (LK.B) { lkSend({ k: "c", to: LK.B.op, key: "r" + LK.B.r, c: { k: "quit" } }); W.party = LK.B.real; LK.B = null; BT = null; boxes(); } lkLeave(); save(); ON = false; held = null; root.classList.remove("on"); window.WORLD.on = false; if (window.BYT && BYT.onClose) BYT.onClose(); }
  window.WORLD = { on: false, open: open, close: close, _sp: SP, _dex: DEXO, _sprite: spriteOf, _st: function () { return { me: me, W: W, BT: BT, Q: Q, MENU: MENU, RV: RV, CUT: CUT }; }, _bld: function () { return BLD; }, _oil: function () { return oilPos(); }, _in: function (k, id) { var b = BLD.filter(function (q) { return q.k === k && (!id || q.id === id); })[0]; if (b) { me.x = b.door[0]; me.y = b.door[1] + 1; enterInside(b); } return !!b; }, _IN: function () { return IN; }, _wild: function (ri) { var r = ROUTES[ri || 0]; startWild({ lv: r.lv, pool: pool(r.wild) }); }, _go: function (x, y) { if (IN) IN = null; me.x = x; me.y = y; me.px = x * TS; me.py = y * TS; folReset(); arriveQuiet(); }, _map: function () { return MAP; }, _towns: TOWNS, _routes: ROUTES, _npc: function () { return NPC; }, _leg: function (i) { startLegend(LEGS[i]); }, _legs: LEGS, _press: press };
})();
