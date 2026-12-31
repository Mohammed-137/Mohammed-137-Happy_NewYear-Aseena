/*
===========================================================================
  HAPPY NEW YEAR 2027 — Cinematic Fireworks Spectacular (Letter Edition)
===========================================================================
Exact 1:1 HTML5 Canvas / CSS / JavaScript conversion of happy_new_year_2027_premium.py
Optimized for silky-smooth 60+ FPS with offscreen caching & zero per-frame allocations.

Controls:
  LEFT CLICK  : Open/close folded envelope, or launch firework to cursor
  RIGHT CLICK : Heart / Double-Ring burst at cursor
  SPACE       : Extra firework salvo
  O           : Open / Fold letter into sealed envelope
  B           : Browse & play ANY Tamil movie MP3/OGG/WAV from your PC!
  G           : Trigger GRAND FINALE barrage
  T           : Cycle color theme
  N           : Background music On / Off
  M           : Mute / Unmute all audio
  F           : Toggle Fullscreen
  S           : Save shareable PNG screenshot
  H           : Hide / Show HUD hints (clean video/Reel capture mode)
  P           : Pause / Resume
  R           : Replay 3-2-1 countdown & unfold letter again
  ESC         : Exit fullscreen (or close hint)
*/

(() => {
  "use strict";

  // =========================== PERSONALIZE HERE ===========================
  const YEAR = "2027";
  const TITLE_TOP = "HAPPY NEW YEAR ASEENA ";
  const SUBTITLE = "WISHING YOU JOY  •  SUCCESS  •  NEW BEGINNINGS";
  const SENDER_NAME = ""; // Optional: e.g. "Yasar" -> shows "FROM YASAR" beneath title
  const FOOTER_TEXT = "2027  •  MAKE IT BRIGHT. MAKE IT YOURS.";
  const MESSAGE_LINES = [
    "I'm sorry - please forgive me if I've done anything to upset you.",
    "With the New Year starting tomorrow, I was wondering if we could be friends.",
    "We're still getting to know each other, so please only say yes if you feel comfortable.",
    "If not, that's completely okay - I understand, and there's no pressure.",
  ];

  const CUSTOM_SONG_FILES = [
    "Munbe Vaa.mp3",
    "Munbe Vaa.ogg",
    "Munbe Vaa.wav",
    "munbe_vaa.mp3",
    "munbe_vaa.ogg",
    "munbe_vaa.wav",
    "background_song.mp3",
    "background_song.ogg",
    "background_song.wav",
  ];
  const MUSIC_VOLUME = 0.46;

  // ============================ DISPLAY CONFIG ============================
  const WIDTH = 1100;
  const HEIGHT = 740;
  const HORIZON_Y = 528;
  const WATER_H = HEIGHT - HORIZON_Y;
  const TAU = Math.PI * 2;

  const SKY_TOP = [3, 6, 22];
  const SKY_MID = [10, 12, 38];
  const SKY_BOT = [30, 14, 52];

  const THEMES = [
    [
      "Midnight Gold",
      [
        [255, 212, 96],   // gold
        [255, 78, 158],   // hot pink
        [72, 214, 255],   // cyan
        [116, 255, 192],  // mint
        [196, 126, 255],  // violet
        [255, 134, 78],   // coral
        [255, 246, 228],  // pearl
      ],
    ],
    [
      "Cyber Neon",
      [
        [255, 50, 180],   // neon magenta
        [0, 240, 255],    // laser cyan
        [140, 255, 80],   // neon lime
        [175, 90, 255],   // ultraviolet
        [255, 185, 50],   // electric amber
        [255, 255, 255],  // pure white
      ],
    ],
    [
      "Royal Champagne",
      [
        [255, 222, 132],  // champagne gold
        [255, 180, 148],  // rose gold
        [240, 240, 255],  // platinum
        [255, 162, 68],   // warm amber
        [255, 246, 220],  // ivory
        [225, 190, 110],  // antique gold
      ],
    ],
    [
      "Aurora Magic",
      [
        [92, 255, 188],   // emerald aurora
        [68, 224, 255],   // arctic cyan
        [130, 155, 255],  // ice blue
        [205, 120, 255],  // soft violet
        [255, 135, 195],  // northern rose
        [235, 250, 255],  // starlight
      ],
    ],
  ];

  const FIREWORK_STYLES = [
    "peony",
    "chrysanthemum",
    "ring",
    "double_ring",
    "willow",
    "star",
    "heart",
    "palm",
    "crackle",
    "spiral",
  ];

  // Font definitions matching Pygame's exact system font stacks
  const FONTS = {
    big: '700 128px "Segoe UI", "Helvetica Neue", Arial, sans-serif',
    year: '700 134px "Segoe UI", "Helvetica Neue", Arial, sans-serif',
    med: '700 34px "Segoe UI", "Helvetica Neue", Arial, sans-serif',
    sub: '700 15px "Segoe UI", "Helvetica Neue", Arial, sans-serif',
    hud: '700 13px Consolas, "Cascadia Mono", "Courier New", monospace',
    letterHeader: '700 22px Georgia, "Palatino Linotype", "Book Antiqua", "Times New Roman", serif',
    letterEn: '400 21px Georgia, "Palatino Linotype", "Book Antiqua", "Times New Roman", serif',
    letterBadge: '700 12px "Segoe UI", "Helvetica Neue", Arial, sans-serif',
  };

  // ============================== UTILITIES ===============================
  const clamp = (v, lo = 0, hi = 255) => (v < lo ? lo : v > hi ? hi : v);
  const rand = (a, b) => a + Math.random() * (b - a);
  const randInt = (a, b) => Math.floor(rand(a, b + 1)); // inclusive like Python randint
  const randChoice = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function easeOutBack(x) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const xm = x - 1;
    return 1 + c3 * xm * xm * xm + c1 * xm * xm;
  }

  function easeOutCubic(x) {
    const xm = 1 - x;
    return 1 - xm * xm * xm;
  }

  function easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function scaleColorArr(c, f) {
    return [
      clamp((c[0] * f) | 0),
      clamp((c[1] * f) | 0),
      clamp((c[2] * f) | 0),
    ];
  }

  function mixColorArr(a, b, t) {
    return [
      clamp((a[0] + (b[0] - a[0]) * t) | 0),
      clamp((a[1] + (b[1] - a[1]) * t) | 0),
      clamp((a[2] + (b[2] - a[2]) * t) | 0),
    ];
  }

  function rgb(c) {
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  }

  function rgba(c, a) {
    return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  }

  function rgbScale(c, f) {
    return `rgb(${clamp((c[0] * f) | 0)},${clamp((c[1] * f) | 0)},${clamp((c[2] * f) | 0)})`;
  }

  function rgbMix(a, b, t) {
    return `rgb(${clamp((a[0] + (b[0] - a[0]) * t) | 0)},${clamp((a[1] + (b[1] - a[1]) * t) | 0)},${clamp((a[2] + (b[2] - a[2]) * t) | 0)})`;
  }

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function wrapText(text, ctx, font, maxWidth) {
    ctx.font = font;
    const words = text.split(" ");
    const lines = [];
    let cur = "";
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const candidate = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(candidate).width <= maxWidth) {
        cur = candidate;
      } else {
        if (cur) lines.push(cur);
        if (ctx.measureText(w).width <= maxWidth) {
          cur = w;
        } else {
          let chunk = "";
          for (let j = 0; j < w.length; j++) {
            const ch = w[j];
            if (ctx.measureText(chunk + ch).width <= maxWidth || !chunk) {
              chunk += ch;
            } else {
              lines.push(chunk);
              chunk = ch;
            }
          }
          cur = chunk;
        }
      }
    }
    if (cur) lines.push(cur);
    return lines.length ? lines : [""];
  }

  // ============================ WEB AUDIO ENGINE ==========================
  class SoundEngine {
    constructor(fileInput) {
      this.fileInput = fileInput;
      this.ctx = null;
      this.masterSfxGain = null;
      this.enabled = true;
      this.muted = false;
      this.musicEnabled = true;
      this.buffers = {};
      this.audioEl = null;
      this.objectUrl = null;
      this.usingCustomFile = false;
      this.musicPlaying = false;
      this.songLabel = "No song loaded (press B for Munbe Vaa)";
      this._pausedByUser = false;
      this._initStartupSong();
    }

    ensureContext() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        return this.ctx;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        this.enabled = false;
        return null;
      }
      try {
        this.ctx = new AudioCtx();
        this.masterSfxGain = this.ctx.createGain();
        this.masterSfxGain.gain.value = this.muted ? 0 : 1;
        this.masterSfxGain.connect(this.ctx.destination);
        this._buildSfx();
      } catch {
        this.enabled = false;
        return null;
      }
      return this.ctx;
    }

    unlock() {
      this.ensureContext();
      if (this.audioEl && this.usingCustomFile && !this._pausedByUser) {
        this.applyVolume();
        if (this.audioEl.paused) {
          this.audioEl.play().catch(() => {});
        }
      }
    }

    _makeBuffer(samples, sr) {
      const buf = this.ctx.createBuffer(1, samples.length, sr);
      buf.getChannelData(0).set(samples);
      return buf;
    }

    _buildSfx() {
      const sr = 22050;
      const rng = makeRng(2027);

      // Countdown chimes (soft D major rising bells)
      const freqs = [587.33, 659.25, 739.99];
      for (let idx = 0; idx < freqs.length; idx++) {
        const freq = freqs[idx];
        const dur = 0.48;
        const n = Math.floor(sr * dur);
        const s = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          const val =
            0.68 * Math.sin(TAU * freq * t) +
            0.22 * Math.sin(TAU * freq * 2.0 * t) * Math.exp(-t * 4.0) +
            0.10 * Math.sin(TAU * freq * 3.0 * t) * Math.exp(-t * 9.0);
          s[i] = val * Math.exp(-t * 6.0) * Math.min(1.0, t / 0.01) * 0.65 * 0.34;
        }
        this.buffers[`tick_${idx}`] = this._makeBuffer(s, sr);
      }

      // Soft rocket whoosh
      {
        const dur = 0.34;
        const n = Math.floor(sr * dur);
        const s = new Float32Array(n);
        let lp = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          const p = t / dur;
          const env = Math.sin(Math.PI * p) * (1.0 - p * 0.4);
          const noise = rng() * 2 - 1;
          lp += (0.10 + 0.20 * p) * (noise - lp);
          const tone = 0.16 * Math.sin(TAU * (240 + 540 * p) * t);
          s[i] = (lp * 0.85 + tone) * env * 0.38 * 0.14;
        }
        this.buffers.launch = this._makeBuffer(s, sr);
      }

      // Deep firework booms (two pitch variants, softened for heartfelt letter mood)
      const variants = [
        [86, 3.3],
        [108, 3.9],
      ];
      for (let v = 0; v < variants.length; v++) {
        const [baseF, decay] = variants[v];
        const dur = 0.9;
        const n = Math.floor(sr * dur);
        const s = new Float32Array(n);
        let lp = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          const pf = baseF * (1.0 - 0.55 * Math.min(1.0, t * 4.0));
          const punch = Math.sin(TAU * pf * t) * Math.exp(-t * 7.2);
          const noise = rng() * 2 - 1;
          lp += (0.26 * Math.exp(-t * 2.5) + 0.03) * (noise - lp);
          const roar = lp * Math.exp(-t * decay);
          const crackle = t > 0.16 && rng() < 0.035 ? (rng() * 2 - 1) * 0.30 : 0.0;
          const env = Math.min(1.0, t / 0.006);
          s[i] = (punch * 0.62 + roar * 1.05 + crackle) * env * 0.55 * 0.22;
        }
        this.buffers[`boom_${v}`] = this._makeBuffer(s, sr);
      }

      // Soft crackle sparkle
      {
        const dur = 0.26;
        const n = Math.floor(sr * dur);
        const s = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          s[i] = (rng() * 2 - 1) * Math.exp(-t * 15.0) * Math.min(1.0, t / 0.003) * 0.38 * 0.11;
        }
        this.buffers.crackle = this._makeBuffer(s, sr);
      }

      // Gentle D major 9 reveal chord
      {
        const dur = 2.4;
        const n = Math.floor(sr * dur);
        const s = new Float32Array(n);
        const chord = [293.66, 369.99, 440.0, 554.37, 659.25, 739.99];
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          const env = Math.min(1.0, t / 0.14) * Math.exp(-t * 1.05);
          let sum = 0;
          for (let k = 0; k < chord.length; k++) {
            const dt = t - k * 0.06;
            if (dt >= 0) {
              sum += Math.sin(TAU * chord[k] * dt) * Math.exp(-dt * 0.6);
            }
          }
          s[i] = (sum / chord.length) * env * 0.78 * 0.30;
        }
        this.buffers.fanfare = this._makeBuffer(s, sr);
      }
    }

    _initStartupSong() {
      // Auto-try Munbe Vaa (or fallback names) placed beside index.html; no built-in fallback song.
      let idx = 0;
      const tryNext = () => {
        if (this.usingCustomFile || idx >= CUSTOM_SONG_FILES.length) return;
        const fname = CUSTOM_SONG_FILES[idx++];
        const el = new Audio();
        el.preload = "auto";
        el.loop = true;
        el.volume = this._targetVol();
        const cleanup = () => {
          el.removeEventListener("canplay", onReady);
          el.removeEventListener("error", onError);
        };
        const onReady = () => {
          cleanup();
          if (this.usingCustomFile) return;
          this.audioEl = el;
          this.usingCustomFile = true;
          this.musicPlaying = true;
          const stem = fname.replace(/\.[^.]+$/, "");
          this.songLabel = stem.length > 29 ? `${stem.slice(0, 26)}...` : stem;
          el.play().catch(() => {});
        };
        const onError = () => {
          cleanup();
          tryNext();
        };
        el.addEventListener("canplay", onReady, { once: true });
        el.addEventListener("error", onError, { once: true });
        el.src = encodeURI(fname);
      };
      tryNext();
    }

    loadLocalFile(file, onLoaded) {
      if (!file) return;
      if (this.audioEl) {
        this.audioEl.pause();
        this.audioEl.src = "";
      }
      if (this.objectUrl) {
        URL.revokeObjectURL(this.objectUrl);
        this.objectUrl = null;
      }
      const url = URL.createObjectURL(file);
      this.objectUrl = url;
      const el = new Audio(url);
      el.loop = true;
      el.volume = this._targetVol();
      this.audioEl = el;
      this.usingCustomFile = true;
      this.musicEnabled = true;
      this.musicPlaying = true;
      this._pausedByUser = false;
      const stem = file.name.replace(/\.[^.]+$/, "");
      this.songLabel = stem.length > 29 ? `${stem.slice(0, 26)}...` : stem;
      el.play()
        .then(() => {
          if (onLoaded) onLoaded(this.songLabel);
        })
        .catch(() => {
          if (onLoaded) onLoaded(this.songLabel);
        });
    }

    browseSong() {
      this.fileInput.value = "";
      this.fileInput.click();
    }

    _targetVol() {
      return this.musicEnabled && !this.muted ? MUSIC_VOLUME : 0.0;
    }

    applyVolume() {
      if (this.masterSfxGain) {
        this.masterSfxGain.gain.value = this.muted ? 0 : 1;
      }
      if (this.audioEl) {
        this.audioEl.volume = this._targetVol();
      }
    }

    setPaused(paused) {
      this._pausedByUser = paused;
      if (!this.audioEl || !this.musicPlaying) return;
      if (paused) {
        this.audioEl.pause();
      } else {
        this.audioEl.play().catch(() => {});
      }
    }

    play(name, volumeMult = 1.0) {
      if (!this.enabled || this.muted || !this.ctx || this.ctx.state !== "running") return;
      const buf = this.buffers[name];
      if (!buf) return;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      if (volumeMult !== 1.0) {
        const g = this.ctx.createGain();
        g.gain.value = Math.max(0, Math.min(2.0, volumeMult));
        src.connect(g);
        g.connect(this.masterSfxGain);
      } else {
        src.connect(this.masterSfxGain);
      }
      src.start();
    }

    toggleMute() {
      this.muted = !this.muted;
      this.applyVolume();
      return this.muted;
    }

    toggleMusic() {
      this.musicEnabled = !this.musicEnabled;
      this.applyVolume();
      return this.musicEnabled;
    }
  }

  // =========================== CACHED GLOW TEXT ===========================
  class GlowTextCache {
    constructor() {
      this.cache = new Map();
      this.masks = new Map();
      this._measureCtx = makeCanvas(16, 16).getContext("2d");
    }

    get(text, font, color, glowColor, glowRadius = 10, pad = 24) {
      const key = `${text}|${font}|${color[0]},${color[1]},${color[2]}|${glowColor[0]},${glowColor[1]},${glowColor[2]}|${glowRadius}`;
      const existing = this.cache.get(key);
      if (existing) return existing;

      const m = this._measureCtx;
      m.font = font;
      const metrics = m.measureText(text);
      const textW = Math.ceil(metrics.width) + 8;
      const fontSize = parseInt((font.match(/(\d+)px/) || [0, 24])[1], 10);
      const textH = Math.ceil(fontSize * 1.32);

      const cw = textW + pad * 2;
      const ch = textH + pad * 2;
      const surf = makeCanvas(cw, ch);
      const ctx = surf.getContext("2d");
      const cx = cw / 2;
      const cy = ch / 2;

      ctx.font = font;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Soft multi-ring halo matching Pygame's GlowTextCache
      const glowLayer = makeCanvas(cw, ch);
      const gctx = glowLayer.getContext("2d");
      gctx.font = font;
      gctx.textAlign = "center";
      gctx.textBaseline = "middle";
      gctx.fillStyle = rgb(glowColor);
      gctx.fillText(text, cx, cy);

      const rings = [
        [glowRadius, 18 / 255],
        [Math.floor(glowRadius * 0.65), 28 / 255],
        [Math.floor(glowRadius * 0.35), 48 / 255],
        [Math.max(1, Math.floor(glowRadius * 0.16)), 75 / 255],
      ];
      for (const [r, alpha] of rings) {
        if (r <= 0) continue;
        ctx.globalAlpha = alpha;
        const steps = r >= 4 ? 8 : 4;
        for (let i = 0; i < steps; i++) {
          const ang = (TAU * i) / steps;
          ctx.drawImage(glowLayer, Math.round(Math.cos(ang) * r), Math.round(Math.sin(ang) * r));
        }
      }

      // Crisp base glyph
      ctx.globalAlpha = 1;
      ctx.fillStyle = rgb(color);
      ctx.fillText(text, cx, cy);

      this.cache.set(key, surf);
      return surf;
    }

    getMask(text, font) {
      const key = `${text}|${font}`;
      const existing = this.masks.get(key);
      if (existing) return existing;

      const m = this._measureCtx;
      m.font = font;
      const metrics = m.measureText(text);
      const fontSize = parseInt((font.match(/(\d+)px/) || [0, 24])[1], 10);
      const w = Math.ceil(metrics.width) + 8;
      const h = Math.ceil(fontSize * 1.32);

      const mask = makeCanvas(w, h);
      const ctx = mask.getContext("2d");
      ctx.font = font;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(text, w / 2, h / 2);

      this.masks.set(key, mask);
      return mask;
    }

    blitGlow(targetCtx, text, font, cx, cy, color, glowColor, alpha = 1, scale = 1, glowRadius = 10) {
      if (alpha <= 0.004) return;
      const surf = this.get(text, font, color, glowColor, glowRadius);
      const dw = surf.width * scale;
      const dh = surf.height * scale;
      targetCtx.save();
      targetCtx.globalAlpha = Math.max(0, Math.min(1, alpha));
      targetCtx.drawImage(surf, cx - dw / 2, cy - dh / 2, dw, dh);
      targetCtx.restore();
    }
  }

  // ======================= BACKGROUND & ATMOSPHERE ========================
  function buildSkyBackground() {
    const bg = makeCanvas(WIDTH, HEIGHT);
    const ctx = bg.getContext("2d");

    // Sky vertical gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
    skyGrad.addColorStop(0, rgb(SKY_TOP));
    skyGrad.addColorStop(0.62, rgb(SKY_MID));
    skyGrad.addColorStop(1, rgb(SKY_BOT));
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, WIDTH, HORIZON_Y + 1);

    // Warm horizon haze band
    for (let y = 0; y < 150; y++) {
      const f = y / 150;
      const a = Math.pow(f, 2.2) * (62 / 255);
      ctx.fillStyle = f < 0.72 ? `rgba(195,110,145,${a})` : `rgba(255,165,110,${a})`;
      ctx.fillRect(0, HORIZON_Y - 150 + y, WIDTH, 1);
    }

    // Moonlight atmospheric halo
    const moonX = Math.floor(WIDTH * 0.87);
    const moonY = 96;
    for (const [r, a] of [[180, 6], [120, 10], [78, 15], [44, 22]]) {
      ctx.fillStyle = `rgba(180,200,255,${a / 255})`;
      ctx.beginPath();
      ctx.arc(moonX, moonY, r, 0, TAU);
      ctx.fill();
    }
    for (const [r, a] of [[290, 5], [210, 8], [135, 10]]) {
      ctx.fillStyle = `rgba(115,78,200,${a / 255})`;
      ctx.beginPath();
      ctx.arc(WIDTH / 2, 160, r, 0, TAU);
      ctx.fill();
    }

    // Crisp glowing crescent moon cut cleanly with destination-out
    const moon = makeCanvas(80, 80);
    const mctx = moon.getContext("2d");
    mctx.fillStyle = "rgba(252,246,226,0.941)";
    mctx.beginPath();
    mctx.arc(40, 40, 22, 0, TAU);
    mctx.fill();
    mctx.globalCompositeOperation = "destination-out";
    mctx.beginPath();
    mctx.arc(49, 34, 19, 0, TAU);
    mctx.fill();
    ctx.drawImage(moon, moonX - 40, moonY - 40);

    // Water base gradient
    const wGrad = ctx.createLinearGradient(0, HORIZON_Y, 0, HEIGHT);
    wGrad.addColorStop(0, "rgb(14,16,44)");
    wGrad.addColorStop(1, "rgb(3,5,16)");
    ctx.fillStyle = wGrad;
    ctx.fillRect(0, HORIZON_Y, WIDTH, WATER_H);

    return bg;
  }

  function buildDepthFade() {
    const c = makeCanvas(WIDTH, WATER_H);
    const ctx = c.getContext("2d");
    for (let y = 0; y < WATER_H; y += 2) {
      const a = Math.pow(y / WATER_H, 1.35) * (145 / 255);
      ctx.fillStyle = `rgba(3,5,18,${a})`;
      ctx.fillRect(0, y, WIDTH, 2);
    }
    return c;
  }

  function buildStars() {
    const rng = makeRng(42);
    const tints = [
      [255, 255, 255],
      [210, 228, 255],
      [255, 236, 200],
      [225, 205, 255],
    ];
    const out = [];
    for (let i = 0; i < 210; i++) {
      const x = Math.floor(rng() * WIDTH);
      const y = Math.floor(Math.pow(rng(), 1.15) * (HORIZON_Y - 50));
      const size = 0.7 + rng() * 1.6;
      const phase = rng() * TAU;
      const speed = 1.6 + rng() * 2.2;
      const tint = tints[Math.floor(rng() * tints.length)];
      const glint = size > 1.85 && rng() < 0.45;
      out.push({ x, y, size, phase, speed, tint, glint });
    }
    return out;
  }

  function buildCityLayers() {
    const rng = makeRng(2027);
    const rInt = (a, b) => a + Math.floor(rng() * (b - a + 1));

    const far = [];
    let x = -12;
    while (x < WIDTH + 12) {
      const bw = rInt(44, 96);
      const bh = rInt(85, 205);
      far.push({ x, bw, bh, spire: rng() < 0.28, phase: rng() * TAU });
      x += bw + rInt(-6, 12);
    }

    const near = [];
    x = -6;
    const winColors = [
      [255, 220, 132],
      [255, 198, 108],
      [140, 222, 255],
      [255, 162, 208],
      [215, 235, 255],
    ];
    const roofChoices = ["flat", "flat", "step", "antenna", "slope"];
    while (x < WIDTH + 6) {
      const bw = rInt(40, 88);
      const bh = rInt(52, 154);
      const roof = roofChoices[Math.floor(rng() * roofChoices.length)];
      const windows = [];
      for (let wy = 16; wy < bh - 14; wy += 15) {
        if (rng() < 0.72) {
          for (let wx = 8; wx < bw - 10; wx += 13) {
            if (rng() < 0.46) {
              windows.push({
                wx,
                wy,
                wc: winColors[Math.floor(rng() * winColors.length)],
                phase: rng() * TAU,
              });
            }
          }
        }
      }
      near.push({ x, bw, bh, roof, windows });
      x += bw + rInt(2, 8);
    }
    return { far, near };
  }

  function buildLanternSprites() {
    const colors = [
      [255, 195, 105],
      [255, 155, 95],
      [255, 225, 145],
    ];
    return colors.map((col) => {
      const size = 28;
      const c = makeCanvas(size, size);
      const ctx = c.getContext("2d");
      ctx.fillStyle = rgba(col, 0.33);
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - 1, 0, TAU);
      ctx.fill();
      ctx.fillStyle = rgba(col, 1.0);
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, 4.5, 0, TAU);
      ctx.fill();
      return c;
    });
  }

  class ShootingStar {
    constructor() {
      this.x = rand(WIDTH * 0.12, WIDTH * 0.98);
      this.y = rand(18, 170);
      const angle = rand(Math.PI * 0.68, Math.PI * 0.86);
      const speed = rand(520, 820);
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.abs(Math.sin(angle) * speed) + 80;
      this.life = rand(0.55, 1.05);
      this.age = 0;
      this.tailLen = rand(75, 145);
      this.color = randChoice([
        [220, 240, 255],
        [255, 242, 200],
        [195, 225, 255],
      ]);
    }

    update(dt) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.age += dt;
      return this.age < this.life && this.x > -160 && this.x < WIDTH + 160 && this.y < HORIZON_Y - 30;
    }

    draw(ctx) {
      const fade = Math.sin(Math.min(1, this.age / this.life) * Math.PI);
      const mag = Math.hypot(this.vx, this.vy) || 1;
      const dx = this.vx / mag;
      const dy = this.vy / mag;
      ctx.lineCap = "round";
      for (let i = 0; i < 8; i++) {
        const f0 = i / 8;
        const f1 = (i + 1) / 8;
        ctx.strokeStyle = rgbScale(this.color, fade * Math.pow(1 - f0, 1.35));
        ctx.lineWidth = Math.max(1, 3 * (1 - f0));
        ctx.beginPath();
        ctx.moveTo(this.x - dx * this.tailLen * f0, this.y - dy * this.tailLen * f0);
        ctx.lineTo(this.x - dx * this.tailLen * f1, this.y - dy * this.tailLen * f1);
        ctx.stroke();
      }
      ctx.fillStyle = rgbScale([255, 255, 255], fade);
      ctx.beginPath();
      ctx.arc(this.x, this.y, Math.max(1, 3 * fade), 0, TAU);
      ctx.fill();
    }
  }

  class SkyLantern {
    constructor(randomY = false) {
      this.reset(randomY);
    }

    reset(randomY = false) {
      this.x = rand(30, WIDTH - 30);
      this.y = randomY ? rand(120, HORIZON_Y - 20) : HORIZON_Y - rand(4, 24);
      this.vy = rand(-16, -7);
      this.driftAmp = rand(8, 22);
      this.driftFreq = rand(0.35, 0.9);
      this.phase = rand(0, TAU);
      this.radius = rand(2.0, 4.4);
      this.spriteIdx = randInt(0, 2);
      this.alpha = rand(38 / 255, 92 / 255);
    }

    update(dt) {
      this.y += this.vy * dt;
      this.phase += this.driftFreq * dt;
      if (this.y < 30) this.reset(false);
    }

    draw(ctx, sprites) {
      const px = this.x + Math.sin(this.phase) * this.driftAmp;
      const heightFade = Math.min(1, (this.y - 30) / 140) * Math.min(1, (HORIZON_Y - this.y) / 60);
      const a = this.alpha * heightFade;
      if (a <= 0.012) return;
      const drawR = this.radius * 2.6;
      ctx.globalAlpha = a;
      ctx.drawImage(sprites[this.spriteIdx], px - drawR, this.y - drawR, drawR * 2, drawR * 2);
    }
  }

  // ============================ FIREWORK ENGINE ===========================
  class Shockwave {
    constructor(x, y, color, maxRadius = 125, duration = 0.52) {
      this.x = x;
      this.y = y;
      this.color = color;
      this.maxRadius = maxRadius;
      this.duration = duration;
      this.age = 0;
    }

    update(dt) {
      this.age += dt;
      return this.age < this.duration;
    }

    draw(ctx) {
      const f = this.age / this.duration;
      const radius = 12 + this.maxRadius * easeOutCubic(f);
      ctx.strokeStyle = rgbScale(this.color, Math.pow(1 - f, 1.5) * 0.72);
      ctx.lineWidth = Math.max(1, 5 * (1 - f));
      ctx.beginPath();
      ctx.arc(this.x, this.y, radius, 0, TAU);
      ctx.stroke();
    }
  }

  class BurstFlash {
    constructor(x, y, color, radius = 135, duration = 0.22) {
      this.x = x;
      this.y = y;
      this.color = color;
      this.radius = radius;
      this.duration = duration;
      this.age = 0;
    }

    update(dt) {
      this.age += dt;
      return this.age < this.duration;
    }

    draw(ctx) {
      const f = this.age / this.duration;
      const fade = (1 - f) * (1 - f);
      const r = this.radius * (0.45 + 0.55 * f);
      const layers = [
        [1.0, 0.24, this.color],
        [0.55, 0.45, this.color],
        [0.22, 0.88, [255, 255, 245]],
      ];
      for (let i = 0; i < 3; i++) {
        const [mult, inten, col] = layers[i];
        ctx.fillStyle = rgbScale(col, fade * inten);
        ctx.beginPath();
        ctx.arc(this.x, this.y, Math.max(2, r * mult), 0, TAU);
        ctx.fill();
      }
    }
  }

  class Particle {
    constructor(x, y, vx, vy, color, opts = {}) {
      this.x = this.px = x;
      this.y = this.py = y;
      this.vx = vx;
      this.vy = vy;
      this.color = color;
      this.tipColor = opts.tipColor || null;
      this.life = opts.life !== undefined ? opts.life : 1.6;
      this.age = 0;
      this.size = opts.size !== undefined ? opts.size : 3.0;
      this.gravity = opts.gravity !== undefined ? opts.gravity : 105;
      this.drag = opts.drag !== undefined ? opts.drag : 0.986;
      this.twinkle = Boolean(opts.twinkle);
      this.crackle = Boolean(opts.crackle);
      this.phase = Math.random() * TAU;
      this.swirl = opts.swirl || 0;
    }

    update(dt, spawnList) {
      this.px = this.x;
      this.py = this.y;
      if (this.swirl !== 0) {
        const ang = this.swirl * dt;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const nvx = this.vx * ca - this.vy * sa;
        this.vy = this.vx * sa + this.vy * ca;
        this.vx = nvx;
      }
      const d = Math.pow(this.drag, dt * 60);
      this.vx *= d;
      this.vy = this.vy * d + this.gravity * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.age += dt;

      if (this.crackle && this.age >= this.life * 0.72) {
        this.crackle = false;
        for (let i = 0; i < 4; i++) {
          const ang = Math.random() * TAU;
          const spd = rand(35, 95);
          spawnList.push(
            new Particle(this.x, this.y, Math.cos(ang) * spd, Math.sin(ang) * spd, [255, 245, 200], {
              life: rand(0.22, 0.42),
              size: 2.0,
              gravity: 130,
              drag: 0.94,
              twinkle: true,
            })
          );
        }
        return this.age < this.life && this.y < HORIZON_Y + 12 ? "crackle" : false;
      }
      return this.age < this.life && this.y < HORIZON_Y + 12;
    }

    draw(trailCtx, sparkCtx, elapsed) {
      const progress = this.age / this.life;
      let fade = Math.max(0, 1 - progress);
      if (this.twinkle && progress > 0.35) {
        fade *= 0.25 + 0.75 * Math.abs(Math.sin(elapsed * 22 + this.phase));
      }
      const col = this.tipColor ? mixColorArr(this.color, this.tipColor, progress) : this.color;

      trailCtx.strokeStyle = rgbScale(col, fade * 1.15);
      trailCtx.lineWidth = Math.max(1, this.size * fade * 1.35);
      trailCtx.beginPath();
      trailCtx.moveTo(this.px, this.py);
      trailCtx.lineTo(this.x, this.y);
      trailCtx.stroke();

      sparkCtx.fillStyle = rgbScale(mixColorArr(col, [255, 255, 255], 0.55), fade);
      sparkCtx.beginPath();
      sparkCtx.arc(this.x, this.y, Math.max(1, this.size * (0.45 + 0.55 * fade)), 0, TAU);
      sparkCtx.fill();
    }
  }

  class Confetti {
    constructor(x, y, palette) {
      this.x = x;
      this.y = y;
      this.vx = rand(-110, 110);
      this.vy = rand(-160, 20);
      this.color = randChoice(palette);
      this.size = rand(3.5, 6.5);
      this.angle = Math.random() * TAU;
      this.spin = rand(-7, 7);
      this.swayPhase = Math.random() * TAU;
      this.life = rand(3.2, 5.8);
      this.age = 0;
    }

    update(dt) {
      this.age += dt;
      this.vy = Math.min(95, this.vy + 88 * dt);
      this.vx *= Math.pow(0.985, dt * 60);
      this.x += (this.vx + Math.sin(this.age * 3.8 + this.swayPhase) * 32) * dt;
      this.y += this.vy * dt;
      this.angle += this.spin * dt;
      return this.age < this.life && this.y < HORIZON_Y + 6;
    }

    draw(ctx) {
      const fade = Math.max(0, Math.min(1, (1 - this.age / this.life) * 2.2));
      const w = Math.max(2, this.size * (0.3 + 0.7 * Math.abs(Math.cos(this.angle))));
      const h = Math.max(2, this.size * 0.55);
      ctx.fillStyle = rgbScale(this.color, fade);
      ctx.fillRect(this.x - w / 2, this.y - h / 2, w, h);
    }
  }

  class Rocket {
    constructor(startX, targetX, targetY, color, style = null, scale = 1.0) {
      this.x = startX;
      this.y = HORIZON_Y;
      this.px = startX;
      this.py = HORIZON_Y;
      this.color = color;
      this.style = style || randChoice(FIREWORK_STYLES);
      this.scale = scale;
      const ft = rand(0.68, 1.05);
      this.gravity = 240;
      this.vx = (targetX - this.x) / ft;
      this.vy = (targetY - this.y - 0.5 * this.gravity * ft * ft) / ft;
      this.timeLeft = ft;
      this.emberTimer = 0;
    }

    update(dt, particles) {
      this.px = this.x;
      this.py = this.y;
      this.vy += this.gravity * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.timeLeft -= dt;
      this.emberTimer -= dt;
      if (this.emberTimer <= 0) {
        this.emberTimer = 0.018;
        particles.push(
          new Particle(
            this.x + rand(-2, 2),
            this.y + rand(-1, 3),
            -this.vx * 0.12 + rand(-22, 22),
            rand(15, 65),
            [255, 225, 165],
            { life: rand(0.22, 0.45), size: rand(1.6, 2.5), gravity: 130, drag: 0.95, twinkle: true }
          )
        );
      }
      return this.timeLeft > 0 && this.vy < 45;
    }

    draw(trailCtx, sparkCtx) {
      trailCtx.strokeStyle = rgbScale(this.color, 0.9);
      trailCtx.lineWidth = 3;
      trailCtx.beginPath();
      trailCtx.moveTo(this.px, this.py);
      trailCtx.lineTo(this.x, this.y);
      trailCtx.stroke();

      sparkCtx.fillStyle = "rgb(255,255,240)";
      sparkCtx.beginPath();
      sparkCtx.arc(this.x, this.y, 3, 0, TAU);
      sparkCtx.fill();
    }
  }

  function createBurst(x, y, color, palette, style = "peony", scale = 1.0) {
    const out = [];
    const others = palette.filter((c) => c !== color);
    const altColor = others.length ? randChoice(others) : color;
    const whiteGold = [255, 248, 220];

    if (style === "ring") {
      const tilt = rand(0.38, 0.88);
      const rot = rand(-0.55, 0.55);
      const cr = Math.cos(rot);
      const sr = Math.sin(rot);
      const cnt = Math.floor(76 * scale);
      for (let i = 0; i < cnt; i++) {
        const a = (TAU * i) / cnt;
        const spd = 235 * scale * rand(0.95, 1.05);
        const lx = Math.cos(a) * spd;
        const ly = Math.sin(a) * spd * tilt;
        out.push(
          new Particle(x, y, lx * cr - ly * sr, lx * sr + ly * cr, i % 2 === 0 ? color : altColor, {
            life: rand(1.3, 1.9),
            size: 3.2 * scale,
            gravity: 82,
            drag: 0.972,
            twinkle: true,
          })
        );
      }
    } else if (style === "double_ring") {
      const rings = [
        [130, Math.floor(44 * scale), altColor, 2.8, 0],
        [250, Math.floor(80 * scale), color, 3.3, 1],
      ];
      for (const [sb, cnt, col, sz, ri] of rings) {
        for (let i = 0; i < cnt; i++) {
          const a = (TAU * i) / cnt;
          const spd = sb * scale * rand(0.94, 1.06);
          out.push(
            new Particle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, col, {
              life: rand(1.35, 2.05) + ri * 0.2,
              size: sz * scale,
              gravity: 85,
              drag: 0.972,
              twinkle: ri === 1,
            })
          );
        }
      }
    } else if (style === "heart") {
      const cnt = Math.floor(96 * scale);
      for (let i = 0; i < cnt; i++) {
        const t = (TAU * i) / cnt;
        const s = Math.sin(t);
        const hx = 16 * s * s * s;
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const spd = 13.8 * scale * rand(0.94, 1.06);
        const col = i % 5 !== 0 ? mixColorArr(color, [255, 120, 175], 0.35) : whiteGold;
        out.push(
          new Particle(x, y, hx * spd, hy * spd, col, {
            life: rand(1.6, 2.2),
            size: 3.4 * scale,
            gravity: 58,
            drag: 0.973,
            twinkle: true,
          })
        );
      }
    } else if (style === "star") {
      const cnt = Math.floor(110 * scale);
      const rot = Math.random() * TAU;
      for (let i = 0; i < cnt; i++) {
        const a = (TAU * i) / cnt;
        const sector = Math.abs((((a * 5) / TAU) % 1) - 0.5) * 2;
        const spd = 270 * scale * (0.44 + 0.56 * Math.pow(1 - sector, 1.35)) * rand(0.93, 1.05);
        out.push(
          new Particle(x, y, Math.cos(a + rot) * spd, Math.sin(a + rot) * spd, sector < 0.14 ? whiteGold : color, {
            life: rand(1.4, 2.05),
            size: 3.3 * scale,
            gravity: 78,
            drag: 0.973,
            twinkle: true,
          })
        );
      }
    } else if (style === "willow") {
      const gold = randChoice([[255, 214, 108], [255, 232, 165], color]);
      const cnt = Math.floor(95 * scale);
      for (let i = 0; i < cnt; i++) {
        const a = Math.random() * TAU;
        const spd = rand(60, 225) * scale;
        out.push(
          new Particle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, gold, {
            tipColor: [255, 138, 60],
            life: rand(2.1, 3.1),
            size: 2.9 * scale,
            gravity: 118,
            drag: 0.968,
            twinkle: true,
          })
        );
      }
    } else if (style === "chrysanthemum") {
      const cnt = Math.floor(130 * scale);
      for (let i = 0; i < cnt; i++) {
        const a = (TAU * i) / cnt + rand(-0.02, 0.02);
        const layer = i % 2 === 0 ? 1.0 : 0.62;
        const spd = 265 * scale * layer * rand(0.92, 1.06);
        out.push(
          new Particle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, layer > 0.8 ? color : altColor, {
            tipColor: whiteGold,
            life: rand(1.55, 2.25),
            size: 3.1 * scale,
            gravity: 88,
            drag: 0.974,
          })
        );
      }
    } else if (style === "palm") {
      for (let fi = 0; fi < 7; fi++) {
        const ba = (TAU * fi) / 7 + rand(-0.18, 0.18);
        for (let k = 0; k < 14; k++) {
          const t = k / 13;
          const spd = (110 + 185 * t) * scale;
          const ang = ba + rand(-0.06, 0.06);
          out.push(
            new Particle(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd, mixColorArr(whiteGold, color, t), {
              life: rand(1.5, 2.25),
              size: (2.2 + 1.8 * t) * scale,
              gravity: 122,
              drag: 0.972,
              twinkle: k > 9,
            })
          );
        }
      }
    } else if (style === "crackle") {
      const cnt = Math.floor(68 * scale);
      for (let i = 0; i < cnt; i++) {
        const a = Math.random() * TAU;
        const spd = rand(100, 260) * scale;
        out.push(
          new Particle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, color, {
            life: rand(1.0, 1.55),
            size: 3.3 * scale,
            gravity: 96,
            drag: 0.971,
            crackle: true,
          })
        );
      }
    } else if (style === "spiral") {
      const pa = Math.floor(24 * scale);
      const sd = randChoice([-1.8, 1.8]);
      for (let arm = 0; arm < 4; arm++) {
        const base = (TAU * arm) / 4;
        for (let k = 0; k < pa; k++) {
          const t = (k + 1) / pa;
          const spd = (65 + 225 * t) * scale;
          const ang = base + t * 0.65;
          out.push(
            new Particle(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd, mixColorArr(color, altColor, t), {
              life: rand(1.4, 2.0),
              size: 3.0 * scale,
              gravity: 64,
              drag: 0.975,
              swirl: sd,
              twinkle: true,
            })
          );
        }
      }
    } else {
      const cnt = Math.floor(108 * scale);
      for (let i = 0; i < cnt; i++) {
        const a = Math.random() * TAU;
        const spd = Math.pow(Math.random(), 0.42) * 265 * scale;
        const col = Math.random() < 0.78 ? color : Math.random() < 0.6 ? altColor : whiteGold;
        out.push(
          new Particle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, col, {
            life: rand(1.25, 2.15),
            size: rand(2.2, 4.0) * scale,
            gravity: 96,
            drag: 0.973,
            twinkle: Math.random() < 0.45,
          })
        );
      }
    }

    return {
      particles: out,
      shock: new Shockwave(x, y, color, Math.floor(130 * scale), 0.52),
      flash: new BurstFlash(x, y, color, Math.floor(135 * scale), 0.22),
    };
  }

  // ===================== HEARTFELT ANIMATED LETTER ========================
  function drawMiniHeart(ctx, cx, cy, size, fillStyle) {
    const r = Math.max(2, size * 0.36);
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    ctx.arc(cx - r * 0.85, cy - r * 0.45, r, 0, TAU);
    ctx.arc(cx + r * 0.85, cy - r * 0.45, r, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - r * 1.75, cy - r * 0.15);
    ctx.lineTo(cx + r * 1.75, cy - r * 0.15);
    ctx.lineTo(cx, cy + size * 0.82);
    ctx.closePath();
    ctx.fill();
  }

  function drawWaxSeal(ctx, cx, cy, radius, pulse = 0) {
    // Outer warm halo
    ctx.fillStyle = `rgba(255,160,180,${(45 + 30 * pulse) / 255})`;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.8, 0, TAU);
    ctx.fill();
    // Outer wax rim + body + inner ring
    ctx.fillStyle = "rgb(148,36,62)";
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgb(192,54,86)";
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "rgb(232,118,142)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(2, radius - 5), 0, TAU);
    ctx.stroke();
    drawMiniHeart(ctx, cx, cy - 1, radius * 0.65, "rgb(255,232,224)");
  }

  class LetterCard {
    constructor() {
      this.openRect = { x: 102, y: 226, w: WIDTH - 204, h: 392 };
      this.openRect.cx = this.openRect.x + this.openRect.w / 2;
      this.openRect.cy = this.openRect.y + this.openRect.h / 2;
      this.openRect.right = this.openRect.x + this.openRect.w;

      this.minRect = { x: WIDTH - 134, y: HEIGHT - 144, w: 108, h: 72 };
      this.isOpen = true;
      this.anim = 0;
      this.typingTime = 0;
      this._paperCanvas = this._buildPaperSurface(this.openRect.w, this.openRect.h);
      this._wrappedEntries = null;
      this._lineWidths = new Map();
    }

    reset() {
      this.isOpen = true;
      this.anim = 0;
      this.typingTime = 0;
    }

    toggleOpen() {
      this.isOpen = !this.isOpen;
      if (this.isOpen) this.typingTime = 0;
      return this.isOpen;
    }

    hitMinimizedEnvelope(px, py) {
      if (this.isOpen) return false;
      const m = this.minRect;
      return px >= m.x - 16 && px <= m.x + m.w + 16 && py >= m.y - 16 && py <= m.y + m.h + 16;
    }

    hitCloseButton(px, py) {
      if (!this.isOpen || this.anim < 0.85) return false;
      const r = this.openRect;
      return px >= r.right - 44 && px <= r.right - 14 && py >= r.y + 12 && py <= r.y + 42;
    }

    update(dt, active) {
      if (!active) return;
      if (this.isOpen) {
        this.anim = Math.min(1, this.anim + dt * 0.48);
        if (this.anim >= 0.78) this.typingTime += dt;
      } else {
        this.anim = Math.max(0, this.anim - dt * 1.45);
      }
    }

    _buildPaperSurface(w, h) {
      const c = makeCanvas(w, h);
      const ctx = c.getContext("2d");

      // Soft outer shadow halo
      ctx.fillStyle = "rgba(255,224,185,0.094)";
      drawRoundedRectPath(ctx, 0, 0, w, h, 20);
      ctx.fill();

      // Warm cream-to-blush parchment body
      const ix = 4;
      const iy = 4;
      const iw = w - 8;
      const ih = h - 8;
      ctx.save();
      drawRoundedRectPath(ctx, ix, iy, iw, ih, 16);
      ctx.clip();
      const grad = ctx.createLinearGradient(0, iy, 0, iy + ih);
      grad.addColorStop(0, "rgba(255,251,243,0.957)");
      grad.addColorStop(1, "rgba(247,232,218,0.957)");
      ctx.fillStyle = grad;
      ctx.fillRect(ix, iy, iw, ih);

      // Delicate stationery ruled lines
      ctx.strokeStyle = "rgba(214,188,174,0.255)";
      ctx.lineWidth = 1;
      for (let ly = 96; ly < h - 42; ly += 30) {
        ctx.beginPath();
        ctx.moveTo(52, ly + 0.5);
        ctx.lineTo(w - 52, ly + 0.5);
        ctx.stroke();
      }
      ctx.restore();

      // Double rose-gold & champagne borders
      ctx.strokeStyle = "rgba(198,134,112,0.824)";
      ctx.lineWidth = 2;
      drawRoundedRectPath(ctx, ix, iy, iw, ih, 16);
      ctx.stroke();

      ctx.strokeStyle = "rgba(226,176,128,0.608)";
      ctx.lineWidth = 1;
      drawRoundedRectPath(ctx, ix + 7, iy + 7, iw - 14, ih - 14, 11);
      ctx.stroke();

      // Tiny ornate diamond flourishes at four inner corners
      ctx.fillStyle = "rgba(210,148,122,0.725)";
      for (const [fx, fy] of [[26, 26], [w - 26, 26], [26, h - 26], [w - 26, h - 26]]) {
        ctx.beginPath();
        ctx.moveTo(fx, fy - 6);
        ctx.lineTo(fx + 6, fy);
        ctx.lineTo(fx, fy + 6);
        ctx.lineTo(fx - 6, fy);
        ctx.closePath();
        ctx.fill();
      }

      return c;
    }

    _getWrapped(ctx) {
      if (this._wrappedEntries) return this._wrappedEntries;
      const maxW = this.openRect.w - 124;
      this._wrappedEntries = MESSAGE_LINES.map((line) => wrapText(line, ctx, FONTS.letterEn, maxW));
      ctx.font = FONTS.letterEn;
      for (const lines of this._wrappedEntries) {
        for (const l of lines) {
          this._lineWidths.set(l, ctx.measureText(l).width);
        }
      }
      return this._wrappedEntries;
    }

    _drawEnvelope(ctx, x, y, ew, eh, flapOpen, alpha, pulse) {
      ctx.save();
      ctx.globalAlpha = alpha;

      // Back shadow glow
      ctx.fillStyle = "rgba(255,200,165,0.14)";
      drawRoundedRectPath(ctx, x - 6, y - 4, ew + 12, eh + 12, 14);
      ctx.fill();

      // Envelope body interior
      ctx.fillStyle = "rgba(218,186,172,0.973)";
      drawRoundedRectPath(ctx, x, y, ew, eh, 10);
      ctx.fill();

      // Inner cream letter peeking out as flap lifts
      if (flapOpen > 0.15) {
        const peek = eh * 0.42 * Math.min(1, (flapOpen - 0.15) / 0.85);
        ctx.fillStyle = "rgba(255,250,240,0.96)";
        drawRoundedRectPath(ctx, x + 18, y + 12 - peek / 2, ew - 36, eh - 20, 6);
        ctx.fill();
      }

      // Left, right & bottom pocket folds
      const cx = x + ew / 2;
      const cy = y + eh / 2;

      ctx.fillStyle = "rgba(244,224,208,0.988)";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(cx, cy + 8);
      ctx.lineTo(x, y + eh);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(240,218,202,0.988)";
      ctx.beginPath();
      ctx.moveTo(x + ew, y);
      ctx.lineTo(cx, cy + 8);
      ctx.lineTo(x + ew, y + eh);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(248,232,216,0.996)";
      ctx.beginPath();
      ctx.moveTo(x, y + eh);
      ctx.lineTo(cx, cy - 2);
      ctx.lineTo(x + ew, y + eh);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(196,134,114,0.863)";
      ctx.lineWidth = 2;
      drawRoundedRectPath(ctx, x, y, ew, eh, 10);
      ctx.stroke();

      // Animated top triangular flap
      const apexY = y + eh * 0.56 * (1 - flapOpen) - eh * 0.52 * flapOpen;
      ctx.fillStyle = flapOpen < 0.5 ? "rgba(252,238,224,0.988)" : "rgba(232,204,188,0.973)";
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 2);
      ctx.lineTo(x + ew - 2, y + 2);
      ctx.lineTo(cx, apexY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(196,134,114,0.804)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Glowing wax seal fades gently once flap lifts open
      if (flapOpen < 0.62) {
        const sealR = Math.max(10, Math.floor(Math.min(ew, eh) * 0.145));
        drawWaxSeal(ctx, cx, y + eh * 0.5 * (1 - flapOpen * 0.5), sealR, pulse);
      }

      ctx.restore();
    }

    draw(ctx, elapsed) {
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.1);

      // Minimized bobbing envelope button in bottom-right
      if (!this.isOpen && this.anim <= 0.01) {
        const bob = Math.sin(elapsed * 2.4) * 4;
        const m = this.minRect;
        this._drawEnvelope(ctx, m.x, m.y + bob, m.w, m.h, 0, 0.95, pulse);
        ctx.font = FONTS.letterBadge;
        ctx.fillStyle = "rgb(255,238,206)";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("OPEN LETTER [O]", m.x + m.w / 2, m.y + bob + m.h + 14);
        return;
      }

      const o = this.openRect;
      const envW = 460;
      const envH = 265;

      // Stage 1: Envelope slides up into sky (0.00 -> 0.30)
      if (this.anim < 0.3) {
        const p = easeOutCubic(this.anim / 0.3);
        const startY = HEIGHT - 90;
        const endY = o.cy - envH / 2;
        const ey = startY - (startY - endY) * p;
        this._drawEnvelope(ctx, WIDTH / 2 - envW / 2, ey, envW, envH, 0, Math.min(1, p * 1.3), pulse);
        return;
      }

      // Stage 2: Wax seal breaks & flap folds open (0.30 -> 0.58)
      if (this.anim < 0.58) {
        const p = easeInOutCubic((this.anim - 0.3) / 0.28);
        this._drawEnvelope(ctx, WIDTH / 2 - envW / 2, o.cy - envH / 2, envW, envH, p, 1, pulse);
        return;
      }

      // Stage 3: Parchment letter rises out & unfurls (0.58 -> 1.00)
      const raw = Math.min(1, Math.max(0, (this.anim - 0.58) / 0.42));
      const unfold = Math.min(1.05, easeOutBack(raw));

      if (raw < 0.85) {
        this._drawEnvelope(
          ctx,
          WIDTH / 2 - envW / 2,
          o.cy - envH / 2 + raw * 32,
          envW,
          envH,
          1,
          Math.max(0, 1 - raw * 1.25),
          pulse
        );
      }

      const curW = 420 + (o.w - 420) * unfold;
      const curH = 220 + (o.h - 220) * unfold;
      const floatY = raw >= 0.99 ? Math.sin(elapsed * 1.2) * 2.5 : 0;
      const cardX = o.cx - curW / 2;
      const cardY = o.cy + floatY - curH / 2;

      ctx.drawImage(this._paperCanvas, cardX, cardY, curW, curH);

      // Tiny floating rose-gold hearts softly accenting sides of open letter
      const paperTone = [251, 242, 231];
      if (raw > 0.7) {
        const hf = Math.min(1, (raw - 0.7) / 0.3) * (0.48 + 0.28 * pulse);
        const hCol = rgbMix(paperTone, [214, 92, 126], hf);
        for (const hx of [cardX + 26, cardX + curW - 26]) {
          const hy = cardY + curH / 2 + Math.sin(elapsed * 1.5 + hx) * 7;
          drawMiniHeart(ctx, hx, hy, 11, hCol);
        }
      }

      if (raw < 0.72) return;
      const textAlpha = Math.min(1, (raw - 0.72) / 0.28);
      const cx = o.cx;

      // Wax seal emblem peeking at top center
      drawWaxSeal(ctx, cx, cardY + 2, 19, pulse);

      // Letter header
      ctx.save();
      ctx.globalAlpha = 0.96 * textAlpha;
      ctx.font = FONTS.letterHeader;
      ctx.fillStyle = "rgb(112,46,68)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("A New Year Letter", cx, cardY + 45);
      ctx.restore();

      ctx.strokeStyle = rgbMix(paperTone, [206, 152, 124], 0.72 * textAlpha);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cardX + 92, cardY + 66.5);
      ctx.lineTo(cardX + curW - 92, cardY + 66.5);
      ctx.stroke();

      // Subtle fold/close × button at top-right
      const bx = cardX + curW - 29;
      const by = cardY + 27;
      ctx.fillStyle = rgbMix(paperTone, [218, 186, 172], 0.78 * textAlpha);
      ctx.beginPath();
      ctx.arc(bx, by, 12, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = rgbMix(paperTone, [118, 52, 72], textAlpha);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx - 4, by - 4);
      ctx.lineTo(bx + 4, by + 4);
      ctx.moveTo(bx + 4, by - 4);
      ctx.lineTo(bx - 4, by + 4);
      ctx.stroke();

      // Wrapped English paragraphs centered gracefully with smooth typewriter reveal
      const entries = this._getWrapped(ctx);
      const lineH = 30;
      const gap = 22;
      let totalH = 0;
      for (let i = 0; i < entries.length; i++) {
        totalH += entries[i].length * lineH;
      }
      totalH += gap * Math.max(0, entries.length - 1);

      const bodyTop = cardY + 78;
      const bodyBottom = cardY + curH - 42;
      let y = bodyTop + Math.max(0, (bodyBottom - bodyTop - totalH) / 2);

      const charsBudget = Math.floor(this.typingTime * 38);
      let charsUsed = 0;

      ctx.save();
      ctx.font = FONTS.letterEn;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.globalAlpha = textAlpha;

      const dotCol = rgbMix(paperTone, [206, 152, 126], 0.65 * textAlpha);

      for (let idx = 0; idx < entries.length; idx++) {
        const lines = entries[idx];
        for (let li = 0; li < lines.length; li++) {
          const line = lines[li];
          if (charsUsed < charsBudget) {
            const shownN = Math.min(line.length, charsBudget - charsUsed);
            const part = line.slice(0, shownN);
            const fullW = this._lineWidths.get(line) || ctx.measureText(line).width;
            const leftX = cx - fullW / 2;
            const midY = y + lineH / 2;
            ctx.fillStyle = "rgb(54,30,44)";
            ctx.fillText(part, leftX, midY);
            if (shownN < line.length && (elapsed * 4) % 1 < 0.6) {
              const penX = leftX + ctx.measureText(part).width + 2;
              ctx.strokeStyle = "rgb(192,68,96)";
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(penX, midY - 10);
              ctx.lineTo(penX, midY + 10);
              ctx.stroke();
            }
          }
          charsUsed += line.length;
          y += lineH;
        }
        if (idx < entries.length - 1) {
          ctx.fillStyle = dotCol;
          ctx.beginPath();
          ctx.arc(cx, y + gap / 2, 2, 0, TAU);
          ctx.fill();
          y += gap;
        }
      }
      ctx.restore();

      // Quiet bottom stationery flourish
      ctx.save();
      ctx.globalAlpha = 0.8 * textAlpha;
      ctx.font = FONTS.letterBadge;
      ctx.fillStyle = "rgb(148,96,108)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Warm New Year Wishes  •  2027", cx, cardY + curH - 22);
      ctx.restore();
    }
  }

  // =============================== APP INIT ===============================
  const displayCanvas = document.getElementById("scene");
  const displayCtx = displayCanvas.getContext("2d", { alpha: false });
  const fileInput = document.getElementById("song-picker");

  // Offscreen rendering pipeline for maximum GPU/CPU speed
  const canvas = makeCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext("2d", { alpha: false });

  const trailCanvas = makeCanvas(WIDTH, HORIZON_Y);
  const trailCtx = trailCanvas.getContext("2d", { alpha: false });
  trailCtx.fillStyle = "#000000";
  trailCtx.fillRect(0, 0, WIDTH, HORIZON_Y);
  trailCtx.lineCap = "round";

  const sparkCanvas = makeCanvas(WIDTH, HORIZON_Y);
  const sparkCtx = sparkCanvas.getContext("2d");

  const auroraBuf = makeCanvas(140, 56);
  const auroraCtx = auroraBuf.getContext("2d");

  const waterSrcH = HORIZON_Y - 45;
  const waterHalf = makeCanvas(WIDTH >> 1, Math.max(1, WATER_H >> 1));
  const waterHalfCtx = waterHalf.getContext("2d", { alpha: false });
  const waterSoft = makeCanvas(WIDTH, WATER_H);
  const waterSoftCtx = waterSoft.getContext("2d", { alpha: false });
  const shimmerCanvas = makeCanvas(WIDTH, WATER_H);
  const shimmerCtx = shimmerCanvas.getContext("2d");

  const skyBg = buildSkyBackground();
  const depthFade = buildDepthFade();
  const stars = buildStars();
  const { far: farCity, near: nearCity } = buildCityLayers();
  const lanternSprites = buildLanternSprites();

  const glowCache = new GlowTextCache();
  const letter = new LetterCard();
  const sound = new SoundEngine(fileInput);

  // Pre-cache static year glow + glint surface so the sweeping sheen is 1 blit!
  const yearGlowBase = glowCache.get(YEAR, FONTS.year, [255, 230, 142], [255, 140, 32], 12);
  const yearMask = glowCache.getMask(YEAR, FONTS.year);
  const yearGlintBuf = makeCanvas(yearMask.width, yearMask.height);
  const yearGlintCtx = yearGlintBuf.getContext("2d");
  const yearComposed = makeCanvas(yearGlowBase.width, yearGlowBase.height);
  const yearCompCtx = yearComposed.getContext("2d");

  // Simulation state
  let rockets = [];
  let particles = [];
  let shockwaves = [];
  let flashes = [];
  let confetti = [];
  let shootingStars = [];
  const lanterns = Array.from({ length: 18 }, () => new SkyLantern(true));

  let themeIdx = 0;
  let palette = THEMES[themeIdx][1];

  let elapsed = 0;
  let showAge = 0;
  const countdownDuration = 3.0;
  let lastCountNum = 4;
  let showStarted = false;
  let spawnTimer = 0.25;
  let shootTimer = 2.6;
  let finaleTimer = 0;
  let nextMiniFinale = 24.0;
  let paused = false;
  let showHints = true;

  let skyFlashColor = [255, 195, 110];
  let skyFlashIntensity = 0;
  let shakeStrength = 0;
  let toastText = "";
  let toastTimer = 0;

  function showToast(msg, duration = 2.0) {
    toastText = msg;
    toastTimer = duration;
  }

  function triggerExplosion(x, y, color = null, style = null, scale = 1.0, shake = 0.0) {
    const col = color || randChoice(palette);
    const st = style || randChoice(FIREWORK_STYLES);
    const burst = createBurst(x, y, col, palette, st, scale);
    for (let i = 0; i < burst.particles.length; i++) particles.push(burst.particles[i]);
    shockwaves.push(burst.shock);
    flashes.push(burst.flash);
    skyFlashColor = col;
    skyFlashIntensity = Math.min(1.0, skyFlashIntensity + 0.42 * scale);
    shakeStrength = Math.min(5.5, Math.max(shakeStrength, shake));
    const duck = showStarted && letter.isOpen ? 0.52 : 1.0;
    sound.play(Math.random() < 0.5 ? "boom_0" : "boom_1", Math.min(1.15, (0.72 + 0.28 * scale) * duck));
  }

  function launchRocket(targetX = null, targetY = null, style = null, scale = 1.0, startX = null) {
    const tx = targetX === null ? randInt(110, WIDTH - 110) : targetX;
    const ty = targetY === null ? randInt(85, 290) : Math.min(HORIZON_Y - 125, Math.max(68, targetY));
    const sx = startX === null ? tx + rand(-90, 90) : startX;
    rockets.push(new Rocket(Math.max(45, Math.min(WIDTH - 45, sx)), tx, ty, randChoice(palette), style, scale));
    const duck = showStarted && letter.isOpen ? 0.48 : 1.0;
    sound.play("launch", rand(0.7, 1.05) * duck);
  }

  function launchOpeningSalvo() {
    const specs = [
      [WIDTH / 2 - 360, 175, palette[0], "star", 1.25, 3.2],
      [WIDTH / 2 + 360, 175, palette[1 % palette.length], "star", 1.25, 3.2],
      [WIDTH / 2, 165, palette[2 % palette.length], "double_ring", 1.32, 3.8],
      [WIDTH / 2 - 220, 235, palette[3 % palette.length], "heart", 1.05, 1.8],
      [WIDTH / 2 + 220, 235, palette[4 % palette.length], "heart", 1.05, 1.8],
    ];
    for (const [sx, sy, col, st, sc, sh] of specs) {
      triggerExplosion(sx, sy, col, st, sc, sh);
    }
    for (let i = 0; i < 95; i++) {
      confetti.push(new Confetti(rand(WIDTH * 0.14, WIDTH * 0.86), rand(60, 230), palette));
    }
    sound.play("fanfare", 1.0);
  }

  function launchFanSalvo(count = 3) {
    const spread = Math.min(WIDTH - 200, count * 170);
    const start = WIDTH / 2 - spread / 2;
    for (let i = 0; i < count; i++) {
      const tx = count > 1 ? start + Math.floor(spread * (i / (count - 1))) : WIDTH / 2;
      launchRocket(tx, randInt(105, 255), null, rand(0.95, 1.18), WIDTH / 2 + (i - Math.floor(count / 2)) * 35);
    }
  }

  function triggerGrandFinale() {
    finaleTimer = 5.2;
    showToast("★  GRAND FINALE  ★", 2.2);
  }

  function resetShow() {
    letter.reset();
    elapsed = 0;
    showAge = 0;
    lastCountNum = 4;
    showStarted = false;
    spawnTimer = 0.25;
    finaleTimer = 0;
    nextMiniFinale = 24.0;
    skyFlashIntensity = 0;
    rockets.length = 0;
    particles.length = 0;
    shockwaves.length = 0;
    flashes.length = 0;
    confetti.length = 0;
    trailCtx.fillStyle = "#000000";
    trailCtx.fillRect(0, 0, WIDTH, HORIZON_Y);
  }

  // ============================= RENDER HELPERS ===========================
  function drawAurora(targetCtx) {
    auroraCtx.clearRect(0, 0, 140, 56);
    const bandColors = [
      [60, 220, 255],
      [175, 95, 255],
      [255, 95, 175],
    ];
    for (let band = 0; band < 3; band++) {
      const baseY = 14 + band * 11;
      const col = bandColors[band];
      for (let x = 0; x < 140; x += 2) {
        const wave =
          Math.sin(x * 0.08 + elapsed * (0.38 + band * 0.12) + band * 1.9) * 6 +
          Math.cos(x * 0.15 - elapsed * 0.25 + band) * 3;
        const yy = Math.floor(baseY + wave);
        const alpha = Math.max(4, Math.floor(14 + 9 * Math.sin(x * 0.11 + elapsed * 0.7 + band)));
        auroraCtx.fillStyle = rgba(col, alpha / 255);
        const y0 = Math.max(0, yy - 8);
        const y1 = Math.min(55, yy + 10);
        auroraCtx.fillRect(x, y0, 2, y1 - y0);
      }
    }
    targetCtx.drawImage(auroraBuf, 0, 0, WIDTH, Math.floor(HORIZON_Y * 0.62));
  }

  function drawCity(targetCtx) {
    const farCol = rgbMix([14, 15, 38], skyFlashColor, Math.min(0.18, skyFlashIntensity * 0.25));
    for (let i = 0; i < farCity.length; i++) {
      const b = farCity[i];
      targetCtx.fillStyle = farCol;
      targetCtx.fillRect(b.x, HORIZON_Y - b.bh, b.bw, b.bh);
      if (b.spire) {
        const sx = b.x + b.bw / 2;
        const sy = HORIZON_Y - b.bh - 34;
        targetCtx.strokeStyle = farCol;
        targetCtx.lineWidth = 2;
        targetCtx.beginPath();
        targetCtx.moveTo(sx, HORIZON_Y - b.bh);
        targetCtx.lineTo(sx, sy);
        targetCtx.stroke();
        const beacon = 0.25 + 0.75 * Math.max(0, Math.sin(elapsed * 2.6 + b.phase));
        if (beacon > 0.62) {
          targetCtx.fillStyle = `rgb(255,${(70 * beacon) | 0},${(70 * beacon) | 0})`;
          targetCtx.beginPath();
          targetCtx.arc(sx, sy, 2, 0, TAU);
          targetCtx.fill();
        }
      }
    }

    const activeRim = rgbMix([52, 54, 96], skyFlashColor, Math.min(0.88, skyFlashIntensity * 1.1));
    const edgeCol = rgbMix([16, 18, 42], mixColorArr([52, 54, 96], skyFlashColor, Math.min(0.88, skyFlashIntensity * 1.1)), 0.35);

    for (let i = 0; i < nearCity.length; i++) {
      const b = nearCity[i];
      const topY = HORIZON_Y - b.bh;
      targetCtx.fillStyle = "rgb(7,9,24)";
      targetCtx.fillRect(b.x, topY, b.bw, b.bh);

      if (b.roof === "step") {
        const sw = Math.floor(b.bw * 0.6);
        const sx = b.x + Math.floor((b.bw - sw) / 2);
        targetCtx.fillStyle = "rgb(7,9,24)";
        targetCtx.fillRect(sx, topY - 16, sw, 16);
        targetCtx.strokeStyle = activeRim;
        targetCtx.lineWidth = 2;
        targetCtx.beginPath();
        targetCtx.moveTo(sx, topY - 16);
        targetCtx.lineTo(sx + sw, topY - 16);
        targetCtx.stroke();
      } else if (b.roof === "antenna") {
        const ax = b.x + b.bw / 2;
        targetCtx.strokeStyle = activeRim;
        targetCtx.lineWidth = 2;
        targetCtx.beginPath();
        targetCtx.moveTo(ax, topY);
        targetCtx.lineTo(ax, topY - 36);
        targetCtx.stroke();
        if (Math.sin(elapsed * 3.4 + b.x) > 0.35) {
          targetCtx.fillStyle = "rgb(255,78,88)";
          targetCtx.beginPath();
          targetCtx.arc(ax, topY - 36, 2, 0, TAU);
          targetCtx.fill();
        }
      } else if (b.roof === "slope") {
        targetCtx.fillStyle = "rgb(7,9,24)";
        targetCtx.beginPath();
        targetCtx.moveTo(b.x, topY);
        targetCtx.lineTo(b.x + b.bw, topY);
        targetCtx.lineTo(b.x + b.bw, topY - 18);
        targetCtx.closePath();
        targetCtx.fill();
        targetCtx.strokeStyle = activeRim;
        targetCtx.lineWidth = 2;
        targetCtx.beginPath();
        targetCtx.moveTo(b.x, topY);
        targetCtx.lineTo(b.x + b.bw, topY - 18);
        targetCtx.stroke();
      }

      targetCtx.strokeStyle = activeRim;
      targetCtx.lineWidth = 1;
      targetCtx.beginPath();
      targetCtx.moveTo(b.x, topY + 0.5);
      targetCtx.lineTo(b.x + b.bw, topY + 0.5);
      targetCtx.stroke();

      targetCtx.strokeStyle = edgeCol;
      targetCtx.beginPath();
      targetCtx.moveTo(b.x + 0.5, topY);
      targetCtx.lineTo(b.x + 0.5, HORIZON_Y);
      targetCtx.stroke();

      const wins = b.windows;
      for (let j = 0; j < wins.length; j++) {
        const w = wins[j];
        targetCtx.fillStyle = rgbScale(w.wc, 0.72 + 0.28 * Math.sin(elapsed * 1.9 + w.phase));
        targetCtx.fillRect(b.x + w.wx, topY + w.wy, 5, 7);
      }
    }
  }

  function drawWaterReflections(targetCtx) {
    // Flip live scene into half-res buffer (fast glassy blur!) then expand back
    waterHalfCtx.save();
    waterHalfCtx.setTransform(1, 0, 0, -1, 0, waterHalf.height);
    waterHalfCtx.drawImage(canvas, 0, 45, WIDTH, waterSrcH, 0, 0, waterHalf.width, waterHalf.height);
    waterHalfCtx.restore();

    waterSoftCtx.drawImage(waterHalf, 0, 0, WIDTH, WATER_H);
    waterSoftCtx.fillStyle = "rgba(6,10,30,0.569)";
    waterSoftCtx.fillRect(0, 0, WIDTH, WATER_H);

    // Horizontal ripple strip blit with seamless left/right wrap
    for (let sy = 0; sy < WATER_H; sy += 4) {
      const amp = 2.0 + (sy / WATER_H) * 12.0;
      const shift = (Math.sin(sy * 0.14 - elapsed * 3.8) * amp + Math.cos(sy * 0.06 + elapsed * 2.1) * (amp * 0.45)) | 0;
      const sh = Math.min(4, WATER_H - sy);
      targetCtx.drawImage(waterSoft, 0, sy, WIDTH, sh, shift, HORIZON_Y + sy, WIDTH, sh);
      if (shift > 0) {
        targetCtx.drawImage(waterSoft, WIDTH - shift, sy, shift, sh, 0, HORIZON_Y + sy, shift, sh);
      } else if (shift < 0) {
        targetCtx.drawImage(waterSoft, 0, sy, -shift, sh, WIDTH + shift, HORIZON_Y + sy, -shift, sh);
      }
    }

    // Deep water fade vignette (pre-rendered once)
    targetCtx.drawImage(depthFade, 0, HORIZON_Y);

    // Specular shimmer + moon reflection column
    shimmerCtx.clearRect(0, 0, WIDTH, WATER_H);
    const baseCol = mixColorArr([255, 200, 128], skyFlashColor, Math.min(0.65, skyFlashIntensity));
    for (let i = 0; i < 40; i++) {
      const yy = 6 + Math.floor(Math.pow(i / 40, 1.15) * (WATER_H - 14));
      const ww = Math.floor((22 + ((i * 37) % 105)) * (1 - i / 52));
      const xx = (((i * 113 + Math.sin(elapsed * 1.55 + i * 0.9) * 58) % WIDTH) + WIDTH) % WIDTH;
      const alpha = Math.max(10, Math.floor((76 - i * 1.6) * (0.65 + 0.35 * Math.sin(elapsed * 3.0 + i))));
      shimmerCtx.fillStyle = rgba(baseCol, alpha / 255);
      shimmerCtx.fillRect(xx, yy, Math.min(WIDTH - xx, ww), 1);
    }

    const moonX = Math.floor(WIDTH * 0.87);
    for (let y = 8; y < WATER_H - 18; y += 6) {
      const f = y / WATER_H;
      const w = 12 + f * 38 + 8 * Math.sin(elapsed * 3.4 + y * 0.2);
      const ox = Math.sin(elapsed * 2.8 + y * 0.14) * (4 + f * 10);
      shimmerCtx.fillStyle = `rgba(235,240,255,${((1 - f) * 58) / 255})`;
      shimmerCtx.fillRect(moonX - w + ox, y, w * 2, 2);
    }
    targetCtx.drawImage(shimmerCanvas, 0, HORIZON_Y);

    // Crisp glowing horizon line
    targetCtx.fillStyle = rgbMix([255, 192, 130], skyFlashColor, Math.min(0.6, skyFlashIntensity));
    targetCtx.fillRect(0, HORIZON_Y - 1, WIDTH, 2);
  }

  function drawCountdown(targetCtx, number, beatProgress) {
    const cx = WIDTH / 2;
    const cy = 265;
    const waveR = 88 + easeOutCubic(beatProgress) * 145;
    const waveA = Math.pow(1 - beatProgress, 1.7) * (135 / 255);

    targetCtx.strokeStyle = `rgba(255,212,96,${waveA})`;
    targetCtx.lineWidth = 3;
    targetCtx.beginPath();
    targetCtx.arc(cx, cy, waveR, 0, TAU);
    targetCtx.stroke();

    const pulse = 1.0 + 0.06 * Math.exp(-beatProgress * 5.0);
    const rad = 98 * pulse;
    targetCtx.strokeStyle = "rgba(255,212,96,0.141)";
    targetCtx.lineWidth = 4;
    targetCtx.beginPath();
    targetCtx.arc(cx, cy, rad + 16, 0, TAU);
    targetCtx.stroke();

    targetCtx.strokeStyle = "rgba(255,255,255,0.227)";
    targetCtx.lineWidth = 2;
    targetCtx.beginPath();
    targetCtx.arc(cx, cy, rad, 0, TAU);
    targetCtx.stroke();

    // Sweeping clockwise progress arc starting at top (12 o'clock)
    targetCtx.strokeStyle = "rgba(255,210,96,0.941)";
    targetCtx.lineWidth = 5;
    targetCtx.beginPath();
    targetCtx.arc(cx, cy, rad + 6, -Math.PI / 2, -Math.PI / 2 + TAU * beatProgress);
    targetCtx.stroke();

    const idx = number >= 1 && number <= 3 ? 3 - number : 0;
    const numColors = [[255, 255, 255], [255, 245, 215], [255, 224, 130]];
    const glowColors = [[72, 214, 255], [255, 86, 165], [255, 195, 68]];
    glowCache.blitGlow(
      targetCtx,
      String(number),
      FONTS.big,
      cx,
      cy,
      numColors[idx],
      glowColors[idx],
      1,
      1.0 + 0.24 * Math.exp(-beatProgress * 7.5),
      13
    );

    targetCtx.fillStyle = "rgb(255,232,168)";
    for (let i = 0; i < 6; i++) {
      const a = elapsed * 2.1 + (TAU * i) / 6;
      targetCtx.beginPath();
      targetCtx.arc(cx + Math.cos(a) * (rad + 26), cy + Math.sin(a) * (rad + 26), 3, 0, TAU);
      targetCtx.fill();
    }

    glowCache.blitGlow(
      targetCtx,
      "COUNTDOWN TO A BRIGHT NEW YEAR",
      FONTS.sub,
      cx,
      412,
      [220, 232, 255],
      [105, 145, 255],
      1,
      1,
      7
    );

    const bw = 260;
    const bx = cx - bw / 2;
    targetCtx.fillStyle = "rgb(42,48,86)";
    drawRoundedRectPath(targetCtx, bx, 444, bw, 5, 3);
    targetCtx.fill();

    targetCtx.fillStyle = "rgb(255,212,98)";
    drawRoundedRectPath(targetCtx, bx, 444, Math.max(4, bw * beatProgress), 5, 3);
    targetCtx.fill();
  }

  function drawTitle(targetCtx, letterLift) {
    const intro = Math.min(1, showAge / 0.85);
    const scaleIn = 0.72 + 0.28 * easeOutBack(intro);
    const alphaIn = Math.min(1, showAge / 0.45);
    const floatY = Math.sin(elapsed * 1.4) * 2.5;

    const t = easeInOutCubic(Math.max(0, Math.min(1, letterLift)));
    const yTop = 112 + (48 - 112) * t;
    const yYear = 222 + (114 - 222) * t;
    const ySub = 322 + (178 - 322) * t;
    const yearScale = (1.0 + (0.72 - 1.0) * t) * scaleIn;
    const topScale = scaleIn * (1.0 + (0.86 - 1.0) * t);

    glowCache.blitGlow(
      targetCtx,
      TITLE_TOP,
      FONTS.med,
      WIDTH / 2,
      yTop + floatY,
      [255, 255, 255],
      [255, 72, 160],
      alphaIn,
      topScale,
      8
    );

    // Hero YEAR with masked diagonal metallic shimmer glint
    const cycle = elapsed % 3.8;
    let drawYearSrc = yearGlowBase;
    if (cycle < 1.05) {
      const mw = yearMask.width;
      const mh = yearMask.height;
      const gx = -70 + (mw + 140) * (cycle / 1.05);

      yearGlintCtx.globalCompositeOperation = "source-over";
      yearGlintCtx.clearRect(0, 0, mw, mh);
      yearGlintCtx.fillStyle = "rgba(255,255,245,0.686)";
      yearGlintCtx.beginPath();
      yearGlintCtx.moveTo(gx, 0);
      yearGlintCtx.lineTo(gx + 44, 0);
      yearGlintCtx.lineTo(gx - 22, mh);
      yearGlintCtx.lineTo(gx - 66, mh);
      yearGlintCtx.closePath();
      yearGlintCtx.fill();
      yearGlintCtx.globalCompositeOperation = "destination-in";
      yearGlintCtx.drawImage(yearMask, 0, 0);

      yearCompCtx.clearRect(0, 0, yearComposed.width, yearComposed.height);
      yearCompCtx.drawImage(yearGlowBase, 0, 0);
      yearCompCtx.drawImage(
        yearGlintBuf,
        (yearComposed.width - mw) / 2,
        (yearComposed.height - mh) / 2
      );
      drawYearSrc = yearComposed;
    }

    const dw = drawYearSrc.width * yearScale;
    const dh = drawYearSrc.height * yearScale;
    targetCtx.save();
    targetCtx.globalAlpha = alphaIn;
    targetCtx.drawImage(drawYearSrc, WIDTH / 2 - dw / 2, yYear + floatY - dh / 2, dw, dh);
    targetCtx.restore();

    const subAlpha = Math.min(1, Math.max(0, (showAge - 0.35) / 0.6));
    if (subAlpha > 0) {
      glowCache.blitGlow(
        targetCtx,
        SUBTITLE,
        FONTS.sub,
        WIDTH / 2,
        ySub + floatY,
        [215, 232, 255],
        [82, 178, 255],
        subAlpha,
        1,
        6
      );
      if (SENDER_NAME.trim()) {
        glowCache.blitGlow(
          targetCtx,
          `FROM ${SENDER_NAME.trim().toUpperCase()}`,
          FONTS.sub,
          WIDTH / 2,
          ySub + 24 + floatY,
          [255, 224, 150],
          [255, 130, 80],
          subAlpha,
          1,
          6
        );
      }
    }
  }

  function drawHud(targetCtx) {
    if (showHints) {
      targetCtx.font = FONTS.hud;
      targetCtx.textAlign = "center";
      targetCtx.textBaseline = "middle";
      targetCtx.fillStyle = "rgb(195,208,240)";
      targetCtx.fillText(FOOTER_TEXT, WIDTH / 2, HEIGHT - 22);
      targetCtx.fillStyle = "rgb(132,148,192)";
      targetCtx.fillText(
        "O: LETTER  •  B: SONG FILE  •  N: MUSIC  •  SPACE: SALVO  •  G: FINALE  •  T: THEME  •  S: SNAP  •  M: MUTE  •  F: FULL  •  H: HUD  •  R: REPLAY",
        WIDTH / 2,
        HEIGHT - 43
      );
    }

    if (toastText && toastTimer > 0) {
      const a = Math.min(1, toastTimer / 0.5);
      targetCtx.font = FONTS.hud;
      const tw = targetCtx.measureText(toastText).width;
      const bw = tw + 28;
      const bh = 28;
      const bx = WIDTH / 2 - bw / 2;
      const by = 26 - bh / 2;
      targetCtx.fillStyle = `rgba(18,22,52,${0.804 * a})`;
      drawRoundedRectPath(targetCtx, bx, by, bw, bh, 12);
      targetCtx.fill();
      targetCtx.strokeStyle = `rgba(255,212,96,${0.745 * a})`;
      targetCtx.lineWidth = 1;
      targetCtx.stroke();

      targetCtx.save();
      targetCtx.globalAlpha = a;
      targetCtx.fillStyle = "rgb(255,245,215)";
      targetCtx.textAlign = "center";
      targetCtx.textBaseline = "middle";
      targetCtx.fillText(toastText, WIDTH / 2, 26);
      targetCtx.restore();
    }
  }

  // ============================= INPUT HANDLERS ===========================
  function mapPointerToCanvas(clientX, clientY) {
    const rect = displayCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return [WIDTH / 2, HEIGHT / 2];
    const cx = ((clientX - rect.left) * WIDTH) / rect.width;
    const cy = ((clientY - rect.top) * HEIGHT) / rect.height;
    return [Math.max(0, Math.min(WIDTH, cx)), Math.max(0, Math.min(HEIGHT, cy))];
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function saveScreenshot() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    const filename = `happy_new_year_${YEAR}_${stamp}.png`;
    const link = document.createElement("a");
    link.download = filename;
    link.href = canvas.toDataURL("image/png");
    link.click();
    showToast(`Saved: ${filename}`, 2.4);
  }

  fileInput.addEventListener("change", () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    sound.unlock();
    sound.loadLocalFile(file, (label) => {
      showToast(`Now Playing: ${label}`, 2.6);
    });
  });

  window.addEventListener("keydown", (e) => {
    sound.unlock();
    const key = e.key.toLowerCase();

    if (key === " " || e.code === "Space") {
      e.preventDefault();
      if (showStarted) {
        launchFanSalvo(Math.random() < 0.5 ? 3 : 4);
      } else {
        triggerExplosion(randInt(180, WIDTH - 180), randInt(120, 290));
      }
      return;
    }

    switch (key) {
      case "escape":
        if (document.fullscreenElement) {
          document.exitFullscreen?.().catch(() => {});
        }
        break;
      case "f":
        toggleFullscreen();
        break;
      case "m": {
        const muted = sound.toggleMute();
        showToast(muted ? "Audio Muted" : "Audio Enabled", 1.4);
        break;
      }
      case "n": {
        const on = sound.toggleMusic();
        showToast(on ? `Music: ${sound.songLabel}` : "Music Off", 1.8);
        break;
      }
      case "b":
        sound.browseSong();
        break;
      case "o":
        if (showStarted) {
          const opened = letter.toggleOpen();
          showToast(opened ? "Letter Opened" : "Letter Folded (click envelope or press O)", 1.9);
        }
        break;
      case "h":
        showHints = !showHints;
        break;
      case "p":
        paused = !paused;
        sound.setPaused(paused);
        showToast(paused ? "Paused" : "Resumed", 1.2);
        break;
      case "r":
        paused = false;
        sound.setPaused(false);
        resetShow();
        break;
      case "g":
        if (!showStarted) {
          showStarted = true;
          elapsed = countdownDuration;
          launchOpeningSalvo();
        }
        triggerGrandFinale();
        break;
      case "t":
        themeIdx = (themeIdx + 1) % THEMES.length;
        palette = THEMES[themeIdx][1];
        showToast(`Theme: ${THEMES[themeIdx][0]}`, 1.7);
        break;
      case "s":
        saveScreenshot();
        break;
    }
  });

  displayCanvas.addEventListener("contextmenu", (e) => e.preventDefault());

  displayCanvas.addEventListener("mousedown", (e) => {
    sound.unlock();
    const [cx, cy] = mapPointerToCanvas(e.clientX, e.clientY);
    if (e.button === 0) {
      if (showStarted && letter.hitMinimizedEnvelope(cx, cy)) {
        letter.toggleOpen();
      } else if (showStarted && letter.hitCloseButton(cx, cy)) {
        letter.toggleOpen();
        showToast("Letter Folded (click envelope or press O)", 1.9);
      } else if (cy < HORIZON_Y - 35) {
        launchRocket(cx, cy, null, rand(1.0, 1.25));
      } else {
        triggerExplosion(cx, randInt(130, 280), null, null, 1.1);
      }
    } else if (e.button === 2) {
      triggerExplosion(
        cx,
        Math.min(HORIZON_Y - 110, Math.max(90, cy)),
        null,
        Math.random() < 0.5 ? "heart" : "double_ring",
        1.22,
        2.2
      );
    }
  });

  // =============================== MAIN LOOP ==============================
  let lastTime = performance.now();

  function frame(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.035);
    lastTime = now;

    if (!paused) {
      elapsed += dt;
      if (toastTimer > 0) toastTimer -= dt;

      // Silky exponential fade on persistent trail surface
      trailCtx.fillStyle = "rgba(0,0,0,0.16)";
      trailCtx.fillRect(0, 0, WIDTH, HORIZON_Y);
      sparkCtx.clearRect(0, 0, WIDTH, HORIZON_Y);

      skyFlashIntensity = Math.max(0, skyFlashIntensity - dt * 1.45);
      shakeStrength = Math.max(0, shakeStrength - dt * 11.0);

      for (let i = 0; i < lanterns.length; i++) lanterns[i].update(dt);

      shootTimer -= dt;
      if (shootTimer <= 0) {
        shootingStars.push(new ShootingStar());
        shootTimer = rand(3.2, 6.8);
      }
      {
        let w = 0;
        for (let i = 0; i < shootingStars.length; i++) {
          if (shootingStars[i].update(dt)) shootingStars[w++] = shootingStars[i];
        }
        shootingStars.length = w;
      }

      if (elapsed < countdownDuration) {
        const countNum = Math.max(1, 3 - Math.floor(elapsed));
        if (countNum !== lastCountNum) {
          lastCountNum = countNum;
          sound.play(`tick_${3 - countNum}`);
        }
      } else {
        if (!showStarted) {
          showStarted = true;
          showAge = 0;
          launchOpeningSalvo();
        } else {
          showAge += dt;
        }

        letter.update(dt, showAge > 0.75);

        if (showAge >= nextMiniFinale && finaleTimer <= 0) {
          finaleTimer = 3.2;
          nextMiniFinale = showAge + rand(24, 32);
        }

        if (finaleTimer > 0) {
          finaleTimer -= dt;
          spawnTimer -= dt;
          if (spawnTimer <= 0) {
            spawnTimer = rand(0.14, 0.24);
            launchRocket(randInt(95, WIDTH - 95), randInt(80, 265), null, rand(0.95, 1.25));
            if (Math.random() < 0.32) {
              confetti.push(new Confetti(rand(120, WIDTH - 120), rand(60, 180), palette));
            }
          }
        } else {
          spawnTimer -= dt;
          if (spawnTimer <= 0) {
            const roll = Math.random();
            if (roll < 0.16) {
              launchFanSalvo(3);
              spawnTimer = rand(1.3, 1.9);
            } else if (roll < 0.38) {
              const dx = letter.isOpen ? randInt(240, 440) : randInt(150, 380);
              const ty = randInt(105, 240);
              const st = randChoice(["ring", "double_ring", "heart", "star", "willow"]);
              launchRocket(WIDTH / 2 - dx, ty, st, 1.06);
              launchRocket(WIDTH / 2 + dx, ty, st, 1.06);
              spawnTimer = rand(1.1, 1.65);
            } else {
              const tx =
                letter.isOpen && Math.random() < 0.65
                  ? Math.random() < 0.5
                    ? randInt(95, 250)
                    : randInt(WIDTH - 250, WIDTH - 95)
                  : randInt(110, WIDTH - 110);
              launchRocket(tx, null, null, rand(0.92, 1.2));
              spawnTimer = rand(0.45, 0.85);
            }
          }
        }
      }

      // Flashes & shockwaves first so bright particle cores stay crisp on top
      {
        let w = 0;
        for (let i = 0; i < flashes.length; i++) {
          if (flashes[i].update(dt)) {
            flashes[i].draw(sparkCtx);
            flashes[w++] = flashes[i];
          }
        }
        flashes.length = w;
      }
      {
        let w = 0;
        for (let i = 0; i < shockwaves.length; i++) {
          if (shockwaves[i].update(dt)) {
            shockwaves[i].draw(sparkCtx);
            shockwaves[w++] = shockwaves[i];
          }
        }
        shockwaves.length = w;
      }
      {
        let w = 0;
        for (let i = 0; i < rockets.length; i++) {
          const r = rockets[i];
          if (r.update(dt, particles)) {
            r.draw(trailCtx, sparkCtx);
            rockets[w++] = r;
          } else {
            triggerExplosion(r.x, r.y, r.color, r.style, r.scale, r.scale > 1.15 ? 2.6 : 0.9);
          }
        }
        rockets.length = w;
      }
      {
        const spawns = [];
        let playedCrackle = false;
        let w = 0;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const res = p.update(dt, spawns);
          if (res) {
            if (res === "crackle" && !playedCrackle) {
              sound.play("crackle", letter.isOpen ? 0.45 : 0.8);
              playedCrackle = true;
            }
            p.draw(trailCtx, sparkCtx, elapsed);
            particles[w++] = p;
          }
        }
        particles.length = w;
        for (let i = 0; i < spawns.length; i++) particles.push(spawns[i]);
        if (particles.length > 2600) {
          particles = particles.slice(particles.length - 2600);
        }
      }
      {
        let w = 0;
        for (let i = 0; i < confetti.length; i++) {
          if (confetti[i].update(dt)) confetti[w++] = confetti[i];
        }
        confetti.length = w;
      }
    }

    // ----------------------------- RENDER FRAME ---------------------------
    ctx.drawImage(skyBg, 0, 0);

    if (skyFlashIntensity > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = rgbScale(skyFlashColor, skyFlashIntensity * 0.22);
      ctx.fillRect(0, 0, WIDTH, HORIZON_Y);
      ctx.restore();
    }

    drawAurora(ctx);

    // Twinkling stars + 4-point glints
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
      const col = rgbScale(s.tint, tw);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(s.x, s.y, Math.max(1, s.size * tw), 0, TAU);
      ctx.fill();
      if (s.glint && tw > 0.8) {
        const gl = 4 + 3 * (tw - 0.8) * 5;
        ctx.strokeStyle = col;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(s.x - gl, s.y);
        ctx.lineTo(s.x + gl, s.y);
        ctx.moveTo(s.x, s.y - gl);
        ctx.lineTo(s.x, s.y + gl);
        ctx.stroke();
      }
    }

    for (let i = 0; i < shootingStars.length; i++) shootingStars[i].draw(ctx);

    ctx.save();
    for (let i = 0; i < lanterns.length; i++) lanterns[i].draw(ctx, lanternSprites);
    ctx.restore();

    // Additive luminous firework trails & bright spark cores
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.drawImage(trailCanvas, 0, 0);
    ctx.drawImage(sparkCanvas, 0, 0);
    ctx.restore();

    for (let i = 0; i < confetti.length; i++) confetti[i].draw(ctx);

    if (!showStarted) {
      drawCountdown(ctx, Math.max(1, 3 - Math.floor(elapsed)), Math.min(0.999, elapsed % 1));
    } else {
      drawTitle(ctx, letter.anim);
    }

    drawCity(ctx);
    drawWaterReflections(ctx);

    if (showStarted && showAge > 0.75) {
      letter.draw(ctx, elapsed);
    }

    drawHud(ctx);

    // Subtle cinematic camera shake on big bursts
    const sxOff = shakeStrength > 0.2 ? rand(-shakeStrength, shakeStrength) | 0 : 0;
    const syOff = shakeStrength > 0.2 ? rand(-shakeStrength, shakeStrength) | 0 : 0;

    displayCtx.fillStyle = "rgb(2,4,14)";
    displayCtx.fillRect(0, 0, WIDTH, HEIGHT);
    displayCtx.drawImage(canvas, sxOff, syOff);

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
