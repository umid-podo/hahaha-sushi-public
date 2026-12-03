/* 스시! — 회전초밥 주사위 게임 */
(() => {
  'use strict';
  const app = document.getElementById('app');
  const SAVE_KEY = 'hahaha-sushi-save-v1';
  const TUT_KEY = 'hahaha-sushi-tutorial-done';

  // ───────────────────────── 데이터 ─────────────────────────
  const CATS = {
    sushi: { name: '스시', dice: '스시 주사위', faces: ['egg', 'egg', 'salmon', 'salmon', 'shrimp', 'tuna'] },
    roll: { name: '타이거롤', dice: '타이거롤 스시 주사위', faces: ['cucumber', 'cucumber', 'california', 'california', 'tiger', 'dragon'] },
    tempura: { name: '튀김', dice: '튀김 주사위', faces: ['veggie', 'veggie', 'potato', 'potato', 'ebiten', 'squid'] },
    dessert: { name: '후식', dice: '후식 주사위', faces: ['matcha', 'matcha', 'mochi', 'mochi', 'pudding', 'dango'] },
  };
  const CAT_ORDER = ['sushi', 'roll', 'tempura', 'dessert'];
  const ITEMS = {
    egg: ['계란초밥', 3], salmon: ['연어초밥', 4], shrimp: ['새우초밥', 6], tuna: ['참치초밥', 7],
    cucumber: ['오이롤', 3], california: ['캘리포니아롤', 4], tiger: ['타이거롤', 6], dragon: ['드래곤롤', 7],
    veggie: ['야채튀김', 3], potato: ['고구마튀김', 4], ebiten: ['새우튀김', 6], squid: ['오징어튀김', 7],
    matcha: ['녹차아이스크림', 3], mochi: ['모찌', 4], pudding: ['푸딩', 6], dango: ['당고', 7],
  };
  for (const [id, [name, value]] of Object.entries(ITEMS)) {
    const cat = CAT_ORDER.find((c) => CATS[c].faces.includes(id));
    ITEMS[id] = { id, name, value, cat, price: value + 2 };
  }
  const UPGRADES = [
    { id: 'belt', name: '컨베이어 이동속도 UP', desc: '내 접시가 더 빨리 달려요', costs: [10, 20, 35, 55, 80] },
    { id: 'dice', name: '주사위 충전 UP', desc: '굴리기 대기시간 -0.5초', costs: [12, 25, 45, 70] },
    { id: 'inv', name: '인벤토리 확장', desc: '보관 칸 +2', costs: [8, 16, 28, 40] },
    { id: 'count', name: '주사위 추가', desc: '한 번에 굴리는 주사위 +1개', costs: [30, 60] },
    { id: 'tip', name: '친절 서비스', desc: '음식 하나당 팁 +1코인', costs: [20, 40, 70] },
    { id: 'tea', name: '따뜻한 녹차 서비스', desc: '새로 온 손님이 8초 더 기다려 줘요', costs: [15, 30, 50] },
    { id: 'luck', name: '행운 주사위', desc: '비싼 음식(1면짜리)이 더 잘 나와요', costs: [25, 50, 80] },
    { id: 'recycle', name: '재활용', desc: '음식을 버릴 때 +1코인 더', costs: [15, 35] },
    { id: 'discount', name: '단골 할인', desc: '상점 가격 -1코인', costs: [20, 40] },
    { id: 'auto', name: '스마트 컨베이어', desc: '목적지 없는 내 접시가 주문한 손님에게 알아서 가요', costs: [40] },
  ];
  const SEAT_BLOCKS = [[0, 1, 2, 3, 4], [5, 6, 7], [8, 9, 10, 11, 12], [13, 14, 15]];
  // 손님 자리: 위/아래 줄 각각 5석 + 3석 (방석)
  const SEAT_X = [0.07, 0.19, 0.31, 0.43, 0.55, 0.68, 0.78, 0.88];
  const SEATS = [...SEAT_X.map((x) => ({ row: 'top', x })), ...SEAT_X.map((x) => ({ row: 'bottom', x }))];
  const PLATE_SPAWN_X = 0.93; // 빨간 구역(0.88~1.0)
  const TEAM_COLORS = {
    A: ['#e8453c', '#f2994a', '#d63384', '#8e44ad', '#c0392b'],
    B: ['#2f80ed', '#00a3a3', '#27ae60', '#3949ab', '#6d4c41'],
  };
  const SHIRTS = ['#8ecae6', '#ffb703', '#90be6d', '#f4a261', '#cdb4db', '#ff8fab', '#a8dadc', '#e9c46a', '#b5e48c'];
  const HAIRS = ['#5b3a29', '#2b2b2b', '#c47f3b', '#e8453c', '#6a4c93'];
  const AI_LEVELS = {
    easy: { name: '쉬움', think: 3.2, mistake: 0.08, buy: false, upgrade: 0.1 },
    normal: { name: '보통', think: 2.2, mistake: 0.03, buy: false, upgrade: 0.3 },
    hard: { name: '어려움', think: 1.8, mistake: 0.01, buy: true, upgrade: 0.6 },
    expert: { name: '전문가', think: 1.3, mistake: 0, buy: true, upgrade: 0.9 },
  };
  const VERSUS_TIME = 150;
  const DAY_TIME = 120;
  const PATIENCE = 60;

  // 스탯
  const beltSpeed = (p) => 0.075 * (1 + 0.25 * p.upg.belt);
  const diceCd = (p) => 3.5 - 0.5 * p.upg.dice;
  const invCap = (p) => 8 + 2 * p.upg.inv;
  const diceCount = (p) => 4 + p.upg.count;
  const tossValue = (p) => 1 + p.upg.recycle;
  const priceOf = (p, id) => Math.max(1, ITEMS[id].price - p.upg.discount);
  const teaBonus = () => 8 * Math.max(0, ...game.players.map((p) => p.upg.tea || 0));
  const sfx = (name, p) => { if (!p || !p.isAI) window.AUDIO && AUDIO.sfx(name); };

  // ───────────────────────── 유틸 ─────────────────────────
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmtTime = (s) => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const hasBatchim = (w) => { const c = w.charCodeAt(w.length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0; };
  const eul = (w) => w + (hasBatchim(w) ? '을' : '를');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const storage = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch { /* 무시 */ } },
  };

  // ───────────────────────── 상태 ─────────────────────────
  let game = null; // 저장 가능한 순수 데이터
  const ui = {
    screen: 'menu', selInv: null, selPlate: null, shopTab: 'shop', paused: false,
    dialog: null, modal: null, setup: null, last: 0, flicker: 0,
    dirty: { panel: false, dice: false, top: true, seats: new Set() },
    seatRefs: [], plateEls: new Map(), topCache: '',
  };

  const me = () => game.players[game.active];
  const playerById = (id) => game.players[id];
  const customerById = (id) => game.customers.find((c) => c.id === id);
  const seatCustomer = (s) => game.customers.find((c) => c.seat === s);
  const plateById = (id) => game.plates.find((p) => p.id === id);
  const markPanel = (p) => { if (!p || p === me()) ui.dirty.panel = true; };
  const markDice = (p) => { if (!p || p === me()) ui.dirty.dice = true; };
  const markSeat = (c) => { if (c) ui.dirty.seats.add(c.seat); };

  function makePlayer(id, name, team, color, isAI = false) {
    return {
      id, name, team, color, isAI, coins: 10, inv: [], results: [], diceType: 'sushi', cd: 0, rolling: 0,
      upg: Object.fromEntries(UPGRADES.map((u) => [u.id, 0])), earned: 0, served: 0, aiT: rand(0.5, 1.5),
    };
  }

  function newGame(mode, opts = {}) {
    const g = {
      v: 1, mode, day: 1, timeLeft: 0, duration: 0, goal: 0, dayScore: 0, totalScore: 0, hearts: 5,
      teamScore: { A: 0, B: 0 }, players: [], active: 0, customers: [], plates: [], spawnT: 1, nid: 1,
      stats: { served: 0, lost: 0, wrong: 0 }, groups: {}, ai: null, tut: null, over: false, goalReached: false,
    };
    if (mode === 'play') {
      for (let i = 0; i < opts.n; i++) g.players.push(makePlayer(i, opts.n > 1 ? `P${i + 1}` : '나', 'A', TEAM_COLORS.A[i]));
    } else if (mode === 'versus') {
      g.ai = opts.ai || null;
      for (let i = 0; i < opts.a; i++) g.players.push(makePlayer(g.players.length, `A${i + 1}`, 'A', TEAM_COLORS.A[i]));
      for (let i = 0; i < opts.b; i++) g.players.push(makePlayer(g.players.length, g.ai ? `AI ${i + 1}` : `B${i + 1}`, 'B', TEAM_COLORS.B[i], !!g.ai));
    } else {
      g.players.push(makePlayer(0, '나', 'A', TEAM_COLORS.A[0]));
      g.players[0].coins = 0;
      g.tut = { phase: 'intro', idx: 0, wait: 0.6 };
    }
    return g;
  }

  function humans() { return game.players.filter((p) => !p.isAI).length; }

  function setupRound() {
    const g = game;
    g.customers = []; g.plates = []; g.groups = {}; g.dayScore = 0; g.goalReached = false; g.spawnT = 1.2;
    for (const p of g.players) { p.results = []; p.cd = 0; p.rolling = 0; }
    if (g.mode === 'play') {
      const n = g.players.length;
      g.duration = g.timeLeft = DAY_TIME;
      g.goal = Math.round((20 + 18 * (g.day - 1)) * (1 + 0.5 * (n - 1)) / 5) * 5;
    } else if (g.mode === 'versus') {
      g.duration = g.timeLeft = VERSUS_TIME;
    }
  }

  function spawnInterval() {
    const g = game;
    if (g.mode === 'versus') return 5.2 / (1 + 0.45 * (g.players.length - 2));
    return Math.max(3.2, 10.5 - g.day) / (1 + 0.6 * (g.players.length - 1));
  }
  function customerCap() {
    const g = game;
    if (g.mode === 'versus') return Math.min(16, 5 + 2 * g.players.length);
    return Math.min(16, 3 + g.day + 2 * (g.players.length - 1));
  }
  function allowedCats() {
    if (game.mode !== 'play') return CAT_ORDER;
    return CAT_ORDER.slice(0, Math.min(4, game.day));
  }
  function genOrder(limit = 3) {
    const cats = allowedCats();
    const maxLen = Math.min(limit, game.mode === 'play' ? Math.min(3, Math.ceil(game.day / 2)) : 3);
    const len = 1 + Math.floor(Math.random() * maxLen);
    const order = [];
    for (let i = 0; i < len; i++) order.push(pick(CATS[pick(cats)].faces));
    return order;
  }

  // 손님 1명 또는 2~3명 일행이 한꺼번에 들어온다
  function spawnArrival() {
    const g = game;
    const room = customerCap() - g.customers.filter((c) => c.mood === 'wait' || c.mood === 'eat').length;
    if (room <= 0) return;
    const r = Math.random();
    const p3 = g.mode === 'play' ? (g.day >= 2 ? 0.15 : 0) : 0.18;
    const p2 = g.mode === 'play' ? 0.3 : 0.3;
    let size = r < p3 ? 3 : r < p3 + p2 ? 2 : 1;
    size = Math.min(size, room);
    if (size > 1) {
      const runs = [];
      for (const b of SEAT_BLOCKS) for (let k = 0; k + size <= b.length; k++) {
        const run = b.slice(k, k + size);
        if (run.every((s) => !seatCustomer(s))) runs.push(run);
      }
      if (runs.length) {
        const gid = g.nid++;
        g.groups[gid] = { size, paid: 0, failed: false };
        const shirt = pick(SHIRTS);
        for (const s of pick(runs)) spawnCustomer(genOrder(2), s, { group: gid, gsize: size, shirt });
        sfx('arrive');
        return;
      }
    }
    if (spawnCustomer()) sfx('arrive');
  }

  function spawnCustomer(order, seat, extra = {}) {
    const g = game;
    if (seat == null) {
      const free = SEATS.map((_, i) => i).filter((i) => !seatCustomer(i));
      if (!free.length) return null;
      seat = pick(free);
    }
    order = order || genOrder();
    const c = {
      id: g.nid++, seat, order, delivered: order.map(() => false), by: order.map(() => null), lastBy: null,
      patience: PATIENCE + teaBonus(), max: PATIENCE + teaBonus(), mood: 'wait', moodT: 0, worried: false, fresh: true,
      group: extra.group || null, gsize: extra.gsize || 1,
      shirt: extra.shirt || pick(SHIRTS), hair: Math.floor(Math.random() * 5), hairColor: pick(HAIRS),
    };
    g.customers.push(c);
    markSeat(c);
    return c;
  }

  function removeCustomer(c) {
    game.customers = game.customers.filter((x) => x !== c);
    for (const pl of game.plates) if (pl.target === c.id) retarget(pl, c.id);
    markSeat(c);
  }

  // 아직 주문이 남아 있고, 이미 날아가는 접시로도 채워지지 않은 음식 목록
  function openNeeds(c) {
    if (c.mood !== 'wait') return [];
    const rem = [];
    c.order.forEach((it, i) => { if (!c.delivered[i]) rem.push(it); });
    for (const pl of game.plates) {
      if (pl.target === c.id) { const k = rem.indexOf(pl.item); if (k >= 0) rem.splice(k, 1); }
    }
    return rem;
  }

  const groupMates = (c) => (c.group ? game.customers.filter((m) => m !== c && m.group === c.group) : []);
  const stillWants = (c, item) => c.mood === 'wait' && c.order.some((it, i) => it === item && !c.delivered[i]);

  // 같은 음식을 기다리는 다른 손님에게 접시를 보낸다 (가장 가까운 손님)
  function retarget(pl, excludeId) {
    const prev = pl.target != null ? customerById(pl.target) : null;
    pl.target = null;
    let best = null, bestD = 2;
    for (const c of game.customers) {
      if (c.id === excludeId || !openNeeds(c).includes(pl.item)) continue;
      const d = (((SEATS[c.seat].x - pl.x) % 1) + 1) % 1;
      if (d < bestD) { bestD = d; best = c; }
    }
    if (best) pl.target = best.id;
    markSeat(prev); markSeat(best);
    return best;
  }

  // ───────────────────────── 플레이어 행동 ─────────────────────────
  function roll(p) {
    if (p.rolling > 0) return false;
    if (p.cd > 0) { if (!p.isAI) toast('주사위 충전 중이야!'); return false; }
    // 정리 안 한 결과는 자동으로 버림
    let auto = 0;
    for (const r of p.results) if (r.state === 'pending') { r.state = 'tossed'; p.coins += tossValue(p); auto++; }
    if (auto && !p.isAI) toast(`정리 안 한 음식 ${auto}개는 버렸어 (+${auto * tossValue(p)}코인)`);
    const faces = CATS[p.diceType].faces;
    const n = diceCount(p);
    const res = [];
    if (game.mode === 'tutorial') {
      // 튜토리얼: 손님이 주문한 음식이 꼭 나오게!
      const c = game.customers.find((x) => x.mood === 'wait');
      if (c) for (const it of openNeeds(c)) if (ITEMS[it].cat === p.diceType && !p.inv.includes(it) && res.length < n) res.push(it);
    }
    while (res.length < n) res.push(Math.random() < 0.12 * p.upg.luck ? pick(faces.slice(4)) : pick(faces));
    p.results = res.map((item) => ({ item, state: 'pending' }));
    sfx('roll', p);
    p.rolling = 0.75;
    p.cd = diceCd(p);
    markDice(p); markPanel(p);
    return true;
  }
  function keep(p, i) {
    const r = p.results[i];
    if (!r || r.state !== 'pending' || p.rolling > 0) return false;
    if (p.inv.length >= invCap(p)) { if (!p.isAI) toast('인벤토리가 꽉 찼어!'); return false; }
    p.inv.push(r.item); r.state = 'kept';
    sfx('keep', p);
    markDice(p); markPanel(p);
    return true;
  }
  function toss(p, i) {
    const r = p.results[i];
    if (!r || r.state !== 'pending' || p.rolling > 0) return false;
    r.state = 'tossed'; p.coins += tossValue(p);
    sfx('toss', p);
    markDice(p); markPanel(p);
    return true;
  }
  function buy(p, id) {
    const price = priceOf(p, id);
    if (p.coins < price) { if (!p.isAI) toast('코인이 부족해!'); return false; }
    if (p.inv.length >= invCap(p)) { if (!p.isAI) toast('인벤토리가 꽉 찼어!'); return false; }
    p.coins -= price; p.inv.push(id);
    sfx('coin', p);
    markPanel(p);
    return true;
  }
  function upgrade(p, id) {
    const u = UPGRADES.find((x) => x.id === id);
    const lv = p.upg[id];
    if (lv >= u.costs.length) return false;
    if (p.coins < u.costs[lv]) { if (!p.isAI) toast('코인이 부족해!'); return false; }
    p.coins -= u.costs[lv]; p.upg[id]++;
    sfx('upgrade', p);
    if (!p.isAI) toast(`${u.name} Level ${p.upg[id]}!`);
    markPanel(p); markDice(p);
    return true;
  }
  function placePlate(p, idx) {
    if (idx == null || idx >= p.inv.length) return null;
    if (game.plates.filter((x) => x.owner === p.id).length >= 12) { if (!p.isAI) toast('컨베이어에 내 접시가 너무 많아!'); return null; }
    const item = p.inv.splice(idx, 1)[0];
    const pl = { id: game.nid++, item, owner: p.id, x: PLATE_SPAWN_X, target: null };
    game.plates.push(pl);
    sfx('place', p);
    markPanel(p);
    return pl;
  }
  function assign(pl, c) {
    if (!c || c.mood !== 'wait') return false;
    if (game.mode === 'tutorial' && !c.order.includes(pl.item)) {
      toast(`앗, ${ITEMS[pl.item].name}은(는) 이 손님 주문이 아니야!`);
      return false;
    }
    const prev = pl.target != null ? customerById(pl.target) : null;
    pl.target = c.id;
    markSeat(prev); markSeat(c);
    return true;
  }

  // ───────────────────────── 시뮬레이션 ─────────────────────────
  function update(dt) {
    const g = game;
    if (g.mode !== 'tutorial') {
      g.timeLeft -= dt;
      if (g.timeLeft <= 0) { g.timeLeft = 0; endRound(); return; }
    }
    for (const p of g.players) {
      if (p.cd > 0) p.cd = Math.max(0, p.cd - dt);
      if (p.rolling > 0) { p.rolling -= dt; if (p.rolling <= 0) { p.rolling = 0; markDice(p); } }
    }
    if (g.mode === 'tutorial') tutUpdate(dt);
    else {
      g.spawnT -= dt;
      if (g.spawnT <= 0) {
        g.spawnT = spawnInterval() * rand(0.7, 1.3);
        spawnArrival();
      }
    }
    for (const c of [...g.customers]) {
      if (c.mood === 'wait') {
        if (g.mode === 'tutorial') continue;
        c.patience -= dt;
        const w = c.patience < c.max * 0.3;
        if (w !== c.worried) { c.worried = w; markSeat(c); }
        if (c.patience <= 0) {
          c.patience = 0; c.mood = 'timeout'; c.moodT = 1.8; markSeat(c);
          loseCustomer(c, 'timeout');
          if (g.over) return;
        }
      } else {
        c.moodT -= dt;
        if (c.moodT <= 0) {
          if (c.mood === 'eat') { pay(c); c.mood = 'happy'; c.moodT = 1.1; markSeat(c); } else removeCustomer(c);
        }
      }
    }
    for (const pl of [...g.plates]) {
      const step = beltSpeed(playerById(pl.owner)) * dt;
      if (pl.target == null && playerById(pl.owner).upg.auto) {
        const c = g.customers.find((x) => openNeeds(x).includes(pl.item) && (((SEATS[x.seat].x - pl.x) % 1) + 1) % 1 <= step);
        if (c) { pl.x = SEATS[c.seat].x; deliver(pl, c); continue; }
      }
      if (pl.target != null) {
        const c = customerById(pl.target);
        if (!c || c.mood !== 'wait') retarget(pl, null); // 손님이 떠나면 같은 음식을 기다리는 손님에게
        else {
          const sx = SEATS[c.seat].x;
          const d = (((sx - pl.x) % 1) + 1) % 1;
          if (d <= step) { pl.x = sx; deliver(pl, c); continue; }
        }
      }
      pl.x = (pl.x + step) % 1;
    }
    if (g.ai) {
      for (const p of g.players) {
        if (!p.isAI) continue;
        p.aiT -= dt;
        if (p.aiT <= 0) { p.aiT = AI_LEVELS[g.ai].think * rand(0.75, 1.25); aiThink(p); }
      }
    }
    if (g.mode === 'play' && !g.goalReached && g.dayScore >= g.goal) {
      g.goalReached = true;
      toast('🎉 오늘의 목표 달성! 남은 시간 동안 더 벌어 보자!');
    }
  }

  // 음식이 손님에게 도착: 사람이 아니라 '메뉴'로 판정해요
  function takeItem(c, pl) {
    const idx = c.order.findIndex((it, i) => it === pl.item && !c.delivered[i]);
    if (idx < 0 || c.mood !== 'wait') return false;
    c.delivered[idx] = true; c.by[idx] = pl.owner; c.lastBy = pl.owner;
    game.plates = game.plates.filter((x) => x !== pl);
    if (ui.selPlate === pl.id) ui.selPlate = null;
    if (c.delivered.every(Boolean)) { c.mood = 'eat'; c.moodT = 1.8; }
    for (const other of game.plates) if (other.target === c.id && !openNeeds(c).includes(other.item) && !stillWants(c, other.item)) retarget(other, c.id);
    markSeat(c);
    sfx('keep', playerById(pl.owner));
    return true;
  }

  function deliver(pl, c) {
    const g = game;
    // 1) 이 손님이 그 메뉴를 기다리고 있으면 정답
    if (takeItem(c, pl)) return;
    // 2) 같은 일행 중 누가 그 메뉴를 시켰으면 → 일행에게 전달 (정답)
    const mate = groupMates(c).find((m) => stillWants(m, pl.item));
    if (mate) {
      takeItem(mate, pl);
      if (!playerById(pl.owner).isAI) fxAtSeat(mate.seat, '일행이 받았어요!', 'bonus');
      return;
    }
    // 3) 이미 받은 메뉴면 → 같은 메뉴를 시킨 다른 손님에게 계속 이동 (정답으로 쳐 줌)
    if (c.order.includes(pl.item)) {
      const next = retarget(pl, c.id);
      markSeat(c);
      if (!playerById(pl.owner).isAI) fxAtSeat(c.seat, next ? '이미 받았어요! 다른 손님에게 →' : '이미 받았어요!', 'bad');
      return;
    }
    // 4) 아무도 안 시킨 메뉴! 손님이 인상을 찌푸리고 나간다
    g.plates = g.plates.filter((x) => x !== pl);
    if (ui.selPlate === pl.id) ui.selPlate = null;
    c.mood = 'angry'; c.moodT = 1.8; c.wrongBy = pl.owner;
    markSeat(c);
    fxAtSeat(c.seat, '이거 안 시켰어요!', 'bad');
    window.AUDIO && AUDIO.sfx('wrong');
    g.stats.wrong++;
    loseCustomer(c, 'wrong');
  }

  function loseCustomer(c, why) {
    const g = game;
    g.stats.lost++;
    if (c.group && g.groups[c.group]) g.groups[c.group].failed = true;
    for (const pl of g.plates) if (pl.target === c.id) retarget(pl, c.id);
    if (g.mode === 'play') {
      g.hearts--;
      ui.dirty.top = true;
      if (g.hearts <= 0) { g.hearts = 0; gameOver('hearts'); }
    } else if (g.mode === 'versus' && why === 'wrong') {
      const p = playerById(c.wrongBy);
      g.teamScore[p.team] = Math.max(0, g.teamScore[p.team] - 3);
      fxAtSeat(c.seat, `${p.team}팀 -3`, 'bad', 0.4);
    }
  }

  function pay(c) {
    const g = game;
    const cats = new Set(c.order.map((it) => ITEMS[it].cat));
    const setBonus = (cats.size - 1) * 5;
    const speedTip = g.mode === 'tutorial' ? 3 : Math.round(4 * c.patience / c.max);
    const gains = new Map();
    c.order.forEach((it, i) => {
      const p = playerById(c.by[i]);
      gains.set(p, (gains.get(p) || 0) + ITEMS[it].value + p.upg.tip);
    });
    const last = playerById(c.lastBy);
    let groupBonus = 0;
    const grp = c.group && g.groups[c.group];
    if (grp) { grp.paid++; if (grp.paid === grp.size && !grp.failed) groupBonus = 4 * grp.size; }
    gains.set(last, (gains.get(last) || 0) + setBonus + speedTip + groupBonus);
    let total = 0;
    for (const [p, amt] of gains) {
      p.coins += amt; p.earned += amt; total += amt;
      if (g.mode === 'versus') g.teamScore[p.team] += amt;
      markPanel(p);
    }
    last.served++;
    g.dayScore += total; g.totalScore += total; g.stats.served++;
    fxAtSeat(c.seat, `+${total}코인`, 'gain');
    if (setBonus) fxAtSeat(c.seat, `세트 보너스 +${setBonus}`, 'bonus', 0.35);
    if (groupBonus) fxAtSeat(c.seat, `일행 보너스 +${groupBonus}`, 'bonus', 0.7);
    window.AUDIO && AUDIO.sfx(setBonus || groupBonus ? 'bonus' : 'coin');
    ui.dirty.top = true;
  }

  // ───────────────────────── AI ─────────────────────────
  function demand() {
    const need = {};
    for (const c of game.customers) if (c.mood === 'wait') for (const it of openNeeds(c)) need[it] = (need[it] || 0) + 1;
    return need;
  }
  function aiThink(p) {
    const L = AI_LEVELS[game.ai];
    if (p.rolling > 0) return;
    const need = demand();
    for (const it of p.inv) if (need[it]) need[it]--;
    // 1) 굴린 결과 정리
    if (p.results.some((r) => r.state === 'pending')) {
      p.results.forEach((r, i) => {
        if (r.state !== 'pending') return;
        if (need[r.item] > 0 && p.inv.length < invCap(p)) { keep(p, i); need[r.item]--; }
        else if (p.inv.length < invCap(p) - 2 && ITEMS[r.item].value >= 6 && Math.random() < 0.5) keep(p, i);
        else toss(p, i);
      });
      return;
    }
    // 2) 가진 음식으로 손님 대접
    const waiting = game.customers.filter((c) => c.mood === 'wait').sort((a, b) => a.patience - b.patience);
    for (const c of waiting) {
      for (const it of openNeeds(c)) {
        const idx = p.inv.indexOf(it);
        if (idx < 0) continue;
        let target = c;
        if (Math.random() < L.mistake && waiting.length > 1) target = pick(waiting.filter((x) => x !== c));
        const pl = placePlate(p, idx);
        if (pl) assign(pl, target);
        return;
      }
    }
    // 3) 필요한 주사위 굴리기
    if (p.cd <= 0) {
      const score = {};
      for (const [it, n] of Object.entries(need)) if (n > 0) score[ITEMS[it].cat] = (score[ITEMS[it].cat] || 0) + n;
      const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0];
      p.diceType = best ? best[0] : pick(CAT_ORDER);
      roll(p);
      return;
    }
    // 4) 상점에서 사기 / 업그레이드
    if (L.buy) {
      const want = Object.entries(need).filter(([, n]) => n > 0).map(([it]) => it).sort((a, b) => ITEMS[b].value - ITEMS[a].value)[0];
      if (want && p.coins >= priceOf(p, want) + 6 && buy(p, want)) return;
    }
    if (Math.random() < L.upgrade) {
      for (const id of ['belt', 'dice', 'count', 'tip', 'tea', 'inv']) {
        const u = UPGRADES.find((x) => x.id === id);
        const lv = p.upg[id];
        if (lv < u.costs.length && p.coins >= u.costs[lv] + 8) { upgrade(p, id); return; }
      }
    }
  }

  // ───────────────────────── 튜토리얼 ─────────────────────────
  const TUT_ORDERS = [['egg', 'salmon'], ['ebiten', 'tiger'], ['shrimp', 'matcha']];
  const TUT_SEATS = [2, 11, 5];
  const TUT_INTRO = [
    { expr: 'wave', text: '안녕! 스시게임을 알려줄게!' },
    { expr: 'grin', text: '스시게임은… 스시 주사위를 굴려 손님에게 대접하고… (어쩌구 저쩌구…………………) … 미안, 너무 말이 어렵지?\n일단 먼저 움직이면서 해보자!' },
    { expr: 'point', text: "먼저, 손님이 오잖아? 그 손님이 초밥을 만약 계란초밥 1개, 연어초밥 1개를 시키면 주사위 '굴리기!' 버튼을 클릭해서 주사위를 굴려!", focus: '#rollBtn' },
    { expr: 'smile', text: '주사위의 면은 계란초밥 2면, 연어초밥 2면, 새우초밥과 참치초밥은 각각 1면이야! 어쨌든 만약 주사위를 굴렸을 때 계란초밥 3개, 연어초밥 1개가 나오면,', extra: 'dice' },
    { expr: 'cool', text: '손님이 주문한 스시 빼고 남은 계란초밥 2개는 버릴지, 아니면 인벤토리에 보관해서 사용할지 고를 수 있어! 만약 버리면 1코인을 얻어!\n그리고 주사위 종류가 있는데, 스시 주사위, 타이거롤 스시 주사위, 튀김 주사위, 후식 주사위가 있어! 주사위를 선택할 수 있지!', focus: '.dtypes' },
    { expr: 'think', text: '이제 스시가 준비되면 컨베이어에 빨간색 표시된 곳을 클릭하면, 스시가 계속 이동해. 이때, 메뉴를 주문한 사람을 클릭하면 스시가 거기로 도착해. 그리고 다 먹으면 돈을 줘. 가치가 높은 스시일수록 돈이 많아져.\n근데 만약에 잘못된 메뉴를 주면 손님이 인상을 찌푸리고 나가. 그리고 손님은 60초만 기다려서, 게이지가 다 닳으면 손님이 나가. 정확하고 빨리 하는 게 좋겠지?', extra: 'faces', focus: '.redzone' },
    { expr: 'star', text: '그리고, 스시뿐만 아니라 만약 스시, 튀김, 디저트를 시킨다면 돈이 더 늘어나겠지?! 그리고 상점에서 스시가 부족하면 살 수 있어! 또, 업그레이드도 할 수 있지!\n한 번 실전으로 가볼까?', extra: 'upgrade' },
  ];
  const TUT_END = [
    { expr: 'star', text: '잘했어! 미션을 클리어했네! 앞으로 그렇게 하면 돼!' },
    { expr: 'point', text: '참고로 협동뿐만 아니라 다른 사람과 대결하는 것도 있어! 그리고 만약 손님들이 다 나가거나 미션을 클리어하지 못하면 게임이 끝나!\n2인 협동도 있고, 플레이어와 대결, AI와 대결 등이 있어! 앞으로 식당을 잘 운영해 봐!' },
  ];

  function tutUpdate(dt) {
    const t = game.tut;
    if (t.phase !== 'play') return;
    if (game.customers.length) return;
    if (t.idx < 3) {
      t.wait -= dt;
      if (t.wait <= 0) {
        spawnCustomer(TUT_ORDERS[t.idx], TUT_SEATS[t.idx]);
        t.idx++; t.wait = 1.0;
        if (t.idx === 1) toast('첫 번째 손님이 왔어!');
      }
    } else {
      t.phase = 'done';
      storage.set(TUT_KEY, '1');
      showDialog(TUT_END, () => goMenu());
    }
  }

  function tutHint() {
    const g = game;
    if (!g || g.mode !== 'tutorial' || g.tut.phase !== 'play') return null;
    const p = me();
    const c = g.customers.find((x) => x.mood === 'wait');
    if (!c) {
      const other = g.customers[0];
      if (other && other.mood === 'eat') return { text: '냠냠… 손님이 먹고 있어!' };
      if (other && other.mood === 'happy') return { text: '손님이 돈을 냈어! 🎉' };
      return { text: '손님이 오고 있어…' };
    }
    const needs = openNeeds(c);
    // 선택된 접시가 있으면 → 손님 클릭
    const selPl = ui.selPlate != null ? plateById(ui.selPlate) : null;
    if (selPl && needs.includes(selPl.item)) return { el: `#seat${c.seat} .cust`, text: `주문한 손님을 클릭해! 접시가 손님에게 도착할 거야.` };
    if (!needs.length) return { text: '접시가 손님에게 가고 있어! 잠깐 기다려 봐.' };
    const need = needs[0];
    const nm = ITEMS[need].name;
    const freePl = g.plates.find((x) => x.owner === p.id && x.target == null && x.item === need);
    if (freePl) return { el: `#plate${freePl.id}`, text: `컨베이어 위의 ${eul(nm)} 클릭해서 골라!` };
    const ii = p.inv.indexOf(need);
    if (ii >= 0) {
      if (ui.selInv != null && p.inv[ui.selInv] === need) return { el: '.redzone', text: `빨간색 표시된 곳을 클릭해서 ${eul(nm)} 컨베이어에 올려!` };
      return { el: `#leftPanel [data-act="inv"][data-i="${ii}"]`, text: `인벤토리에서 ${eul(nm)} 클릭해!` };
    }
    if (p.rolling > 0) return { el: '.tray', text: '데굴데굴…' };
    const ri = p.results.findIndex((r) => r.state === 'pending' && r.item === need);
    if (ri >= 0) return { el: `#dicePanel [data-act="keep"][data-i="${ri}"]`, text: `${eul(nm)} '보관'해서 인벤토리에 넣어! (필요 없는 건 '버리기'하면 1코인!)` };
    const cat = ITEMS[need].cat;
    if (p.diceType !== cat) return { el: `#dicePanel [data-act="dicetype"][data-t="${cat}"]`, text: `${eul(nm)} 만들려면 '${CATS[cat].dice}'를 골라!` };
    if (p.cd > 0) return { el: '#rollBtn', text: '주사위 충전 중… 잠깐만!' };
    return { el: '#rollBtn', text: `'굴리기!' 버튼을 눌러서 ${eul(nm)} 만들자!` };
  }

  // ───────────────────────── 라운드 종료 ─────────────────────────
  function endRound() {
    const g = game;
    if (g.over) return;
    g.over = true;
    if (g.mode === 'versus') return showVersusResult();
    if (g.dayScore >= g.goal) {
      g.hearts = Math.min(5, g.hearts + 1);
      const clearedDay = g.day;
      g.lastDayScore = g.dayScore; g.lastGoal = g.goal;
      g.day++;
      g.over = false;
      g.pendingDay = true;
      setupRound();
      g.timeLeft = 0; // 다음 날 시작 전 대기
      storage.set(SAVE_KEY, JSON.stringify(g));
      syncAll();
      showModal(`
        <div class="bigface">${ART.customer('happy', '#ffb703', 1, '#e8453c')}</div>
        <h2>${clearedDay}일차 미션 클리어! 🎉</h2>
        <div class="statlist">
          <div><span>오늘 번 돈</span><b>${g.lastDayScore}</b></div>
          <div><span>목표</span><b>${g.lastGoal}</b></div>
          <div><span>대접한 손님</span><b>${g.stats.served}명</b></div>
          <div><span>남은 하트</span><b>${'❤'.repeat(g.hearts)}</b></div>
        </div>
        <p>${g.day}일차에는 ${g.day <= 4 ? `<b>${CATS[CAT_ORDER[Math.min(3, g.day - 1)]].name}</b> 주문도 들어와요! ` : ''}목표는 <b>${g.goal}코인</b>이에요.<br>자동 저장했어요.</p>
        <div class="actions">
          <button class="btn red" data-act="nextday">다음 날로 ▶</button>
          <button class="btn" data-act="menu">메인으로</button>
        </div>`);
    } else {
      gameOver('goal');
    }
  }

  function gameOver(why) {
    const g = game;
    g.over = true;
    storage.del(SAVE_KEY);
    const msg = why === 'hearts' ? '손님들이 모두 화가 나서 나가 버렸어…' : `목표 ${g.goal}코인을 채우지 못했어… (${g.dayScore}코인)`;
    showModal(`
      <div class="bigface">${ART.customer('timeout', '#cdb4db', 0)}</div>
      <h2>게임 끝!</h2>
      <p>${msg}</p>
      <div class="statlist">
        <div><span>도착한 날</span><b>${g.day}일차</b></div>
        <div><span>총 매출</span><b>${g.totalScore}코인</b></div>
        <div><span>대접한 손님</span><b>${g.stats.served}명</b></div>
        <div><span>떠난 손님</span><b>${g.stats.lost}명</b></div>
      </div>
      <div class="actions">
        <button class="btn red" data-act="retry">다시 하기</button>
        <button class="btn" data-act="menu">메인으로</button>
      </div>`);
  }

  function showVersusResult() {
    const g = game;
    const { A, B } = g.teamScore;
    const win = A === B ? '무승부!' : A > B ? `${teamLabel('A')} 승리!` : `${teamLabel('B')} 승리!`;
    const rows = [...g.players].sort((a, b) => b.earned - a.earned)
      .map((p) => `<div><span style="color:${p.color}">● ${esc(p.name)} <small>(${p.team}팀)</small></span><b>${p.earned}코인 · ${p.served}명</b></div>`).join('');
    storage.del(SAVE_KEY);
    showModal(`
      <div class="winner">🏆 ${win}</div>
      <p class="vs-score"><span class="a">${teamLabel('A')} ${A}</span> : <span class="b">${B} ${teamLabel('B')}</span></p>
      <div class="statlist">${rows}</div>
      <div class="actions">
        <button class="btn red" data-act="retry">다시 대결</button>
        <button class="btn" data-act="menu">메인으로</button>
      </div>`);
  }
  function teamLabel(t) {
    if (game.ai) return t === 'A' ? '우리 팀' : `AI(${AI_LEVELS[game.ai].name})`;
    return `${t}팀`;
  }

  // ───────────────────────── 렌더링 ─────────────────────────
  function buildGame() {
    ui.screen = 'game';
    ui.selInv = null; ui.selPlate = null; ui.plateEls = new Map(); ui.topCache = '';
    const seatHTML = (i) => `<div class="seat" id="seat${i}" data-act="seat" data-s="${i}" style="left:${SEATS[i].x * 100}%"></div>`;
    app.innerHTML = `
      <div class="game" id="game">
        <header class="topbar">
          <span class="mode-label" id="modeLabel"></span>
          <div class="mid" id="tbMid"></div>
          <div class="right"><span class="hearts" id="hearts"></span><button class="btn small" data-act="sound" title="배경음악 켜기/끄기">${soundIcon()}</button><button class="btn small" data-act="pause">⏸ 멈춤</button></div>
        </header>
        <div class="upper">
          <section class="panel" id="leftPanel"></section>
          <section class="panel" id="dicePanel"></section>
        </div>
        <div class="restaurant-wrap">
          <section class="restaurant" id="restaurant">
            <div class="seatrow top">${[0, 1, 2, 3, 4, 5, 6, 7].map(seatHTML).join('')}</div>
            <div class="belt" id="belt">
              <div class="belt-stripes"></div>
              <div class="redzone" data-act="redzone"><span>▶ 올리기</span></div>
              <div class="plates" id="plates"></div>
            </div>
            <div class="seatrow bottom">${[8, 9, 10, 11, 12, 13, 14, 15].map(seatHTML).join('')}</div>
          </section>
        </div>
      </div>
      <div class="hint-ring" id="hintRing"></div>
      <div class="hint-text" id="hintText"></div>`;
    syncAll();
  }
  function syncAll() {
    ui.dirty.panel = true; ui.dirty.dice = true; ui.dirty.top = true; ui.topCache = '';
    for (let i = 0; i < 16; i++) ui.dirty.seats.add(i);
  }

  function renderPanel() {
    const el = document.getElementById('leftPanel');
    if (!el) return;
    const p = me();
    const cap = invCap(p);
    if (ui.selInv != null && ui.selInv >= p.inv.length) ui.selInv = null;
    let slots = '';
    for (let i = 0; i < cap; i++) {
      const it = p.inv[i];
      slots += it
        ? `<button class="slot ${ui.selInv === i ? 'sel' : ''}" data-act="inv" data-i="${i}" title="${ITEMS[it].name} (${ITEMS[it].value}코인)">${ART.item(it, 34)}</button>`
        : '<div class="slot"></div>';
    }
    const tabs = game.players.length > 1
      ? `<div class="ptabs">${game.players.map((q, i) => `<button class="ptab ${i === game.active ? 'on' : ''} ${q.isAI ? 'ai' : ''}" style="--pc:${q.color}" data-act="tab" data-i="${i}" ${q.isAI ? 'disabled title="AI 플레이어"' : `title="숫자키 ${i + 1}"`}>${esc(q.name)}${game.mode === 'versus' ? ` <small>${q.team}팀</small>` : ''}${q.isAI ? ` <small>🪙${q.coins}</small>` : ''}</button>`).join('')}</div>`
      : '';
    const sel = ui.selInv != null ? p.inv[ui.selInv] : null;
    const selPl = ui.selPlate != null ? plateById(ui.selPlate) : null;
    let selInfo = '인벤토리 음식을 고르고 → 빨간 구역 클릭 → 손님 클릭!';
    if (sel) selInfo = `선택: <b>${ITEMS[sel].name}</b> → 빨간 구역이나 손님을 클릭! <button class="btn small" data-act="invtoss">버리기 +${tossValue(p)}</button>`;
    else if (selPl) selInfo = `접시 선택: <b>${ITEMS[selPl.item].name}</b> → 주문한 손님을 클릭!`;

    let shop;
    if (ui.shopTab === 'shop') {
      shop = `<div class="shop">${CAT_ORDER.flatMap((c) => CATS[c].faces.filter((f, i, a) => a.indexOf(f) === i)).map((id) => {
        const it = ITEMS[id];
        const pr = priceOf(p, id);
        return `<button class="shopitem" data-act="buy" data-item="${id}" ${p.coins < pr || p.inv.length >= cap ? 'disabled' : ''} title="${it.name}">
          ${ART.item(id, 30)}<span class="nm">${it.name}</span><span class="pr">🪙${pr}</span></button>`;
      }).join('')}</div>`;
    } else {
      shop = `<div class="upgs">${UPGRADES.map((u) => {
        const lv = p.upg[u.id];
        const max = lv >= u.costs.length;
        return `<div class="upg"><div><div class="t">${u.name} <span class="lv">Level ${lv}${max ? ' (MAX)' : ''}</span></div><div class="d">${u.desc}</div></div>
          <button class="btn small" data-act="upg" data-id="${u.id}" ${max || p.coins < u.costs[lv] ? 'disabled' : ''}>${max ? 'MAX' : `🪙${u.costs[lv]}`}</button></div>`;
      }).join('')}</div>`;
    }
    el.innerHTML = `${tabs}
      <div class="wallet"><span class="who"><i class="dot" style="background:${p.color}"></i>${esc(p.name)}${game.mode === 'versus' ? ` · ${teamLabel(p.team)}` : ''}</span><span class="coin">🪙 ${p.coins} 코인</span></div>
      <h3>인벤토리 <small>${p.inv.length}/${cap}</small></h3>
      <div class="inv">${slots}</div>
      <div class="selinfo">${selInfo}</div>
      <div class="shoptabs"><button class="${ui.shopTab === 'shop' ? 'on' : ''}" data-act="shoptab" data-t="shop">상점</button><button class="${ui.shopTab === 'upg' ? 'on' : ''}" data-act="shoptab" data-t="upg">업그레이드</button></div>
      ${shop}`;
    document.getElementById('restaurant')?.classList.toggle('armed', !!(sel || selPl));
    document.querySelector('.redzone')?.classList.toggle('armed', !!sel);
    for (const s of document.querySelectorAll('.seat')) s.classList.toggle('armed', !!(sel || selPl));
  }

  function renderDice() {
    const el = document.getElementById('dicePanel');
    if (!el) return;
    const p = me();
    const n = diceCount(p);
    const rolling = p.rolling > 0;
    let tray = '';
    for (let i = 0; i < n; i++) {
      const r = p.results[i];
      const face = r ? ART.item(rolling ? pick(CATS[p.diceType].faces) : r.item, 44) : '<span class="q">?</span>';
      let under = '<div class="dstate"></div>';
      if (r && !rolling) {
        if (r.state === 'pending') under = `<div class="dbtns"><button class="keep" data-act="keep" data-i="${i}">보관</button><button class="toss" data-act="toss" data-i="${i}">버리기</button></div>`;
        else under = `<div class="dstate">${r.state === 'kept' ? '보관함 ✔' : `+${tossValue(p)}코인`}</div>`;
      }
      tray += `<div class="diecol"><div class="die ${rolling ? 'rolling' : ''} ${r && !rolling ? r.state : ''}">${face}</div>${under}</div>`;
    }
    const pending = !rolling && p.results.some((r) => r.state === 'pending');
    const facesInfo = (() => {
      const cnt = {};
      for (const f of CATS[p.diceType].faces) cnt[f] = (cnt[f] || 0) + 1;
      return Object.entries(cnt).map(([f, k]) => `${ITEMS[f].name}×${k}`).join(' · ');
    })();
    el.innerHTML = `
      <div class="dtypes">${CAT_ORDER.map((t) => `<button class="dtype ${p.diceType === t ? 'on' : ''}" data-act="dicetype" data-t="${t}" ${rolling ? 'disabled' : ''}>${ART.item(CATS[t].faces[4], 28)}<span>${CATS[t].dice}</span></button>`).join('')}</div>
      <div class="dicebox">
        <div class="tray">${tray}</div>
        <div class="rollcol">
          <button class="rollbtn" id="rollBtn" data-act="roll" title="단축키 R"><span class="cd"></span><b>굴리기!</b><small id="cdText"></small></button>
          <div class="bulk">${pending ? '<button class="btn small" data-act="keepall">모두 보관</button><button class="btn small" data-act="tossall">모두 버리기</button>' : ''}</div>
        </div>
      </div>
      <div class="faces">${CATS[p.diceType].dice} 면: ${facesInfo}</div>`;
  }

  function renderSeat(i) {
    const el = document.getElementById(`seat${i}`);
    if (!el) return;
    const c = seatCustomer(i);
    if (!c) { el.className = 'seat'; el.innerHTML = '<div class="bubble none"></div><div class="cust"></div><div class="gauge empty"><i></i></div><div class="cushion"></div>'; ui.seatRefs[i] = null; return; }
    const coming = openNeeds(c);
    const inflight = [];
    c.order.forEach((it, k) => { if (!c.delivered[k]) inflight.push(it); });
    for (const it of coming) { const k = inflight.indexOf(it); if (k >= 0) inflight.splice(k, 1); }
    let bubble;
    if (c.mood === 'wait') {
      const fl = [...inflight];
      bubble = c.order.map((it, k) => {
        let cls = '';
        if (c.delivered[k]) cls = 'done';
        else { const j = fl.indexOf(it); if (j >= 0) { fl.splice(j, 1); cls = 'coming'; } }
        return `<span class="oi ${cls}" title="${ITEMS[it].name}">${ART.item(it, 30)}</span>`;
      }).join('');
    } else {
      bubble = `<span class="say">${{ eat: '냠냠!', happy: '잘 먹었어요!', angry: '이게 뭐야!', timeout: '너무 늦어…' }[c.mood]}</span>`;
    }
    let mood = c.mood === 'wait' ? (c.worried ? 'worried' : 'wait') : c.mood;
    const anim = c.fresh ? 'arrive' : (c.mood === 'angry' || c.mood === 'timeout') ? c.mood : c.mood === 'eat' ? 'eat' : '';
    c.fresh = false;
    el.className = `seat has ${ui.selInv != null || ui.selPlate != null ? 'armed' : ''} ${c.group ? 'grp' : ''}`;
    const tag = c.group ? `<span class="gtag" style="background:${c.shirt}" title="일행 ${c.gsize}명 — 일행끼리는 음식을 나눠 받아요">👥${c.gsize}</span>` : '';
    el.innerHTML = `<div class="bubble">${tag}${bubble}</div><div class="cust ${anim}">${ART.customer(mood, c.shirt, c.hair, c.hairColor)}</div>
      <div class="gauge ${c.mood === 'wait' ? '' : 'empty'}"><i></i></div><div class="cushion"></div>`;
    ui.seatRefs[i] = { gauge: el.querySelector('.gauge i') };
  }

  function topHTML() {
    const g = game;
    const t = Math.ceil(g.timeLeft);
    if (g.mode === 'tutorial') return `<span>미션: 손님 3명에게 대접하기 (${g.stats.served}/3)</span>`;
    if (g.mode === 'versus') {
      return `<span class="timer ${t <= 15 ? 'low' : ''}">⏱ ${fmtTime(g.timeLeft)}</span>
        <span class="vs-score"><span class="a">${teamLabel('A')} ${g.teamScore.A}</span> : <span class="b">${g.teamScore.B} ${teamLabel('B')}</span></span>`;
    }
    const pct = clamp(g.dayScore / g.goal, 0, 1) * 100;
    return `<span class="timer ${t <= 15 ? 'low' : ''}">⏱ ${fmtTime(g.timeLeft)}</span>
      <span>목표 ${g.dayScore}/${g.goal} <span class="goalbar"><i style="width:${pct}%"></i></span></span>`;
  }

  function frameRender() {
    if (ui.screen !== 'game' || !game) return;
    const g = game;
    const gameEl = document.getElementById('game');
    gameEl.classList.toggle('frozen', isFrozen());
    // 상단바
    const label = g.mode === 'tutorial' ? '📘 튜토리얼' : g.mode === 'versus' ? `⚔ 대결${g.ai ? ` · AI ${AI_LEVELS[g.ai].name}` : ''}` : `🍣 ${g.day}일차${g.players.length > 1 ? ` · ${g.players.length}인 협동` : ''}`;
    const top = label + '|' + topHTML() + '|' + g.hearts;
    if (top !== ui.topCache) {
      ui.topCache = top;
      document.getElementById('modeLabel').textContent = label;
      document.getElementById('tbMid').innerHTML = topHTML();
      document.getElementById('hearts').textContent = g.mode === 'play' ? '❤'.repeat(g.hearts) + '♡'.repeat(5 - g.hearts) : '';
    }
    if (ui.dirty.panel) { ui.dirty.panel = false; renderPanel(); }
    if (ui.dirty.dice) { ui.dirty.dice = false; renderDice(); }
    if (ui.dirty.seats.size) { for (const s of ui.dirty.seats) renderSeat(s); ui.dirty.seats.clear(); }
    // 주사위 굴리는 중 깜빡이기 & 쿨다운
    const p = me();
    if (p.rolling > 0) {
      ui.flicker -= 1;
      if (ui.flicker <= 0) {
        ui.flicker = 4;
        for (const d of document.querySelectorAll('#dicePanel .die')) d.innerHTML = ART.item(pick(CATS[p.diceType].faces), 44);
      }
    }
    const rb = document.getElementById('rollBtn');
    if (rb) {
      rb.style.setProperty('--cd', p.cd > 0 ? (p.cd / diceCd(p)).toFixed(3) : 0);
      const ct = document.getElementById('cdText');
      const txt = p.cd > 0 ? `${p.cd.toFixed(1)}초` : '';
      if (ct.textContent !== txt) ct.textContent = txt;
    }
    // 게이지
    for (const c of g.customers) {
      const ref = ui.seatRefs[c.seat];
      if (!ref || !ref.gauge) continue;
      const f = c.patience / c.max;
      ref.gauge.style.width = `${f * 100}%`;
      ref.gauge.style.background = f > 0.5 ? '#4caf50' : f > 0.25 ? '#f2b705' : '#e8453c';
    }
    // 접시
    const layer = document.getElementById('plates');
    const alive = new Set();
    for (const pl of g.plates) {
      alive.add(pl.id);
      let el = ui.plateEls.get(pl.id);
      if (!el) {
        el = document.createElement('button');
        el.className = 'plate';
        el.id = `plate${pl.id}`;
        el.dataset.act = 'plate'; el.dataset.id = pl.id;
        el.style.setProperty('--pc', playerById(pl.owner).color);
        el.innerHTML = ART.item(pl.item, 38);
        el.title = `${ITEMS[pl.item].name} (${playerById(pl.owner).name})`;
        layer.appendChild(el);
        ui.plateEls.set(pl.id, el);
      }
      el.style.left = `${pl.x * 100}%`;
      el.classList.toggle('sel', ui.selPlate === pl.id);
      el.classList.toggle('go', pl.target != null);
    }
    for (const [id, el] of ui.plateEls) if (!alive.has(id)) { el.remove(); ui.plateEls.delete(id); }
    // 선택된 접시의 목표 손님 표시
    // 튜토리얼 힌트
    renderHint();
  }

  function renderHint() {
    const ring = document.getElementById('hintRing');
    const text = document.getElementById('hintText');
    if (!ring) return;
    const h = !ui.dialog && !ui.modal && !ui.paused ? tutHint() : null;
    if (!h) { ring.style.display = 'none'; text.style.display = 'none'; return; }
    text.style.display = 'block';
    if (text.textContent !== h.text) text.textContent = h.text;
    const el = h.el ? document.querySelector(h.el) : null;
    if (!el) { ring.style.display = 'none'; return; }
    if (ui.hintTarget !== h.el) { ui.hintTarget = h.el; el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); }
    const r = el.getBoundingClientRect();
    ring.style.display = 'block';
    ring.style.left = `${r.left - 6}px`; ring.style.top = `${r.top - 6}px`;
    ring.style.width = `${r.width + 12}px`; ring.style.height = `${r.height + 12}px`;
  }

  // ───────────────────────── 효과 ─────────────────────────
  function toast(msg) {
    document.querySelectorAll('.toast').forEach((t) => t.remove());
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2000);
  }
  function fxAtSeat(seat, text, kind = 'gain', delay = 0) {
    const el = document.querySelector(`#seat${seat} .cust`);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const f = document.createElement('div');
    f.className = `fx-pop ${kind}`; f.textContent = text;
    f.style.left = `${r.left + r.width / 2}px`; f.style.top = `${r.top + (delay ? 20 : 0)}px`;
    f.style.animationDelay = `${delay}s`;
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 1400 + delay * 1000);
  }

  // ───────────────────────── 대화창 / 모달 ─────────────────────────
  function dialogExtra(kind) {
    if (kind === 'faces') {
      return `<div class="facecard">${ART.customer('angry', '#8ecae6', 0)}<span>잘못된 음식이 나올 때</span></div>
        <div class="facecard">${ART.customer('timeout', '#f4a261', 0)}<span>게이지가 다 닳았을 때</span></div>`;
    }
    if (kind === 'upgrade') return '<div class="upgcard">업그레이드<br>컨베이어 이동속도 UP <span class="c">10코인</span> : Level 1<br>등등…</div>';
    if (kind === 'dice') {
      return `<div class="facestrip">${['egg', 'egg', 'egg', 'salmon'].map((f) => `<div class="die">${ART.item(f, 36)}</div>`).join('')}</div>`;
    }
    return '';
  }
  function showDialog(list, onDone) {
    ui.dialog = { list, i: 0, shown: 0, onDone };
    renderDialog();
  }
  function renderDialog() {
    document.querySelector('.overlay.dialog')?.remove();
    const d = ui.dialog;
    if (!d) return;
    const line = d.list[d.i];
    const wrap = document.createElement('div');
    wrap.className = 'overlay dialog';
    wrap.innerHTML = `<div class="dlg">
      <div class="guide">${ART.guide(line.expr)}</div>
      <div class="box" data-act="dlgnext">
        <span class="name">안내자</span>
        <div class="text"></div>
        ${line.extra ? `<div class="extra">${dialogExtra(line.extra)}</div>` : ''}
        <button class="next" data-act="dlgnext">(계속하기) → <span class="tri">△</span></button>
      </div></div>`;
    document.body.appendChild(wrap);
    d.textEl = wrap.querySelector('.text');
    d.shown = 0;
  }
  function dialogTick(dt) {
    const d = ui.dialog;
    if (!d || !d.textEl) return;
    const full = d.list[d.i].text;
    if (d.shown < full.length) {
      d.shown = Math.min(full.length, d.shown + dt * 45);
      d.textEl.textContent = full.slice(0, Math.floor(d.shown));
    }
    const line = d.list[d.i];
    if (line.focus && ui.screen === 'game') {
      const ring = document.getElementById('hintRing');
      const el = document.querySelector(line.focus);
      if (ring && el) {
        const r = el.getBoundingClientRect();
        Object.assign(ring.style, { display: 'block', left: `${r.left - 6}px`, top: `${r.top - 6}px`, width: `${r.width + 12}px`, height: `${r.height + 12}px` });
      }
    }
  }
  function dialogNext() {
    const d = ui.dialog;
    if (!d) return;
    const full = d.list[d.i].text;
    if (d.shown < full.length) { d.shown = full.length; d.textEl.textContent = full; return; }
    d.i++;
    if (d.i >= d.list.length) {
      ui.dialog = null;
      document.querySelector('.overlay.dialog')?.remove();
      const ring = document.getElementById('hintRing'); if (ring) ring.style.display = 'none';
      d.onDone && d.onDone();
    } else renderDialog();
  }

  function showModal(html) {
    closeModal();
    ui.modal = true;
    const wrap = document.createElement('div');
    wrap.className = 'overlay modal-wrap';
    wrap.innerHTML = `<div class="modal">${html}</div>`;
    document.body.appendChild(wrap);
  }
  function closeModal() {
    document.querySelectorAll('.overlay.modal-wrap').forEach((m) => m.remove());
    ui.modal = null;
  }

  // ───────────────────────── 메뉴 ─────────────────────────
  function goMenu() {
    closeModal();
    ui.dialog = null; document.querySelector('.overlay.dialog')?.remove();
    ui.paused = false; ui.screen = 'menu'; game = null;
    document.querySelectorAll('.toast,.fx-pop').forEach((x) => x.remove());
    const save = storage.get(SAVE_KEY);
    let saveInfo = '';
    if (save) {
      try {
        const s = JSON.parse(save);
        saveInfo = s.mode === 'play' ? `${s.day}일차${s.players.length > 1 ? ` · ${s.players.length}인 협동` : ''}` : '대결';
      } catch { storage.del(SAVE_KEY); }
    }
    const chars = ['egg', 'shrimp', 'salmon'].map((id) => ART.item(id, 104, true)).join('');
    app.innerHTML = `
      <div class="menu">
        <button class="btn small sound-fab" data-act="sound" title="배경음악 켜기/끄기">${soundIcon()}</button>
        <h1 class="logo">스시!</h1>
        <p class="logo-sub">회전초밥 주사위 게임</p>
        <div class="menu-belt"><div class="chars">${chars}</div><div class="belt-body"></div></div>
        <div class="menu-buttons">
          ${saveInfo ? `<button class="btn continue" data-act="continue">▶ 이어하기 <small>(${saveInfo})</small></button>` : ''}
          <button class="btn red" data-act="menuplay">play</button>
          <button class="btn" data-act="menututorial">튜토리얼${storage.get(TUT_KEY) ? '' : ' ✨'}</button>
          <button class="btn" data-act="menuversus">대결</button>
        </div>
        <p class="menu-foot">주사위를 굴려 초밥을 만들고, 컨베이어로 손님에게 대접하세요!<br>여럿이 할 때는 한 화면에서 플레이어 탭(숫자키)을 바꿔 가며 조작해요.</p>
      </div>`;
  }

  function renderSetup() {
    const s = ui.setup;
    const picks = (key, vals, labels) => vals.map((v, i) => `<button class="pick ${s[key] === v ? 'on' : ''}" data-act="setpick" data-k="${key}" data-v="${v}">${labels ? labels[i] : v}</button>`).join('');
    if (s.kind === 'play') {
      showModal(`<h2>play — 협동</h2>
        <p>함께 식당을 운영할 인원을 골라요. (최대 5인 협동)<br>한 사람마다 인벤토리와 상점이 따로 있어요!</p>
        <div class="lbl">인원</div><div class="row">${picks('n', [1, 2, 3, 4, 5], ['혼자', '2인', '3인', '4인', '5인'])}</div>
        <p>하루 2분 동안 목표 코인을 벌면 미션 클리어! 손님이 화나서 나가면 ❤가 줄어요.</p>
        <div class="actions"><button class="btn red" data-act="startplay">시작!</button><button class="btn" data-act="closemodal">닫기</button></div>`);
    } else {
      const ai = s.tab === 'ai';
      showModal(`<h2>대결</h2>
        <div class="tabs"><button class="${ai ? 'on' : ''}" data-act="settab" data-t="ai">AI와 대결</button><button class="${!ai ? 'on' : ''}" data-act="settab" data-t="pvp">플레이어 대결</button></div>
        ${ai ? `<p>같은 손님을 두고 AI와 매출 경쟁! 2분 30초 동안 더 많이 번 팀이 이겨요.</p>
          <div class="lbl">난이도</div><div class="row">${picks('diff', ['easy', 'normal', 'hard', 'expert'], ['쉬움', '보통', '어려움', '전문가'])}</div>
          <div class="lbl">팀 인원 (우리 팀 = AI 팀)</div><div class="row">${picks('a', [1, 2, 3, 4, 5], ['1대1', '2대2', '3대3', '4대4', '5대5'])}</div>`
        : `<p>A팀과 B팀이 같은 손님을 두고 경쟁해요! (최대 5대5)<br>한 화면에서 플레이어 탭을 바꿔 가며 조작해요.</p>
          <div class="lbl" style="color:var(--red)">A팀 인원</div><div class="row">${picks('a', [1, 2, 3, 4, 5])}</div>
          <div class="lbl" style="color:var(--blue)">B팀 인원</div><div class="row">${picks('b', [1, 2, 3, 4, 5])}</div>`}
        <p>잘못된 음식을 주면 팀 점수 -3!</p>
        <div class="actions"><button class="btn red" data-act="startversus">대결 시작!</button><button class="btn" data-act="closemodal">닫기</button></div>`);
    }
  }

  function startGame(g) {
    closeModal();
    game = g;
    ui.paused = false;
    setupRound();
    buildGame();
  }
  function startTutorial() {
    game = newGame('tutorial');
    closeModal();
    buildGame();
    showDialog(TUT_INTRO, () => { game.tut.phase = 'play'; });
  }
  function loadGame() {
    try {
      const g = JSON.parse(storage.get(SAVE_KEY));
      if (!g || !g.players) throw new Error('bad');
      for (const p of g.players) for (const u of UPGRADES) if (p.upg[u.id] == null) p.upg[u.id] = 0;
      if (!g.groups) g.groups = {};
      game = g;
      game.over = false;
      buildGame();
      if (g.pendingDay) startNextDay();
      else showPause('이어하기 준비 완료! 준비되면 계속하기를 눌러요.');
    } catch {
      storage.del(SAVE_KEY);
      toast('저장된 게임을 불러오지 못했어요');
      goMenu();
    }
  }
  function startNextDay() {
    closeModal();
    game.pendingDay = false;
    game.over = false;
    setupRound();
    syncAll();
    toast(`☀ ${game.day}일차 시작! 목표 ${game.goal}코인`);
  }
  function saveGame() {
    if (!game || game.mode === 'tutorial') return false;
    return storage.set(SAVE_KEY, JSON.stringify(game));
  }
  function showPause(note) {
    if (!game || game.over || ui.modal) return;
    ui.paused = true;
    const tut = game.mode === 'tutorial';
    showModal(`<div class="bigface">${ART.guide('smile')}</div><h2>잠깐 멈춤</h2>${note ? `<p>${note}</p>` : ''}
      <div class="actions" style="flex-direction:column;align-items:center">
        <button class="btn red" data-act="resume">계속하기</button>
        ${tut ? '<button class="btn" data-act="menu">튜토리얼 그만두기</button>'
        : '<button class="btn" data-act="save">저장하기</button><button class="btn" data-act="savequit">저장하고 메인으로</button><button class="btn" data-act="menu">저장 안 하고 메인으로</button>'}
      </div>`);
  }

  // ───────────────────────── 입력 ─────────────────────────
  function selectInv(i) {
    ui.selInv = ui.selInv === i ? null : i;
    ui.selPlate = null;
    ui.dirty.panel = true;
  }
  function clickSeat(s) {
    const c = seatCustomer(s);
    if (!c || c.mood !== 'wait') return;
    const p = me();
    if (ui.selPlate != null) {
      const pl = plateById(ui.selPlate);
      if (pl && assign(pl, c)) { ui.selPlate = null; ui.dirty.panel = true; }
      return;
    }
    if (ui.selInv != null) {
      const item = p.inv[ui.selInv];
      if (game.mode === 'tutorial' && !c.order.includes(item)) { toast(`앗, ${ITEMS[item].name}은(는) 이 손님 주문이 아니야!`); return; }
      const pl = placePlate(p, ui.selInv);
      ui.selInv = null;
      if (pl) assign(pl, c);
      ui.dirty.panel = true;
      return;
    }
    toast('먼저 인벤토리 음식이나 컨베이어 위 접시를 골라!');
  }

  function act(a, d) {
    switch (a) {
      case 'sound': {
        if (!window.AUDIO) return;
        AUDIO.toggle();
        document.querySelectorAll('[data-act="sound"]').forEach((b) => { b.textContent = soundIcon(); });
        return;
      }
      // 메뉴
      case 'menuplay': ui.setup = { kind: 'play', n: 1 }; renderSetup(); return;
      case 'menuversus': ui.setup = { kind: 'versus', tab: 'ai', diff: 'normal', a: 1, b: 1 }; renderSetup(); return;
      case 'menututorial': startTutorial(); return;
      case 'continue': loadGame(); return;
      case 'setpick': ui.setup[d.k] = isNaN(+d.v) ? d.v : +d.v; renderSetup(); return;
      case 'settab': ui.setup.tab = d.t; renderSetup(); return;
      case 'closemodal': closeModal(); return;
      case 'startplay': startGame(newGame('play', { n: ui.setup.n })); return;
      case 'startversus': {
        const s = ui.setup;
        startGame(s.tab === 'ai' ? newGame('versus', { a: s.a, b: s.a, ai: s.diff }) : newGame('versus', { a: s.a, b: s.b }));
        return;
      }
      case 'dlgnext': dialogNext(); return;
      case 'menu': goMenu(); return;
      case 'retry': {
        const g = game;
        if (g.mode === 'versus') startGame(newGame('versus', { a: g.players.filter((p) => p.team === 'A').length, b: g.players.filter((p) => p.team === 'B').length, ai: g.ai }));
        else startGame(newGame('play', { n: g.players.length }));
        return;
      }
      case 'nextday': startNextDay(); return;
      case 'pause': showPause(); return;
      case 'resume': closeModal(); ui.paused = false; return;
      case 'save': toast(saveGame() ? '저장했어요! 💾' : '저장에 실패했어요'); return;
      case 'savequit': saveGame(); goMenu(); return;
    }
    if (!game || ui.screen !== 'game' || isFrozen()) return;
    const p = me();
    switch (a) {
      case 'tab': {
        const i = +d.i;
        if (game.players[i] && !game.players[i].isAI) { game.active = i; ui.selInv = null; ui.selPlate = null; syncAll(); }
        return;
      }
      case 'dicetype': if (p.rolling <= 0) { p.diceType = d.t; markDice(p); } return;
      case 'roll': roll(p); return;
      case 'keep': keep(p, +d.i); return;
      case 'toss': toss(p, +d.i); return;
      case 'keepall': p.results.forEach((r, i) => { if (r.state === 'pending') keep(p, i); }); return;
      case 'tossall': p.results.forEach((r, i) => { if (r.state === 'pending') toss(p, i); }); return;
      case 'inv': selectInv(+d.i); return;
      case 'invtoss':
        if (ui.selInv != null && p.inv[ui.selInv]) { p.inv.splice(ui.selInv, 1); p.coins += tossValue(p); ui.selInv = null; sfx('toss', p); markPanel(p); }
        return;
      case 'shoptab': ui.shopTab = d.t; ui.dirty.panel = true; return;
      case 'buy': buy(p, d.item); return;
      case 'upg': upgrade(p, d.id); return;
      case 'redzone': {
        if (ui.selInv == null) { toast('인벤토리에서 음식을 먼저 골라!'); return; }
        const pl = placePlate(p, ui.selInv);
        ui.selInv = null;
        if (pl) ui.selPlate = pl.id;
        ui.dirty.panel = true;
        return;
      }
      case 'plate': {
        const pl = plateById(+d.id);
        if (!pl) return;
        if (pl.owner !== p.id) { toast(`${playerById(pl.owner).name}의 접시야!`); return; }
        ui.selPlate = ui.selPlate === pl.id ? null : pl.id;
        ui.selInv = null;
        ui.dirty.panel = true;
        return;
      }
      case 'seat': clickSeat(+d.s); return;
    }
  }
  function soundIcon() { return window.AUDIO && AUDIO.enabled ? '🔊 음악' : '🔇 음악'; }
  function isFrozen() { return !!(ui.paused || ui.dialog || ui.modal || (game && game.over)); }

  document.addEventListener('pointerdown', () => window.AUDIO && AUDIO.unlock());
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    act(el.dataset.act, el.dataset);
  });
  document.addEventListener('keydown', (e) => {
    window.AUDIO && AUDIO.unlock();
    if (ui.dialog && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); dialogNext(); return; }
    if (ui.screen !== 'game' || !game) return;
    if (e.key === 'Escape') {
      if (ui.paused) act('resume', {}); else if (!ui.modal && !ui.dialog) showPause();
      return;
    }
    if (isFrozen()) return;
    if (e.key === 'r' || e.key === 'R' || e.key === 'ㄱ') act('roll', {});
    else if (/^[0-9]$/.test(e.key)) { const i = e.key === '0' ? 9 : +e.key - 1; act('tab', { i }); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && ui.screen === 'game' && game && !isFrozen() && game.mode !== 'tutorial') showPause();
  });

  // ───────────────────────── 메인 루프 ─────────────────────────
  function loop(t) {
    const dt = Math.min(0.05, (t - (ui.last || t)) / 1000);
    ui.last = t;
    if (ui.dialog) dialogTick(dt);
    if (ui.screen === 'game' && game) {
      if (!isFrozen()) update(dt);
      frameRender();
    }
    requestAnimationFrame(loop);
  }

  // 테스트/디버그용
  window.__sushi = { get game() { return game; }, ui, act, ITEMS, CATS, openNeeds, update };

  goMenu();
  requestAnimationFrame(loop);
})();
