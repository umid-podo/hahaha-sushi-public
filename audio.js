/* 스시! — 신나는 배경음악 & 효과음 (Web Audio로 직접 연주, 음원 파일 없음) */
window.AUDIO = (() => {
  'use strict';
  const PREF_KEY = 'hahaha-sushi-sound';
  let ctx = null, master = null, musicBus = null, sfxBus = null;
  let enabled = true;
  try { enabled = localStorage.getItem(PREF_KEY) !== 'off'; } catch { /* 무시 */ }
  let playing = false, timer = null, step = 0, nextTime = 0;

  const BPM = 152;
  const EIGHTH = 60 / BPM / 2;
  const _ = null;
  // 8분음표 32칸 × 2프레이즈 (C - Am - F - G 진행)
  const LEAD = [
    72, 76, 79, 76, 81, 79, 76, 74, 72, _, 69, 72, 76, 74, 72, _,
    69, 72, 77, 76, 74, 72, 69, 72, 74, _, 79, 77, 76, 74, 71, _,
    79, 81, 79, 76, 74, 76, 72, _, 76, 79, 81, 79, 76, 74, 72, 74,
    77, 76, 74, 72, 74, 76, 77, 79, 79, _, 74, _, 79, 81, 83, _,
  ];
  const ROOTS = [48, 45, 41, 43]; // C A F G
  const HARM = [[64, 67], [64, 69], [65, 69], [62, 67]];

  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = 0.16; musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.35; sfxBus.connect(master);
    return true;
  }

  function tone(bus, type, freq, t, dur, vol, opts = {}) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (opts.slide) o.frequency.exponentialRampToValueAtTime(opts.slide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o;
    if (opts.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = opts.lp; o.connect(f); node = f; }
    node.connect(g); g.connect(bus);
    o.start(t); o.stop(t + dur + 0.02);
  }
  let noiseBuf = null;
  function noise(bus, t, dur, vol, hp = 6000) {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(bus);
    s.start(t); s.stop(t + dur + 0.02);
  }

  function playStep(i, t) {
    const bar = Math.floor((i % 32) / 8);
    const beat8 = i % 8;
    // 멜로디
    const n = LEAD[i % LEAD.length];
    if (n) tone(musicBus, 'square', hz(n), t, EIGHTH * 0.9, 0.22, { lp: 2600 });
    // 베이스 (옥타브 통통)
    const root = ROOTS[bar];
    tone(musicBus, 'triangle', hz(beat8 % 2 ? root + 12 : root), t, EIGHTH * 0.85, 0.5);
    // 화음 (엇박 스타카토)
    if (beat8 % 2 === 1) for (const h of HARM[bar]) tone(musicBus, 'square', hz(h), t, EIGHTH * 0.35, 0.05, { lp: 1800 });
    // 드럼
    if (beat8 % 4 === 0) tone(musicBus, 'sine', 140, t, 0.16, 0.9, { slide: 45 });
    if (beat8 % 4 === 2) noise(musicBus, t, 0.12, 0.45, 1500);
    noise(musicBus, t, 0.03, beat8 % 2 ? 0.12 : 0.2, 7000);
  }

  function scheduler() {
    while (nextTime < ctx.currentTime + 0.12) {
      playStep(step, nextTime);
      step = (step + 1) % 64;
      nextTime += EIGHTH;
    }
  }

  function startMusic() {
    if (!enabled || playing || !init()) return;
    if (ctx.state === 'suspended') ctx.resume();
    playing = true;
    step = 0;
    nextTime = ctx.currentTime + 0.05;
    timer = setInterval(scheduler, 25);
  }
  function stopMusic() {
    playing = false;
    clearInterval(timer); timer = null;
  }

  const SFX = {
    roll: (t) => { for (let k = 0; k < 6; k++) noise(sfxBus, t + k * 0.06, 0.04, 0.5, 2500); },
    keep: (t) => tone(sfxBus, 'square', hz(84), t, 0.07, 0.25, { lp: 3000 }),
    toss: (t) => tone(sfxBus, 'square', hz(76), t, 0.08, 0.2, { slide: hz(64), lp: 2500 }),
    place: (t) => { tone(sfxBus, 'triangle', hz(79), t, 0.08, 0.5); tone(sfxBus, 'triangle', hz(86), t + 0.06, 0.1, 0.5); },
    coin: (t) => { tone(sfxBus, 'square', hz(88), t, 0.08, 0.25, { lp: 4000 }); tone(sfxBus, 'square', hz(93), t + 0.08, 0.25, 0.25, { lp: 4000 }); },
    bonus: (t) => [84, 88, 91, 96].forEach((m, k) => tone(sfxBus, 'square', hz(m), t + k * 0.07, 0.12, 0.2, { lp: 4000 })),
    wrong: (t) => { tone(sfxBus, 'sawtooth', 160, t, 0.25, 0.3, { slide: 90, lp: 900 }); },
    upgrade: (t) => [72, 76, 79, 84].forEach((m, k) => tone(sfxBus, 'triangle', hz(m), t + k * 0.06, 0.14, 0.5)),
    arrive: (t) => { tone(sfxBus, 'sine', hz(88), t, 0.15, 0.3); tone(sfxBus, 'sine', hz(84), t + 0.12, 0.25, 0.3); },
  };
  function sfx(name) {
    if (!enabled || !ctx || ctx.state !== 'running' || !SFX[name]) return;
    SFX[name](ctx.currentTime + 0.01);
  }

  // 브라우저는 사용자 클릭 이후에만 소리를 낼 수 있어요
  function unlock() {
    if (!enabled) return;
    if (!init()) return;
    if (ctx.state === 'suspended') ctx.resume();
    startMusic();
  }
  function toggle() {
    enabled = !enabled;
    try { localStorage.setItem(PREF_KEY, enabled ? 'on' : 'off'); } catch { /* 무시 */ }
    if (enabled) unlock(); else stopMusic();
    return enabled;
  }
  function duck(on) { if (musicBus) musicBus.gain.setTargetAtTime(on ? 0.06 : 0.16, ctx.currentTime, 0.1); }

  return { unlock, toggle, sfx, duck, get enabled() { return enabled; } };
})();
