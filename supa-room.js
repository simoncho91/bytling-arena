// Supabase Realtime presence로 통신 대전 로비/대전 상태를 주고받는 어댑터.
// 게임 코드는 window.claude.use("room")이 돌려주는 { peers, presence, onPeers } 형태만 사용한다.
(function () {
  var cfg = window.BYTLING_SUPABASE || {};
  if (!cfg.url || !cfg.key || !window.supabase) return;
  var id = Math.random().toString(36).slice(2, 12);
  var mine = {}, state = {}, subs = [], snap = Object.freeze([]);
  var client = window.BYTLING_DB || window.supabase.createClient(cfg.url, cfg.key);
  window.BYTLING_DB = client;
  var ch = client.channel("bytling-lobby", { config: { presence: { key: id } } });
  function rebuild() {
    var list = Object.keys(state).map(function (k) {
      var metas = state[k] || [], m = metas[metas.length - 1] || {};
      var pr = {}; for (var f in m) if (f !== "presence_ref") pr[f] = m[f];
      return Object.freeze({ peer: k, by: null, isMe: k === id, sameTab: k === id, kind: "viewer", guest: false, presence: pr, updatedAt: Date.now() });
    });
    if (!state[id]) list.push(Object.freeze({ peer: id, by: null, isMe: true, sameTab: true, kind: "viewer", guest: false, presence: Object.assign({}, mine), updatedAt: Date.now() }));
    snap = Object.freeze(list);
    subs.forEach(function (fn) { try { fn({ peers: snap, joined: [], left: [], updated: [] }); } catch (e) { console.error(e); } });
  }
  var pending = null;
  function push() {
    if (pending) return;
    pending = setTimeout(function () { pending = null; ch.track(mine).catch(function () {}); }, 30);
  }
  var room = {
    peers: function () { return snap; },
    presence: function (patch) {
      for (var k in patch) { if (patch[k] === null) delete mine[k]; else mine[k] = JSON.parse(JSON.stringify(patch[k])); }
      if (state[id]) state[id] = [Object.assign({}, mine)];
      rebuild(); push(); return Promise.resolve();
    },
    onPeers: function (fn) { subs.push(fn); setTimeout(function () { fn({ peers: snap, joined: [], left: [], updated: [] }); }, 0); return function () { subs = subs.filter(function (f) { return f !== fn; }); }; },
    connected: function () { return ch.state === "joined"; }
  };
  var ready = new Promise(function (resolve) {
    var done = false, finish = function (v) { if (!done) { done = true; resolve(v); } };
    ch.on("presence", { event: "sync" }, function () { state = ch.presenceState(); rebuild(); });
    ch.subscribe(function (status) {
      if (status === "SUBSCRIBED") { ch.track(mine).catch(function () {}); rebuild(); finish(room); }
      else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") finish(null);
    });
    setTimeout(function () { finish(null); }, 12000);
  });
  window.claude = { use: function (name) { return name === "room" ? ready : Promise.resolve(null); } };
})();
