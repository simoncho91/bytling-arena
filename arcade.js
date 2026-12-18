/* 바이트링 아케이드: 미로에서 물풍선을 놓아 상대를 물방울에 가두는 대전 모드.
   물풍선 대전이라는 장르 방식만 참고하고, 맵·아이템·캐릭터·그림·이름은 모두 이 게임 오리지널.
   본편(index.html)의 window.BYT 다리로 바이트링 그림·저장·비트를 같이 씀. */
(function () {
  "use strict";
  var TS = 32, GW = 15, GH = 13, P = 2;
  var BYT = null, root = null, cv = null, g = null, ui = {};
  var G = null, ON = false, last = 0, VIEW = "lobby";
  var PICK = { key: null, mode: "ffa", map: 0, diff: 1 };
  var DIRS = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
  var keyDirs = [], padDir = null;
  var COLORS = ["#c6f04a", "#ff5a6e", "#4fb4ff", "#ffc93a"];
  var TEAMC = ["#c6f04a", "#ff5a6e"];

  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function esc(v) { return String(v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function today() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }

  /* ---------- 맵 3종 (전부 오리지널 배치) ----------
     # 부서지지 않는 블록, w 물(지나갈 수 없음), ? 부서지는 블록 후보, . 빈칸, 1~4 시작 자리 */
  var MAPS = [
    { n: "새싹 정원", e: "🌱", d: "기둥 사이로 화분이 빽빽한 기본 맵", floor: ["#8fd468", "#84ca5d"], fill: .72,
      rows: ["1.???????????.2", ".#?#?#?#?#?#?#.", "???????????????", "?#?#?#?#?#?#?#?", "???????????????", "?#?#?#?#?#?#?#?", "??????.?.??????", "?#?#?#?#?#?#?#?", "???????????????", "?#?#?#?#?#?#?#?", "???????????????", ".#?#?#?#?#?#?#.", "3.???????????.4"] },
    { n: "번개 공장", e: "⚙️", d: "기계 덩어리가 길을 막는 좁은 공장", floor: ["#b9c0cc", "#aeb6c3"], fill: .72,
      rows: ["1..??#???#??..2", ".##?????????##.", ".#??##???##??#.", "???????#???????", "?#?##?????##?#?", "?#????###????#?", "???#?#???#?#???", "?#????###????#?", "?#?##?????##?#?", "???????#???????", ".#??##???##??#.", ".##?????????##.", "3..??#???#??..4"] },
    { n: "별빛 해변", e: "🏖", d: "가운데가 트인 모래밭, 양옆은 바다", floor: ["#f3dca0", "#ecd294"], fill: .7,
      rows: ["1.????www????.2", ".#??#?????#??#.", "??????#.#??????", "?#?#???????#?#?", "w????#???#????w", "ww???#.?.#???ww", "www?#.....#?www", "ww???#.?.#???ww", "w????#???#????w", "?#?#???????#?#?", "??????#.#??????", ".#??#?????#??#.", "3.????www????.4"] }
  ];
  var ITEMS = {
    bomb: { n: "물풍선 +1", w: 32 }, range: { n: "물줄기 +1", w: 32 }, speed: { n: "번개신 (빨라짐)", w: 22 },
    needle: { n: "탈출핀 (물방울 터뜨리고 나오기)", w: 8 }, max: { n: "황금 물줄기 (물줄기 최대)", w: 4 }
  };
  var CAP = { bombs: 7, range: 7, spd: 5 };
  var PERK = { "불": ["range", "물줄기 +1로 시작"], "어둠": ["range", "물줄기 +1로 시작"], "물": ["bomb", "물풍선 +1로 시작"], "유령": ["bomb", "물풍선 +1로 시작"],
    "번개": ["speed", "조금 더 빠름"], "바람": ["speed", "조금 더 빠름"], "풀": ["needle", "탈출핀 1개로 시작"], "요정": ["needle", "탈출핀 1개로 시작"], "바위": ["tough", "물방울 속에서 1.5초 더 버팀"] };
  var DIFF = [{ n: "쉬움", cd: .32, miss: .35 }, { n: "보통", cd: .12, miss: .12 }, { n: "어려움", cd: 0, miss: 0 }];
  var BASE = ["volti", "toro", "nimu", "modak", "ipsae", "lumi", "kkam", "mong", "gitto"];

  /* ---------- 소리 (짧은 합성음) ---------- */
  var AC = null, MUTE = false;
  try { MUTE = localStorage.getItem("bytling-arcade-mute") === "1"; } catch (e) {}
  function snd(kind) {
    if (MUTE) return;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    var t = AC.currentTime, o = AC.createOscillator(), v = AC.createGain(); o.connect(v); v.connect(AC.destination);
    var S = { place: [220, 140, .09, "sine", .25], boom: [160, 60, .25, "triangle", .35], item: [660, 1320, .12, "square", .08], trap: [300, 520, .3, "sine", .2], pop: [900, 300, .12, "sine", .3], go: [520, 1040, .25, "square", .08], save: [520, 780, .15, "sine", .2] }[kind];
    if (!S) return; o.type = S[3]; o.frequency.setValueAtTime(S[0], t); o.frequency.exponentialRampToValueAtTime(S[1], t + S[2]);
    v.gain.setValueAtTime(S[4], t); v.gain.exponentialRampToValueAtTime(.001, t + S[2] + .05); o.start(t); o.stop(t + S[2] + .06);
    if (kind === "boom") { var n = AC.createBufferSource(), b = AC.createBuffer(1, AC.sampleRate * .25, AC.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); n.buffer = b; var f = AC.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900; var nv = AC.createGain(); nv.gain.value = .25; n.connect(f); f.connect(nv); nv.connect(AC.destination); n.start(t); }
  }

  /* ---------- 캐릭터(바이트링) ---------- */
  function roster() {
    var S = BYT.S, SPC = BYT.SPECIES || {}, out = [];
    var mine = BYT.myKey ? BYT.myKey() : null, mt = S && S.mon && SPC[S.mon.sp] ? SPC[S.mon.sp].type : null;
    if (mine && /^egg:/.test(mine)) mine = null;
    if (mine && mt) out.push({ key: mine, name: (BYT.myName && BYT.myName()) || "내 바이트링", type: mt, mine: 1 });
    BASE.forEach(function (k) { if (SPC[k] && k !== mine) out.push({ key: k, name: SPC[k].name, type: SPC[k].type }); });
    return out;
  }
  var SCACHE = {};
  function spr(key) { if (SCACHE[key]) return SCACHE[key]; var c = BYT.spr ? BYT.spr(key) : null; if (!c) { c = document.createElement("canvas"); c.width = c.height = 16; } return SCACHE[key] = c; }
  var FLIP = {};
  function sprF(key) { if (FLIP[key]) return FLIP[key]; var s = spr(key), c = document.createElement("canvas"); c.width = s.width; c.height = s.height; var x = c.getContext("2d"); x.translate(s.width, 0); x.scale(-1, 1); x.drawImage(s, 0, 0); return FLIP[key] = c; }

  /* ---------- 게임 만들기 ---------- */
  function newGame() {
    var M = MAPS[PICK.map === -1 ? rnd(0, MAPS.length - 1) : PICK.map], grid = [], spawns = {};
    for (var y = 0; y < GH; y++) { grid.push([]); for (var x = 0; x < GW; x++) {
      var ch = M.rows[y][x], v = 0;
      if (ch === "#") v = 1; else if (ch === "w") v = 3; else if (ch === "?") v = Math.random() < M.fill ? 2 : 0;
      if ("1234".indexOf(ch) >= 0) spawns[ch] = [x, y];
      grid[y].push(v);
    } }
    var R = roster(), me = R.filter(function (r) { return r.key === PICK.key; })[0] || R[0];
    var others = R.filter(function (r) { return r.key !== me.key && !r.mine; }).sort(function () { return Math.random() - .5; });
    var team = PICK.mode === "team";
    /* 팀전: 나(1)+짝꿍(3) 대 상대(2,4) */
    var order = team ? ["1", "3", "2", "4"] : ["1", "2", "3", "4"];
    var players = [me, others[0], others[1], others[2]].map(function (r, i) {
      var sp = spawns[order[i]], p = { i: i, key: r.key, name: i === 0 ? r.name : r.name, type: r.type, team: team ? (i < 2 ? 0 : 1) : i,
        x: sp[0], y: sp[1], dir: "d", bombs: 1, range: 1, spd: 0, needle: 0, trapMax: 4.2, placed: 0, st: "ok", trapT: 0, popT: 0, inv: 0,
        col: team ? TEAMC[i < 2 ? 0 : 1] : COLORS[i], ai: i === 0 ? null : { cd: 0, tx: sp[0], ty: sp[1], fx: sp[0], fy: sp[1], wait: 0 }, walk: 0, kills: 0, saves: 0, outAt: 0 };
      var pk = PERK[r.type]; if (pk) { if (pk[0] === "range") p.range++; else if (pk[0] === "bomb") p.bombs++; else if (pk[0] === "speed") p.spd++; else if (pk[0] === "needle") p.needle++; else if (pk[0] === "tough") p.trapMax += 1.5; }
      return p;
    });
    if (team) { players[1].name = players[1].name + " (짝꿍)"; }
    G = { M: M, grid: grid, items: {}, balloons: [], splash: [], fx: [], dying: [], players: players, t: 0, limit: 180, phase: "ready", readyT: 2.6, endT: 0, team: team, diff: DIFF[PICK.diff], result: null, shake: 0 };
  }

  /* ---------- 칸 도우미 ---------- */
  function inb(x, y) { return x >= 0 && y >= 0 && x < GW && y < GH; }
  function balloonAt(x, y) { for (var i = 0; i < G.balloons.length; i++) { var b = G.balloons[i]; if (b.x === x && b.y === y) return b; } return null; }
  function freeFor(p, x, y) { if (!inb(x, y) || G.grid[y][x]) return false; var b = balloonAt(x, y); return !b || b.pass.indexOf(p.i) >= 0; }
  function speedOf(p) { return p.st === "trap" ? .75 : 3.0 + .55 * p.spd; }
  function alive(p) { return p.st === "ok" || p.st === "trap"; }
  function enemies(p, q) { return p.team !== q.team; }

  /* ---------- 이동 (모서리에서 미끄러지듯 돌기) ---------- */
  function move(p, d, dt) {
    var v = DIRS[d]; if (!v) return; p.dir = d; var sp = speedOf(p) * dt, cx = Math.round(p.x), cy = Math.round(p.y);
    var hz = v[0] !== 0, off = hz ? p.y - cy : p.x - cx;
    var aX = cx + v[0], aY = cy + v[1];
    if (Math.abs(off) > .001) {
      var s = Math.sign(off), side = hz ? freeFor(p, aX, cy + s) && freeFor(p, cx, cy + s) : freeFor(p, cx + s, aY) && freeFor(p, cx + s, cy);
      if (!freeFor(p, aX, aY) && side) { /* 막힌 모서리: 옆줄 쪽으로 미끄러짐 */
        var tgt = s, room = 1 - Math.abs(off), st = Math.min(sp, room); if (hz) p.y += tgt * st; else p.x += tgt * st; p.walk += dt; return;
      }
      var st2 = Math.min(Math.abs(off), sp); if (hz) p.y -= s * st2; else p.x -= s * st2; sp -= st2; p.walk += dt;
      if (sp <= 0) return;
    }
    var o = hz ? p.x - cx : p.y - cy;
    if (freeFor(p, aX, aY)) { if (hz) p.x += v[0] * sp; else p.y += v[1] * sp; p.walk += dt; }
    else if (o * (hz ? v[0] : v[1]) < 0) { var st3 = Math.min(sp, Math.abs(o)); if (hz) p.x += v[0] * st3; else p.y += v[1] * st3; p.walk += dt; }
  }

  /* ---------- 물풍선 ---------- */
  function place(p) {
    if (p.st !== "ok" || p.placed >= p.bombs) return false;
    var x = Math.round(p.x), y = Math.round(p.y); if (balloonAt(x, y) || G.grid[y][x]) return false;
    var pass = G.players.filter(function (q) { return alive(q) && Math.abs(q.x - x) < 1 && Math.abs(q.y - y) < 1; }).map(function (q) { return q.i; });
    G.balloons.push({ x: x, y: y, t: 2.6, range: p.range, owner: p.i, pass: pass, born: G.t }); p.placed++; snd("place"); return true;
  }
  function wet(x, y, part, end, ow) { G.splash.push({ x: x, y: y, t: .55, part: part, end: end, ow: ow }); }
  function explode(b) {
    var k = G.balloons.indexOf(b); if (k < 0) return; G.balloons.splice(k, 1); var o = G.players[b.owner]; if (o) o.placed = Math.max(0, o.placed - 1);
    wet(b.x, b.y, "c", 0, b.owner); snd("boom"); G.shake = Math.max(G.shake, .12);
    ["u", "d", "l", "r"].forEach(function (d) {
      var v = DIRS[d];
      for (var i = 1; i <= b.range; i++) {
        var x = b.x + v[0] * i, y = b.y + v[1] * i; if (!inb(x, y)) break; var c = G.grid[y][x];
        if (c === 1 || c === 3) break;
        if (c === 2) { breakBlock(x, y); wet(x, y, d, 1, b.owner); break; }
        var bb = balloonAt(x, y); if (bb) { bb.t = Math.min(bb.t, .05); wet(x, y, d, 1, b.owner); break; }
        var it = G.items[x + "," + y]; if (it && G.t - it.born > .6) { delete G.items[x + "," + y]; G.fx.push({ k: "puff", x: x, y: y, t: .4 }); }
        wet(x, y, d, i === b.range, b.owner);
      }
    });
  }
  function breakBlock(x, y) {
    G.grid[y][x] = 0; G.dying.push({ x: x, y: y, t: .35 });
    if (Math.random() < .5) { var tot = 0, k; for (k in ITEMS) tot += ITEMS[k].w; var r = Math.random() * tot; for (k in ITEMS) { r -= ITEMS[k].w; if (r <= 0) break; } G.items[x + "," + y] = { k: k, born: G.t }; }
  }
  function useNeedle(p) { if (p.st !== "trap" || p.needle <= 0) return false; p.needle--; p.st = "ok"; p.inv = 1; G.fx.push({ k: "pop", x: p.x, y: p.y, t: .4 }); snd("pop"); return true; }

  /* ---------- 한 프레임 ---------- */
  function update(dt) {
    if (!G) return;
    if (G.phase === "ready") { G.readyT -= dt; if (G.readyT <= 0) { G.phase = "play"; snd("go"); } return; }
    G.t += dt; if (G.shake > 0) G.shake -= dt;
    G.fx = G.fx.filter(function (f) { f.t -= dt; return f.t > 0; });
    G.dying = G.dying.filter(function (f) { f.t -= dt; return f.t > 0; });
    if (G.phase === "end") { G.endT += dt; G.splash = G.splash.filter(function (s) { s.t -= dt; return s.t > 0; }); return; }
    /* 물풍선 시계 */
    G.balloons.slice().forEach(function (b) { b.t -= dt; b.pass = b.pass.filter(function (i) { var q = G.players[i]; return Math.abs(q.x - b.x) < .99 && Math.abs(q.y - b.y) < .99; }); });
    for (var guard = 0; guard < 40; guard++) { var due = G.balloons.filter(function (b) { return b.t <= 0; })[0]; if (!due) break; explode(due); }
    G.splash = G.splash.filter(function (s) { s.t -= dt; return s.t > 0; });
    /* 움직임 */
    G.players.forEach(function (p) {
      if (p.inv > 0) p.inv -= dt;
      if (p.st === "pop") { p.popT -= dt; if (p.popT <= 0) { p.st = "out"; } return; }
      if (p.st === "out") return;
      if (p.ai) aiStep(p, dt); else { var d = padDir || keyDirs[keyDirs.length - 1]; if (d) move(p, d, dt); }
      if (p.st === "trap") { p.trapT -= dt; if (p.trapT <= 0) burst(p, null); }
    });
    /* 물줄기에 닿으면 물방울에 갇힘 */
    G.players.forEach(function (p) {
      if (p.st !== "ok" || p.inv > 0) return; var x = Math.round(p.x), y = Math.round(p.y);
      var hit = G.splash.filter(function (s) { return s.x === x && s.y === y && s.t > .12; })[0]; if (hit) { p.by = hit.ow; p.st = "trap"; p.trapT = p.trapMax; snd("trap"); }
    });
    /* 갇힌 바이트링 건드리기: 상대면 펑, 같은 편이면 구출 */
    G.players.forEach(function (p) {
      if (p.st !== "trap") return;
      G.players.forEach(function (q) {
        if (q === p || q.st !== "ok" || p.st !== "trap") return; if (Math.abs(q.x - p.x) > .65 || Math.abs(q.y - p.y) > .65) return;
        if (enemies(p, q)) burst(p, q); else { p.st = "ok"; p.inv = 1; q.saves++; G.fx.push({ k: "pop", x: p.x, y: p.y, t: .4 }); G.fx.push({ k: "txt", s: "구출!", x: p.x, y: p.y, t: 1 }); snd("pop"); }
      });
    });
    /* 아이템 */
    G.players.forEach(function (p) {
      if (p.st !== "ok") return; var k = Math.round(p.x) + "," + Math.round(p.y), it = G.items[k]; if (!it) return; delete G.items[k];
      if (it.k === "bomb") p.bombs = Math.min(CAP.bombs, p.bombs + 1); else if (it.k === "range") p.range = Math.min(CAP.range, p.range + 1);
      else if (it.k === "speed") p.spd = Math.min(CAP.spd, p.spd + 1); else if (it.k === "max") p.range = CAP.range; else if (it.k === "needle") p.needle = Math.min(3, p.needle + 1);
      if (!p.ai) { snd("item"); G.fx.push({ k: "txt", s: ITEMS[it.k].n.split(" (")[0], x: p.x, y: p.y, t: 1 }); }
      hudDirty = 1;
    });
    /* 끝났나? */
    var teams = {}; G.players.forEach(function (p) { if (alive(p)) teams[p.team] = (teams[p.team] || 0) + (p.st === "ok" ? 1 : .01); });
    var tk = Object.keys(teams), done = tk.length === 0 || (tk.length === 1 && teams[tk[0]] >= 1) || G.t >= G.limit;
    if (!done) return;
    if (G.t >= G.limit) { /* 시간 끝: 살아남은 수가 가장 많은 편이 이김, 같으면 무승부 */
      var best = -1, who = null, tie = false; tk.forEach(function (k) { var n = Math.floor(teams[k] + .5); if (n > best) { best = n; who = +k; tie = false; } else if (n === best) tie = true; });
      finish(tie || who === null ? null : who, 1); return; }
    finish(tk.length === 1 && teams[tk[0]] >= 1 ? +tk[0] : null);
  }
  function burst(p, by) {
    p.st = "pop"; p.popT = .6; p.outAt = G.t; G.fx.push({ k: "pop", x: p.x, y: p.y, t: .5 }); G.fx.push({ k: "txt", s: "퐁!", x: p.x, y: p.y, t: 1 }); snd("pop");
    if (by) by.kills++; hudDirty = 1;
  }

  /* ---------- 결과와 보상 ---------- */
  function finish(winTeam, timeUp) {
    G.timeUp = !!timeUp; G.phase = "end"; G.endT = 0; var me = G.players[0], S = BYT.S, A = S.arcade = S.arcade || { w: 0, l: 0, d: 0, day: "", paid: 0 };
    if (A.day !== today()) { A.day = today(); A.paid = 0; }
    var res = winTeam === null ? 0 : winTeam === me.team ? 1 : -1, gain = 0;
    if (res > 0) { A.w++; if (A.paid < 10) { gain = G.team ? 15 : 20; A.paid++; } }
    else if (res < 0) A.l++; else { A.d++; if (A.paid < 10) gain = 3; }
    S.bits = (S.bits || 0) + gain; G.result = { res: res, gain: gain, winTeam: winTeam }; BYT.save(); hudDirty = 1;
    setTimeout(showResult, 1100);
  }
  function showResult() {
    if (!G || !G.result) return; var r = G.result, A = BYT.S.arcade;
    var rank = G.players.slice().sort(function (a, b) { var av = alive(a) ? 1e9 : a.outAt, bv = alive(b) ? 1e9 : b.outAt; return bv - av; });
    var head = r.res > 0 ? "🏆 승리!" : r.res < 0 ? "💦 패배…" : "🤝 무승부";
    var sub = G.timeUp ? (r.res ? "시간이 다 됐어요. 살아남은 수로 판정!" : "시간이 다 됐어요. 살아남은 수가 같아요.") : r.res > 0 ? (G.team ? "우리 팀이 이겼어요!" : "마지막까지 살아남았어요!") : r.res < 0 ? (G.team ? "상대 팀이 이겼어요." : "물방울에 갇혀 버렸어요.") : "모두 같이 터졌어요.";
    ui.res.innerHTML = '<div class="acard"><h3>' + head + '</h3><p>' + sub + '</p>'
      + '<ol class="arank">' + rank.map(function (p) { return '<li style="--c:' + p.col + '"><canvas width="16" height="16" data-k="' + esc(p.key) + '"></canvas><b>' + esc(p.name) + (p.ai ? "" : " (나)") + '</b><small>펑 ' + p.kills + ' · 구출 ' + p.saves + '</small></li>'; }).join("") + '</ol>'
      + '<p class="again">' + (r.gain ? '+' + r.gain + ' 비트를 받았어요! ' : (A.paid >= 10 && r.res >= 0 ? '오늘 보상은 다 받았어요. ' : '')) + '<small>전적 ' + A.w + '승 ' + A.l + '패 ' + A.d + '무 · 오늘 보상 ' + A.paid + '/10</small></p>'
      + '<div class="arow"><button class="abtn lm" id="aAgain">한 판 더</button><button class="abtn" id="aLobby">대기실로</button></div></div>';
    ui.res.hidden = false; paintMini(ui.res);
  }

  /* ---------- AI ---------- */
  function cover(b, out, eff) {
    out.push([b.x, b.y, eff]);
    ["u", "d", "l", "r"].forEach(function (d) { var v = DIRS[d]; for (var i = 1; i <= b.range; i++) { var x = b.x + v[0] * i, y = b.y + v[1] * i; if (!inb(x, y)) break; var c = G.grid[y][x]; if (c === 1 || c === 3) break; out.push([x, y, eff]); if (c === 2 || balloonAt(x, y)) break; } });
  }
  /* 칸마다 "젖는 시각" (Infinity = 안전) */
  function danger(extra) {
    var D = []; for (var y = 0; y < GH; y++) { D.push(new Array(GW).fill(Infinity)); }
    G.splash.forEach(function (s) { if (s.t > .05) D[s.y][s.x] = -s.t; /* 음수: 지금 젖어 있고 |값| 동안 더 젖음 */ });
    var bl = G.balloons.map(function (b) { return { x: b.x, y: b.y, range: b.range, t: b.t }; }); if (extra) bl.push(extra);
    for (var it = 0; it < 4; it++) bl.forEach(function (b) { var o = []; cover(b, o, b.t); o.forEach(function (c) { bl.forEach(function (q) { if (q !== b && q.x === c[0] && q.y === c[1] && q.t > b.t) q.t = b.t; }); }); });
    bl.forEach(function (b) { var o = []; cover(b, o, b.t); o.forEach(function (c) { var cur = D[c[1]][c[0]]; if (cur >= 0 && c[2] < cur) D[c[1]][c[0]] = c[2]; }); });
    return D;
  }
  function okAt(D, x, y, arr, stay) { var d = D[y][x]; if (d === Infinity) return true; if (d < 0) return arr > -d + .05; return arr + stay < d - .1 || arr > d + .6; }
  function passable(p, x, y, sx, sy) { if (!inb(x, y) || G.grid[y][x]) return false; if (x === sx && y === sy) return true; var b = balloonAt(x, y); return !b || b.pass.indexOf(p.i) >= 0; }
  /* 시간까지 따지는 길찾기. goal(x,y)가 참인 가장 가까운 칸으로 가는 첫 걸음과 거리 */
  function bfs(p, D, goal, strict, maxd) {
    var sx = Math.round(p.x), sy = Math.round(p.y), sp = 1 / speedOf(p), seen = {}, q = [[sx, sy, 0, null]]; seen[sx + "," + sy] = 1;
    while (q.length) {
      var c = q.shift();
      if (c[2] > 0 && goal(c[0], c[1])) return { first: c[3], dist: c[2], x: c[0], y: c[1] };
      if (c[2] >= (maxd || 40)) continue;
      for (var d in DIRS) {
        var nx = c[0] + DIRS[d][0], ny = c[1] + DIRS[d][1], k = nx + "," + ny; if (seen[k] || !passable(p, nx, ny, sx, sy)) continue;
        var arr = (c[2] + 1) * sp; if (strict ? D[ny][nx] !== Infinity : !okAt(D, nx, ny, arr, sp)) continue;
        seen[k] = 1; q.push([nx, ny, c[2] + 1, c[3] || d]);
      }
    }
    return null;
  }
  function enemyInLine(p, x, y) {
    return G.players.some(function (q) {
      if (!enemies(p, q) || q.st !== "ok") return false; var qx = Math.round(q.x), qy = Math.round(q.y);
      if (qx !== x && qy !== y) return false; var dist = Math.abs(qx - x) + Math.abs(qy - y); if (dist > p.range) return false;
      var sx = Math.sign(qx - x), sy = Math.sign(qy - y); for (var i = 1; i < dist; i++) { var c = G.grid[y + sy * i][x + sx * i]; if (c) return false; }
      return true;
    });
  }
  function enemyNear(p, x, y, r) { return G.players.some(function (q) { return enemies(p, q) && q.st === "ok" && Math.abs(q.x - x) + Math.abs(q.y - y) <= r; }); }
  function softNear(x, y) { for (var d in DIRS) { var nx = x + DIRS[d][0], ny = y + DIRS[d][1]; if (inb(nx, ny) && G.grid[ny][nx] === 2) return true; } return false; }
  function aiStep(p, dt) {
    var A = p.ai;
    /* 목표 칸으로 이동 중이면 계속 */
    if (A.tx !== Math.round(p.x) || A.ty !== Math.round(p.y) || Math.abs(p.x - A.tx) > .001 || Math.abs(p.y - A.ty) > .001) {
      if (!passable(p, A.tx, A.ty, A.fx, A.fy) && !(Math.abs(p.x - A.tx) < .5 && Math.abs(p.y - A.ty) < .5)) { A.tx = A.fx; A.ty = A.fy; }
      var dx = A.tx - p.x, dy = A.ty - p.y, st = speedOf(p) * dt, dist = Math.abs(dx) + Math.abs(dy);
      if (dist <= st) { p.x = A.tx; p.y = A.ty; } else { if (Math.abs(dx) > .001) { p.x += Math.sign(dx) * st; p.dir = dx > 0 ? "r" : "l"; } else { p.y += Math.sign(dy) * st; p.dir = dy > 0 ? "d" : "u"; } }
      p.walk += dt; return;
    }
    if (A.cd > 0) { A.cd -= dt; return; }
    A.cd = G.diff.cd * (.5 + Math.random());
    var x = Math.round(p.x), y = Math.round(p.y), D = danger(), go = null;
    if (p.st === "trap") {
      A.wait += dt + A.cd; if (p.needle > 0 && A.wait > .5 + Math.random()) { useNeedle(p); A.wait = 0; return; }
      var mate = bfs(p, D, function (ax, ay) { return G.players.some(function (q) { return q !== p && q.st === "ok" && !enemies(p, q) && Math.round(q.x) === ax && Math.round(q.y) === ay; }); }, false, 20);
      if (mate) step(p, mate.first); return;
    }
    A.wait = 0;
    if (D[y][x] !== Infinity) { go = bfs(p, D, function (ax, ay) { return D[ay][ax] === Infinity; }, false, 30) || bfs(p, D, function (ax, ay) { return D[ay][ax] > D[y][x] + .3; }, false, 30); if (go) step(p, go.first); A.cd = 0; return; }
    var miss = Math.random() < G.diff.miss;
    /* 갇힌 상대 터뜨리기 / 같은 편 구하기 */
    go = bfs(p, D, function (ax, ay) { return G.players.some(function (q) { return q.st === "trap" && Math.round(q.x) === ax && Math.round(q.y) === ay; }); }, false, miss ? 4 : 14);
    if (go) { step(p, go.first); return; }
    /* 물풍선 놓기: 피할 곳이 있을 때만 */
    if (p.placed < p.bombs && !balloonAt(x, y) && (enemyInLine(p, x, y) && !miss || softNear(x, y) && Math.random() < .85)) {
      var D2 = danger({ x: x, y: y, range: p.range, t: 2.6 }), esc2 = bfs(p, D2, function (ax, ay) { return D2[ay][ax] === Infinity; }, false, 12);
      if (esc2 && esc2.dist / speedOf(p) < 1.7) { place(p); step(p, esc2.first); return; }
    }
    /* 아이템 */
    go = bfs(p, D, function (ax, ay) { return !!G.items[ax + "," + ay]; }, true, miss ? 3 : 9);
    if (go) { step(p, go.first); return; }
    /* 상자 옆으로, 상자가 없으면 상대 쪽으로 */
    var hasSoft = G.grid.some(function (r) { return r.indexOf(2) >= 0; });
    go = bfs(p, D, function (ax, ay) { return softNear(ax, ay) && !balloonAt(ax, ay) && Math.random() < .9; }, true, 30);
    if (go && (hasSoft && (Math.random() < .7 || p.placed >= p.bombs))) { step(p, go.first); return; }
    go = bfs(p, D, function (ax, ay) { return enemyInLine(p, ax, ay); }, true, 30);
    if (go && Math.random() < .8) { step(p, go.first); return; }
    if (go === null && softNear(x, y) === false) { var ds = Object.keys(DIRS).filter(function (d) { var nx = x + DIRS[d][0], ny = y + DIRS[d][1]; return passable(p, nx, ny, x, y) && D[ny][nx] === Infinity; }); if (ds.length) step(p, pick(ds)); }
  }
  function step(p, d) { if (!d) return; var A = p.ai; A.fx = Math.round(p.x); A.fy = Math.round(p.y); A.tx = A.fx + DIRS[d][0]; A.ty = A.fy + DIRS[d][1]; p.dir = d; }

  /* ---------- 그리기 ---------- */
  function px(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }
  function drawFloor() {
    var F = G.M.floor; for (var y = 0; y < GH; y++) for (var x = 0; x < GW; x++) { px(x * TS, y * TS, TS, TS, F[(x + y) % 2]);
      var mi = G.M.n; if (mi === "새싹 정원" && (x * 7 + y * 3) % 5 === 0) { px(x * TS + 8, y * TS + 20, P, P * 2, "#6fb04a"); px(x * TS + 12, y * TS + 18, P, P * 3, "#6fb04a"); }
      if (mi === "번개 공장") { px(x * TS, y * TS, TS, P, "rgba(0,0,0,.06)"); px(x * TS, y * TS, P, TS, "rgba(0,0,0,.06)"); if ((x + y) % 4 === 0) { px(x * TS + 4, y * TS + 4, P, P, "#8f97a6"); px(x * TS + 26, y * TS + 26, P, P, "#8f97a6"); } }
      if (mi === "별빛 해변" && (x * 5 + y * 11) % 7 === 0) { px(x * TS + 10, y * TS + 12, P, P, "#d8bf80"); px(x * TS + 20, y * TS + 22, P, P, "#fff4d0"); }
    }
  }
  function drawHard(x, y) {
    var X = x * TS, Y = y * TS, n = G.M.n;
    if (n === "새싹 정원") { px(X + 2, Y + 6, 28, 26, "#2f7a3a"); px(X + 4, Y + 2, 24, 24, "#3f9a46"); px(X + 6, Y + 4, 8, 6, "#5fbe5a"); px(X + 18, Y + 12, 6, 4, "#5fbe5a"); px(X + 4, Y + 26, 24, 4, "#245c2c"); px(X + 12, Y + 28, 8, 4, "#7a4a2a"); }
    else if (n === "번개 공장") { px(X + 1, Y + 4, 30, 28, "#4a5262"); px(X + 2, Y + 1, 28, 25, "#6b7486"); px(X + 4, Y + 3, 24, 2, "#8a94a8"); px(X + 9, Y + 9, 14, 10, "#2b3140"); px(X + 11, Y + 11, 10, 6, (Math.floor(G.t * 2 + x + y) % 3) ? "#c6f04a" : "#7fa02a"); [[4, 5], [26, 5], [4, 22], [26, 22]].forEach(function (b) { px(X + b[0], Y + b[1], P, P, "#c9cfdb"); }); }
    else { px(X + 2, Y + 8, 28, 24, "#6d6a78"); px(X + 4, Y + 4, 24, 24, "#8e8a9a"); px(X + 6, Y + 6, 10, 6, "#b2aec0"); px(X + 18, Y + 16, 6, 6, "#76728a"); px(X + 2, Y + 28, 28, 4, "#55525f"); }
  }
  function drawWater(x, y) {
    var X = x * TS, Y = y * TS, t = G.t; px(X, Y, TS, TS, "#3fa9ff"); var o = Math.floor((t * 6 + x * 3 + y * 5) % 16);
    px(X + o, Y + 8, 10, P, "#9ad8ff"); px(X + ((o + 9) % 20), Y + 20, 10, P, "#9ad8ff");
    if (inb(x, y - 1) && G.grid[y - 1][x] !== 3) px(X, Y, TS, 3, "#fff4d0");
  }
  function drawSoft(x, y, sc) {
    var X = x * TS, Y = y * TS, n = G.M.n; g.save(); if (sc !== undefined) { g.translate(X + 16, Y + 16); g.scale(sc, sc); g.globalAlpha = sc; g.translate(-X - 16, -Y - 16); }
    if (n === "새싹 정원") { /* 새싹 화분 */ px(X + 6, Y + 14, 20, 16, "#c0603a"); px(X + 4, Y + 12, 24, 5, "#d8774a"); px(X + 8, Y + 18, 4, 10, "#d8774a"); px(X + 6, Y + 28, 20, 3, "#8a3a22"); px(X + 15, Y + 4, P, 9, "#3f9a3a"); px(X + 9, Y + 4, 6, 4, "#5cc84a"); px(X + 17, Y + 2, 7, 4, "#5cc84a"); }
    else if (n === "번개 공장") { /* 나무 상자 */ px(X + 3, Y + 4, 26, 27, "#8a5a2a"); px(X + 4, Y + 3, 24, 25, "#c08a4a"); px(X + 4, Y + 3, 24, 3, "#e0a860"); px(X + 4, Y + 14, 24, 3, "#8a5a2a"); px(X + 6, Y + 6, 3, 20, "#a8743a"); px(X + 23, Y + 6, 3, 20, "#a8743a"); px(X + 3, Y + 28, 26, 3, "#5a3a1a"); }
    else { /* 조개 바구니 */ px(X + 4, Y + 12, 24, 18, "#4fa8d8"); px(X + 3, Y + 10, 26, 4, "#7ad0ff"); px(X + 6, Y + 16, 20, 2, "#2f88b8"); px(X + 6, Y + 22, 20, 2, "#2f88b8"); px(X + 8, Y + 4, 8, 7, "#ffb0c8"); px(X + 10, Y + 5, 4, 2, "#fff"); px(X + 17, Y + 6, 7, 5, "#fff0c0"); px(X + 4, Y + 28, 24, 3, "#1f6890"); }
    g.restore();
  }
  function drawItem(x, y, k) {
    var X = x * TS + 16, Y = y * TS + 15 + Math.sin(G.t * 5 + x) * 2;
    g.fillStyle = "rgba(0,0,0,.18)"; g.beginPath(); g.ellipse(X, y * TS + 28, 9, 3, 0, 0, 7); g.fill();
    g.fillStyle = k === "max" ? "#fff2a0" : "#ffffff"; g.beginPath(); g.arc(X, Y, 11, 0, 7); g.fill(); g.strokeStyle = k === "max" ? "#e0a800" : "#9ad8ff"; g.lineWidth = 2; g.stroke();
    if (k === "bomb") { g.fillStyle = "#3f8fff"; g.beginPath(); g.arc(X, Y + 1, 6, 0, 7); g.fill(); px(X - 1, Y - 7, 2, 3, "#ff5a6e"); px(X - 3, Y - 2, 2, 2, "#fff"); }
    else if (k === "range" || k === "max") { g.fillStyle = k === "max" ? "#ffb800" : "#2fb8ff"; g.beginPath(); g.moveTo(X, Y - 8); g.quadraticCurveTo(X + 7, Y + 1, X, Y + 7); g.quadraticCurveTo(X - 7, Y + 1, X, Y - 8); g.fill(); px(X - 2, Y, 2, 2, "#fff"); }
    else if (k === "speed") { g.fillStyle = "#ffc93a"; g.beginPath(); g.moveTo(X + 2, Y - 8); g.lineTo(X - 5, Y + 1); g.lineTo(X, Y + 1); g.lineTo(X - 2, Y + 8); g.lineTo(X + 5, Y - 1); g.lineTo(X, Y - 1); g.closePath(); g.fill(); }
    else if (k === "needle") { g.strokeStyle = "#8a94a8"; g.lineWidth = 2; g.beginPath(); g.moveTo(X - 5, Y + 6); g.lineTo(X + 4, Y - 3); g.stroke(); g.fillStyle = "#ff5a6e"; g.beginPath(); g.arc(X + 4, Y - 4, 4, 0, 7); g.fill(); }
  }
  function drawBalloon(b) {
    var X = b.x * TS + 16, Y = b.y * TS + 17, pulse = 1 + Math.sin((G.t - b.born) * (b.t < .8 ? 22 : 9)) * .06, r = 12 * pulse, o = G.players[b.owner];
    g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(X, b.y * TS + 29, 10, 3, 0, 0, 7); g.fill();
    g.fillStyle = "#3f8fff"; g.beginPath(); g.ellipse(X, Y, r, r * (1.05 - (pulse - 1)), 0, 0, 7); g.fill();
    g.fillStyle = "#6fb4ff"; g.beginPath(); g.arc(X - 3, Y - 3, r * .6, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.fillRect(X - 7, Y - 8, 4, 3); g.fillRect(X - 8, Y - 5, 2, 2);
    /* 묶은 매듭: 주인 색 */
    g.fillStyle = o ? o.col : "#fff"; g.fillRect(X - 2, Y - r - 3, 4, 4);
    /* 얼굴: 터지기 직전엔 질끈 */
    g.fillStyle = "#14227a"; if (b.t < .8) { g.fillRect(X - 5, Y + 1, 3, 1); g.fillRect(X + 2, Y + 1, 3, 1); } else { g.fillRect(X - 4, Y, 2, 2); g.fillRect(X + 2, Y, 2, 2); }
    g.fillRect(X - 1, Y + 4, 2, 1);
  }
  function drawSplash(s) {
    var X = s.x * TS, Y = s.y * TS, a = Math.min(1, s.t / .2), w = 22 * (0.7 + .3 * a), c = (TS - w) / 2;
    g.globalAlpha = .85 * a + .15;
    var outer = "#2fb8ff", inner = "#d8f6ff";
    if (s.part === "c") { g.fillStyle = outer; g.beginPath(); g.arc(X + 16, Y + 16, 15, 0, 7); g.fill(); g.fillStyle = inner; g.beginPath(); g.arc(X + 16, Y + 16, 9, 0, 7); g.fill(); }
    else if (s.part === "l" || s.part === "r") { px(X, Y + c, TS, w, outer); px(X, Y + 12, TS, 8, inner); if (s.end) { g.fillStyle = outer; g.beginPath(); g.arc(X + (s.part === "r" ? 24 : 8), Y + 16, w / 2, 0, 7); g.fill(); } }
    else { px(X + c, Y, w, TS, outer); px(X + 12, Y, 8, TS, inner); if (s.end) { g.fillStyle = outer; g.beginPath(); g.arc(X + 16, Y + (s.part === "d" ? 24 : 8), w / 2, 0, 7); g.fill(); } }
    for (var i = 0; i < 3; i++) { var k = (s.x * 13 + s.y * 7 + i * 5 + Math.floor(G.t * 20)) % 24; px(X + 4 + k, Y + 4 + (k * 7) % 24, 3, 3, "#ffffff"); }
    g.globalAlpha = 1;
  }
  function drawPlayer(p) {
    if (p.st === "out") return;
    var X = p.x * TS + 16, Y = p.y * TS + 16, bob = p.st === "ok" && p.walk ? Math.abs(Math.sin(p.walk * 12)) * 3 : 0, im = p.dir === "l" ? sprF(p.key) : spr(p.key);
    if (p.st === "pop") { g.globalAlpha = Math.max(0, p.popT / .6); }
    g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(X, Y + 12, 10, 3.5, 0, 0, 7); g.fill();
    g.strokeStyle = p.col; g.lineWidth = 2; g.beginPath(); g.ellipse(X, Y + 12, 11, 4.5, 0, 0, 7); g.stroke();
    var fy = p.st === "trap" ? Math.sin(G.t * 4 + p.i) * 2 - 3 : 0;
    if (p.inv > 0 && Math.floor(p.inv * 12) % 2) g.globalAlpha = .5;
    g.drawImage(im, 0, 0, im.width, im.height, X - 16, Y - 20 - bob + fy, 32, 32);
    g.globalAlpha = 1;
    if (p.st === "trap") {
      var r = 19 + Math.sin(G.t * 6) * 1.2, k = p.trapT / p.trapMax;
      g.fillStyle = "rgba(120,200,255,.38)"; g.beginPath(); g.arc(X, Y - 4 + fy, r, 0, 7); g.fill();
      g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 2; g.beginPath(); g.arc(X, Y - 4 + fy, r, 0, 7); g.stroke();
      g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.ellipse(X - 8, Y - 14 + fy, 5, 3, -.6, 0, 7); g.fill();
      g.strokeStyle = k < .3 ? "#ff5a6e" : "#ffd23a"; g.lineWidth = 3; g.beginPath(); g.arc(X, Y - 4 + fy, r + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); g.stroke();
    }
    if (!p.ai && p.st !== "pop") { var ty = Y - 30 - bob + fy + Math.sin(G.t * 5) * 1.5 - (p.st === "trap" ? 6 : 0); g.fillStyle = p.col; g.beginPath(); g.moveTo(X - 5, ty); g.lineTo(X + 5, ty); g.lineTo(X, ty + 6); g.fill(); g.strokeStyle = "#14227a"; g.lineWidth = 1; g.stroke(); }
    g.globalAlpha = 1;
  }
  function drawFx(f) {
    var X = f.x * TS + 16, Y = f.y * TS + 12;
    if (f.k === "pop") { var r = (1 - f.t / .5) * 26; g.strokeStyle = "rgba(255,255,255," + (f.t * 2) + ")"; g.lineWidth = 3; g.beginPath(); g.arc(X, Y, r, 0, 7); g.stroke(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; px(X + Math.cos(a) * r * 1.2, Y + Math.sin(a) * r * 1.2, 3, 3, "#9ad8ff"); } }
    else if (f.k === "puff") { g.fillStyle = "rgba(255,255,255," + f.t * 2 + ")"; g.beginPath(); g.arc(X, Y + 4, 12 * (1.2 - f.t), 0, 7); g.fill(); }
    else if (f.k === "txt") { g.font = "bold 13px Jua, sans-serif"; g.textAlign = "center"; g.lineWidth = 3; g.strokeStyle = "#14227a"; var yy = Y - 28 - (1 - f.t) * 14; g.globalAlpha = Math.min(1, f.t * 2); g.strokeText(f.s, X, yy); g.fillStyle = "#fff"; g.fillText(f.s, X, yy); g.globalAlpha = 1; }
  }
  function render() {
    if (!G) return; g.save();
    if (G.shake > 0) g.translate(rnd(-2, 2), rnd(-2, 2));
    drawFloor();
    G.dying.forEach(function (d) { drawSoft(d.x, d.y, d.t / .35); });
    for (var y = 0; y < GH; y++) {
      for (var x = 0; x < GW; x++) { var c = G.grid[y][x]; if (c === 3) drawWater(x, y); }
      G.splash.forEach(function (s) { if (s.y === y) drawSplash(s); });
      for (x = 0; x < GW; x++) { var it = G.items[x + "," + y]; if (it && !G.grid[y][x]) drawItem(x, y, it.k); }
      G.balloons.forEach(function (b) { if (b.y === y) drawBalloon(b); });
      for (x = 0; x < GW; x++) { c = G.grid[y][x]; if (c === 1) drawHard(x, y); else if (c === 2) drawSoft(x, y); }
      G.players.forEach(function (p) { if (Math.round(p.y + .2) === y) drawPlayer(p); });
    }
    G.fx.forEach(drawFx);
    g.restore();
    if (G.phase === "ready") { banner(G.readyT > .9 ? "준비…" : "시작!", G.readyT > .9 ? "#ffffff" : "#c6f04a"); }
    else if (G.phase === "end" && G.endT < 1.1) { var r = G.result; banner(r.res > 0 ? "승리!" : r.res < 0 ? "패배…" : "무승부", r.res > 0 ? "#c6f04a" : r.res < 0 ? "#ff8fa0" : "#ffffff"); }
    else if (G.phase === "play" && G.limit - G.t < 30 && Math.floor(G.t * 2) % 2 === 0) { g.font = "bold 14px Jua, sans-serif"; g.textAlign = "center"; g.fillStyle = "rgba(255,90,110,.9)"; g.fillText("시간이 얼마 안 남았어요!", cv.width / 2, 18); }
  }
  function banner(s, c) { g.fillStyle = "rgba(20,34,122,.55)"; g.fillRect(0, cv.height / 2 - 34, cv.width, 68); g.font = "bold 40px Jua, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 6; g.strokeStyle = "#14227a"; g.strokeText(s, cv.width / 2, cv.height / 2 + 2); g.fillStyle = c; g.fillText(s, cv.width / 2, cv.height / 2 + 2); g.textBaseline = "alphabetic"; }

  /* ---------- 위쪽 정보 ---------- */
  var hudDirty = 1, lastSec = -1;
  function hud() {
    if (!G) return; var sec = Math.max(0, Math.ceil(G.limit - G.t));
    if (sec !== lastSec) { lastSec = sec; ui.time.textContent = "⏱ " + Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"); }
    var me = G.players[0]; ui.needle.disabled = !(me.st === "trap" && me.needle > 0); ui.needle.textContent = "📍 " + me.needle;
    if (!hudDirty) { G.players.forEach(function (p, i) { var el = ui.pl.children[i]; if (el) el.classList.toggle("trap", p.st === "trap"); }); return; }
    hudDirty = 0;
    ui.pl.innerHTML = G.players.map(function (p) { return '<div class="apl' + (alive(p) ? "" : " out") + (p.st === "trap" ? " trap" : "") + '" style="--c:' + p.col + '"><canvas width="16" height="16" data-k="' + esc(p.key) + '"></canvas><div><b>' + esc(p.ai ? p.name : "나") + '</b><small>🎈' + p.bombs + ' 💧' + p.range + ' ⚡' + p.spd + (p.needle ? ' 📍' + p.needle : "") + '</small></div></div>'; }).join("");
    paintMini(ui.pl);
  }
  function paintMini(el) { el.querySelectorAll("canvas[data-k]").forEach(function (c) { var x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 16, 16); var s = spr(c.dataset.k); x.drawImage(s, 0, 0, s.width, s.height, 0, 0, 16, 16); }); }

  /* ---------- 대기실 ---------- */
  function lobby() {
    VIEW = "lobby"; G = null; ui.res.hidden = true; ui.pause.hidden = true; root.classList.add("lob");
    var R = roster(); if (!PICK.key || !R.some(function (r) { return r.key === PICK.key; })) PICK.key = R[0].key;
    var A = BYT.S.arcade || { w: 0, l: 0, d: 0, paid: 0, day: "" }, paid = A.day === today() ? A.paid : 0;
    ui.lob.innerHTML = '<p class="ahint">미로에 물풍선을 놓아 상대 바이트링을 물방울에 가두고, 건드려서 <b>퐁!</b> 터뜨리면 이겨요. 갇힌 같은 편은 건드려서 구해 줄 수 있어요.</p>'
      + '<h4>1. 바이트링 고르기</h4><div class="achars">' + R.map(function (r) { var pk = PERK[r.type]; return '<button class="achar' + (r.key === PICK.key ? " on" : "") + '" data-ch="' + esc(r.key) + '"><canvas width="16" height="16" data-k="' + esc(r.key) + '"></canvas><b>' + esc(r.name) + (r.mine ? ' <i>내 바이트링</i>' : '') + '</b><small>' + esc(r.type) + ' · ' + (pk ? pk[1] : "") + '</small></button>'; }).join("") + '</div>'
      + '<h4>2. 대전 방식</h4><div class="aopts">' + [["ffa", "🎯 개인전", "4명이 각자 싸워요"], ["team", "🤝 팀전 2:2", "짝꿍 AI와 한 팀"]].map(function (m) { return '<button class="aopt' + (PICK.mode === m[0] ? " on" : "") + '" data-mode="' + m[0] + '"><b>' + m[1] + '</b><small>' + m[2] + '</small></button>'; }).join("") + '</div>'
      + '<h4>3. 맵</h4><div class="aopts">' + MAPS.map(function (m, i) { return '<button class="aopt' + (PICK.map === i ? " on" : "") + '" data-map="' + i + '"><b>' + m.e + ' ' + m.n + '</b><small>' + m.d + '</small></button>'; }).join("") + '<button class="aopt' + (PICK.map === -1 ? " on" : "") + '" data-map="-1"><b>🎲 아무 데나</b><small>맵을 무작위로</small></button></div>'
      + '<h4>4. 상대 실력</h4><div class="aopts">' + DIFF.map(function (d, i) { return '<button class="aopt sm' + (PICK.diff === i ? " on" : "") + '" data-diff="' + i + '"><b>' + d.n + '</b></button>'; }).join("") + '</div>'
      + '<button class="abtn lm big" id="aStart">시작하기</button>'
      + '<p class="arec">전적 ' + A.w + '승 ' + A.l + '패 ' + A.d + '무 · 이기면 개인전 20비트, 팀전 15비트 (하루 10번까지, 오늘 ' + paid + '/10)</p>'
      + '<div class="aitems"><b>아이템</b> 🎈 물풍선 +1 · 💧 물줄기 +1 · ⚡ 번개신(빨라짐) · 📍 탈출핀(갇혔을 때 쓰면 나옴) · 🌟 황금 물줄기(최대)</div>'
      + '<p class="akeys">PC: 방향키/WASD 이동 · 스페이스 물풍선 · Ctrl/Shift/X 탈출핀 · Esc 멈춤</p>';
    paintMini(ui.lob); ui.lob.hidden = false; ui.game.hidden = true;
  }
  function startGame() { newGame(); VIEW = "game"; root.classList.remove("lob"); ui.lob.hidden = true; ui.game.hidden = false; ui.res.hidden = true; ui.pause.hidden = true; hudDirty = 1; lastSec = -1; keyDirs = []; padDir = null; snd("save"); }

  /* ---------- 화면 구성 ---------- */
  var CSS = "#arcade [hidden]{display:none!important}#arcade{position:fixed;inset:0;z-index:41;display:none;flex-direction:column;align-items:center;gap:8px;padding:10px;overflow:auto;background:radial-gradient(120% 80% at 50% 0%,#33c0ff 0,#1b7fe0 45%,#14227a 100%);color:#fff;font-family:inherit;-webkit-user-select:none;user-select:none}"
    + "#arcade.on{display:flex}#arcade .atop{width:100%;max-width:620px;display:flex;align-items:center;gap:6px}#arcade .atop b{font-size:18px;flex:1;white-space:nowrap}#arcade .atop #aTime{font-weight:800;color:#c6f04a;font-size:15px}"
    + ".abtn{flex:none;border:2px solid rgba(255,255,255,.55);background:transparent;color:#fff;border-radius:12px;padding:5px 10px;font:inherit;font-size:13px;cursor:pointer}.abtn.lm{background:#c6f04a;color:#14227a;border-color:#c6f04a;font-weight:800}.abtn.big{font-size:20px;padding:10px 40px;margin:10px auto 2px;display:block}.abtn:disabled{opacity:.4}"
    + "#aLob{width:100%;max-width:620px}#aLob h4{margin:12px 0 6px;font-size:15px}.ahint{background:rgba(255,255,255,.14);border-radius:12px;padding:8px 12px;margin:0;font-size:14px;line-height:1.5}"
    + ".achars{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:6px}.achar,.aopt{display:flex;flex-direction:column;align-items:center;gap:2px;border:2px solid rgba(255,255,255,.35);background:rgba(20,34,122,.35);color:#fff;border-radius:12px;padding:6px;font:inherit;cursor:pointer;text-align:center}.achar.on,.aopt.on{border-color:#c6f04a;background:rgba(198,240,74,.22);box-shadow:0 0 0 2px #c6f04a inset}"
    + ".achar canvas{width:48px;height:48px;image-rendering:pixelated}.achar b{font-size:14px}.achar i{font-style:normal;font-size:10px;background:#c6f04a;color:#14227a;border-radius:6px;padding:0 4px}.achar small,.aopt small{font-size:11px;opacity:.85}"
    + ".aopts{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:6px}.aopt.sm{padding:8px}.arec,.akeys{text-align:center;font-size:12.5px;opacity:.9;margin:6px 0}.aitems{font-size:12.5px;background:rgba(255,255,255,.1);border-radius:10px;padding:6px 10px;line-height:1.6}"
    + "#aGame{width:100%;max-width:620px;display:flex;flex-direction:column;gap:6px;align-items:center}.apls{width:100%;display:grid;grid-template-columns:repeat(4,1fr);gap:4px}.apl{display:flex;align-items:center;gap:4px;background:rgba(20,34,122,.45);border:2px solid var(--c);border-radius:10px;padding:2px 4px;min-width:0}.apl canvas{width:28px;height:28px;image-rendering:pixelated;flex:none}.apl div{min-width:0;display:flex;flex-direction:column;line-height:1.15}.apl b{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.apl small{font-size:10.5px;white-space:nowrap}.apl.out{opacity:.35;filter:grayscale(1)}.apl.trap{animation:atr .5s infinite alternate}@keyframes atr{to{background:rgba(63,169,255,.6)}}"
    + ".astage{position:relative;width:100%;aspect-ratio:15/13;border:4px solid #c6f04a;border-radius:14px;overflow:hidden;background:#000;touch-action:none}#acv{width:100%;height:100%;display:block;image-rendering:pixelated}"
    + ".aover{position:absolute;inset:0;display:grid;place-items:center;background:rgba(10,20,80,.55)}.acard{background:#fff;color:#14227a;border-radius:16px;padding:14px 18px;min-width:240px;max-width:90%;text-align:center}.acard h3{margin:2px 0 4px;font-size:24px}.acard p{margin:4px 0}.arank{list-style:none;padding:0;margin:8px 0;text-align:left}.arank li{display:flex;align-items:center;gap:6px;border-left:5px solid var(--c);padding:2px 6px;margin:3px 0;background:#f0f4ff;border-radius:6px}.arank li b{flex:1;font-size:14px}.arank small{font-size:11px;opacity:.7}.arank canvas{width:24px;height:24px;image-rendering:pixelated}.again{font-size:13px}.arow{display:flex;gap:8px;justify-content:center;margin-top:8px}.acard .abtn{color:#14227a;border-color:#14227a}.acard .abtn.lm{border-color:#c6f04a}"
    + ".apad{width:100%;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:4px 6px}.apad .dpad{display:grid;grid-template-columns:repeat(3,52px);grid-template-rows:repeat(3,52px);gap:2px}.apad .dpad button{border:0;border-radius:10px;background:rgba(255,255,255,.22);color:#fff;font-size:20px;touch-action:none}.apad .dpad [data-d=u]{grid-column:2}.apad .dpad [data-d=l]{grid-column:1;grid-row:2}.apad .dpad [data-d=r]{grid-column:3;grid-row:2}.apad .dpad [data-d=d]{grid-column:2;grid-row:3}"
    + ".apad .ab{display:flex;gap:10px;align-items:center}#aBomb{width:84px;height:84px;border-radius:50%;border:4px solid #fff;background:#3f8fff;color:#fff;font-size:30px;touch-action:none}#aNeedle{width:56px;height:56px;border-radius:50%;border:3px solid #fff;background:#ff5a6e;color:#fff;font:inherit;font-size:14px;font-weight:800;touch-action:none}#aNeedle:disabled{opacity:.35}"
    + "@media (hover:hover) and (pointer:fine){.apad{display:none}}@media (max-width:560px){#arcade:not(.lob) .atop b{font-size:0;flex:1}#arcade:not(.lob) .atop b:before{content:\"🎈\";font-size:18px}#arcade .atop #aTime{flex:none}.apls{grid-template-columns:repeat(2,1fr)}}";
  function buildDom() {
    root = document.createElement("div"); root.id = "arcade"; root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "바이트링 아케이드");
    root.innerHTML = '<div class="atop"><button class="abtn lm" id="aExit">← 아레나로</button><b>🎈 바이트링 아케이드</b><span id="aTime"></span><button class="abtn" id="aMute" title="소리">🔊</button><button class="abtn" id="aPauseB" title="멈춤">⏸</button></div>'
      + '<div id="aLob"></div>'
      + '<div id="aGame" hidden><div class="apls" id="aPl"></div><div class="astage"><canvas id="acv" width="' + GW * TS + '" height="' + GH * TS + '"></canvas><div class="aover" id="aRes" hidden></div><div class="aover" id="aPause" hidden><div class="acard"><h3>⏸ 잠깐 멈춤</h3><div class="arow"><button class="abtn lm" id="aGoOn">계속하기</button><button class="abtn" id="aQuit">그만하고 대기실로</button></div></div></div></div>'
      + '<div class="apad"><div class="dpad"><button data-d="u" aria-label="위">▲</button><button data-d="l" aria-label="왼쪽">◀</button><button data-d="r" aria-label="오른쪽">▶</button><button data-d="d" aria-label="아래">▼</button></div><div class="ab"><button id="aNeedle" aria-label="탈출핀">📍</button><button id="aBomb" aria-label="물풍선 놓기">🎈</button></div></div></div>';
    document.body.appendChild(root);
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    cv = root.querySelector("#acv"); g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
    ui.lob = root.querySelector("#aLob"); ui.game = root.querySelector("#aGame"); ui.pl = root.querySelector("#aPl"); ui.time = root.querySelector("#aTime"); ui.res = root.querySelector("#aRes"); ui.pause = root.querySelector("#aPause"); ui.needle = root.querySelector("#aNeedle"); ui.mute = root.querySelector("#aMute");
    ui.mute.textContent = MUTE ? "🔇" : "🔊";
    ui.mute.onclick = function () { MUTE = !MUTE; ui.mute.textContent = MUTE ? "🔇" : "🔊"; try { localStorage.setItem("bytling-arcade-mute", MUTE ? "1" : "0"); } catch (e) {} };
    root.querySelector("#aExit").onclick = function () { if (VIEW === "game" && G && G.phase !== "end") { if (ui.pause.hidden) { pause(true); return; } } close(); };
    root.querySelector("#aPauseB").onclick = function () { if (VIEW === "game") pause(ui.pause.hidden); };
    root.querySelector("#aGoOn").onclick = function () { pause(false); };
    root.querySelector("#aQuit").onclick = function () { lobby(); };
    ui.lob.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.ch) PICK.key = b.dataset.ch; else if (b.dataset.mode) PICK.mode = b.dataset.mode; else if (b.dataset.map) PICK.map = +b.dataset.map; else if (b.dataset.diff) PICK.diff = +b.dataset.diff;
      else if (b.id === "aStart") { startGame(); return; } else return;
      var y = ui.lob.parentNode.scrollTop; lobby(); root.scrollTop = y;
    });
    ui.res.addEventListener("click", function (e) { if (e.target.id === "aAgain") startGame(); if (e.target.id === "aLobby") lobby(); });
    root.querySelectorAll("[data-d]").forEach(function (b) {
      var d = b.dataset.d;
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); padDir = d; b.setPointerCapture && b.setPointerCapture(e.pointerId); });
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (ev) { b.addEventListener(ev, function () { if (padDir === d) padDir = null; }); });
    });
    root.querySelector("#aBomb").addEventListener("pointerdown", function (e) { e.preventDefault(); if (G && G.phase === "play") place(G.players[0]); });
    ui.needle.addEventListener("pointerdown", function (e) { e.preventDefault(); if (G && G.phase === "play") useNeedle(G.players[0]); });
    var KM = { ArrowUp: "u", ArrowDown: "d", ArrowLeft: "l", ArrowRight: "r", KeyW: "u", KeyS: "d", KeyA: "l", KeyD: "r" };
    addEventListener("keydown", function (e) {
      if (!ON) return; var d = KM[e.code];
      if (VIEW !== "game" || !G) { if (e.code === "Escape") close(); return; }
      if (e.code === "Escape" || e.code === "KeyP") { e.preventDefault(); if (G.phase !== "end") pause(ui.pause.hidden); return; }
      if (!ui.pause.hidden) return;
      if (d) { e.preventDefault(); keyDirs = keyDirs.filter(function (k) { return k !== d; }); keyDirs.push(d); return; }
      if (e.code === "Space") { e.preventDefault(); if (G.phase === "end" && !ui.res.hidden) { startGame(); return; } if (G.phase === "play") place(G.players[0]); return; }
      if (/^(Control|Shift)/.test(e.code) || e.code === "KeyX" || e.code === "KeyZ") { e.preventDefault(); if (G.phase === "play") useNeedle(G.players[0]); }
    });
    addEventListener("keyup", function (e) { var d = KM[e.code]; if (d) keyDirs = keyDirs.filter(function (k) { return k !== d; }); });
    addEventListener("blur", function () { keyDirs = []; padDir = null; if (ON && VIEW === "game" && G && G.phase === "play") pause(true); });
  }
  var PAUSED = false;
  function pause(on) { PAUSED = !!on; ui.pause.hidden = !on; keyDirs = []; padDir = null; }

  function loop(ts) {
    if (!ON) return; requestAnimationFrame(loop);
    var dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts;
    if (VIEW === "game" && G) { if (!PAUSED) update(dt); render(); hud(); }
  }

  /* ---------- 열기/닫기 ---------- */
  function open() {
    BYT = window.BYT; var S = BYT && BYT.S; if (!S || S.blank) return false;
    if (!root) buildDom();
    ON = true; root.classList.add("on"); window.ARCADE.on = true; PAUSED = false; lobby(); last = 0; requestAnimationFrame(loop); return true;
  }
  function close() { if (!root) return; ON = false; G = null; root.classList.remove("on"); window.ARCADE.on = false; if (window.BYT && BYT.onClose) BYT.onClose(); }
  window.ARCADE = { on: false, open: open, close: close, _G: function () { return G; }, _start: function (o) { for (var k in o) PICK[k] = o[k]; startGame(); }, _danger: function () { return danger(); }, _update: function (dt) { update(dt); } };
})();
