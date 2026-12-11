// 이메일 링크 로그인 + 클라우드 세이브 (Supabase Auth + public.saves 테이블)
(function () {
  var cfg = window.BYTLING_SUPABASE || {};
  var api = { ready: false, user: null, status: "", subs: [] };
  window.BYTLING_CLOUD = api;
  function emit() { api.subs.forEach(function (f) { try { f(api); } catch (e) { console.error(e); } }); }
  api.on = function (f) { api.subs.push(f); f(api); };
  if (!cfg.url || !cfg.key || !window.supabase) { api.status = "off"; return; }
  var db = window.BYTLING_DB || window.supabase.createClient(cfg.url, cfg.key);
  window.BYTLING_DB = db;
  var timer = null, last = null, pulled = false;
  api.login = function (email) {
    var to = location.origin + location.pathname;
    return db.auth.signInWithOtp({ email: email, options: { emailRedirectTo: to } }).then(function (r) {
      if (r.error) throw r.error; api.status = "sent"; emit();
    });
  };
  function errKo(e) {
    var m = (e && e.message) || "";
    if (/Invalid login credentials/i.test(m)) return "이메일이나 비밀번호가 맞지 않아요.";
    if (/already registered|already been registered|exists/i.test(m)) return "이미 가입된 이메일이에요. 로그인을 눌러 주세요.";
    if (/Email not confirmed/i.test(m)) return "이메일 확인이 켜져 있어요. 관리자가 Supabase에서 Confirm email을 꺼야 해요.";
    if (/Password should be|at least/i.test(m)) return "비밀번호는 6자 이상으로 해 주세요.";
    if (/rate|seconds|too many/i.test(m)) return "너무 자주 시도했어요. 잠시 뒤 다시 해 주세요.";
    if (/signups not allowed|Signups not allowed/i.test(m)) return "지금은 새 가입이 막혀 있어요. 관리자에게 알려 주세요.";
    return "잘 안 됐어요: " + m;
  }
  api.signUp = function (email, pw) {
    return db.auth.signUp({ email: email, password: pw }).then(function (r) {
      if (r.error) throw new Error(errKo(r.error));
      if (!r.data.session) { api.status = "confirm"; emit(); }
    });
  };
  api.signIn = function (email, pw) {
    return db.auth.signInWithPassword({ email: email, password: pw }).then(function (r) {
      if (r.error) throw new Error(errKo(r.error));
    });
  };
  api.logout = function () { return db.auth.signOut().then(function () { api.user = null; pulled = false; api.synced = false; api.status = ""; emit(); }); };
  api.pull = function () {
    if (!api.user) return Promise.resolve(null);
    return db.from("saves").select("data,updated_at").eq("user_id", api.user.id).maybeSingle().then(function (r) {
      if (r.error) { api.status = "table"; api.dbErr = (r.error.code || "") + " " + (r.error.message || ""); console.warn("saves select", r.error); emit(); return null; }
      return r.data ? r.data.data : null;
    });
  };
  api.pushNow = function (data) {
    if (!api.user || !data) return Promise.resolve();
    return db.from("saves").upsert({ user_id: api.user.id, data: data, updated_at: new Date().toISOString() }).then(function (r) {
      if (r.error) { api.status = "table"; api.dbErr = (r.error.code || "") + " " + (r.error.message || ""); console.warn("saves upsert", r.error); } else { api.status = "saved"; api.savedAt = Date.now(); } emit();
    });
  };
  api.queue = function (data) {
    if (!api.user || !pulled) return; last = data;
    clearTimeout(timer); timer = setTimeout(function () { api.pushNow(JSON.parse(JSON.stringify(last))); }, 4000);
  };
  function onUser(u) {
    api.user = u; api.ready = true; emit();
    if (!u) { api.synced = false; emit(); return; }
    if (pulled || api.syncing) return; api.syncing = true;
    api.pull().then(function (cloud) { api.syncing = false;
      pulled = api.status !== "table";
      api.synced = true;
      if (typeof window.__bytlingSync === "function") window.__bytlingSync(cloud, u);
      emit();
    });
  }
  db.auth.getSession().then(function (r) { onUser(r.data && r.data.session ? r.data.session.user : null); });
  db.auth.onAuthStateChange(function (_e, session) { onUser(session ? session.user : null); });
})();
