"""
===========================================================================
  HAPPY NEW YEAR 2027 — Cinematic Fireworks Spectacular (Letter Edition)
===========================================================================
Enhanced interactive celebration with:
  * Smooth twilight-to-midnight sky with drifting aurora glow, moon & star glints
  * Real shooting stars & softly rising golden sky-lantern bokeh
  * Cinematic 3-2-1 countdown with radial progress arc, beat pulses & chimes
  * 10 firework styles: Peony, Chrysanthemum, Ring, Double-Ring, Willow,
    Star, Heart, Palm, Crackle & Spiral
  * Additive neon glow trails, expanding shockwave rings & dynamic sky flashes
  * Two-layer city skyline with blinking beacons & burst-reactive rim lighting
  * REAL-TIME rippling water reflections of live fireworks & glowing title
  * Heartfelt ENVELOPE -> UNFOLDING LETTER reveal displaying your exact message
    with warm parchment stationery, wax seal, double gold border & line-by-line
    typewriter ink reveal (pure English!)
  * Built-in soulful Tamil-feeling Mohanam Bansuri Flute, Tanpura Drone,
    Acoustic Arpeggios & Strings background music tailored to match the letter
    (plus automatic support for dropping in your own MP3/OGG/WAV!)
  * Soft audio ducking on firework booms while the letter is open
  * Metallic confetti bursts, sweeping shimmer glint across "2027" & micro-shake
  * Choreographed opening salvo, mini-finales & on-demand Grand Finale
  * 4 switchable color themes & clean HUD toggle for screen recording/sharing
  * Cached glow rendering for silky-smooth 60 FPS performance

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
  ESC         : Exit (or leave fullscreen first)

Optional custom song:
  Drop background_song.mp3, background_song.ogg, background_song.wav, or
  new_year_song.mp3 in this same folder to play your chosen track instead!

Install:
  python -m pip install pygame

Run:
  python happy_new_year_2027_premium.py
"""

import array
import datetime
import io
import math
import os
import random
import sys
import threading
import wave

import pygame

# =========================== PERSONALIZE HERE ==============================

YEAR = "2027"
TITLE_TOP = "HAPPY NEW YEAR ASEENA "
SUBTITLE = "WISHING YOU JOY  •  SUCCESS  •  NEW BEGINNINGS"
SENDER_NAME = ""   # Optional: e.g. "Yasar" -> shows "FROM YASAR" beneath title
FOOTER_TEXT = "2027  •  MAKE IT BRIGHT. MAKE IT YOURS."
MESSAGE_LINES = (
    "I'm sorry - please forgive me if I've done anything to upset you.",
    "With the New Year starting tomorrow, I was wondering if we could be friends.",
    "We're still getting to know each other, so please only say yes if you feel comfortable.",
    "If not, that's completely okay - I understand, and there's no pressure.",
)

CUSTOM_SONG_FILES = (
    "Munbe Vaa.mp3",
    "Munbe Vaa.ogg",
    "Munbe Vaa.wav",
    "munbe_vaa.mp3",
    "munbe_vaa.ogg",
    "munbe_vaa.wav",
    "background_song.mp3",
    "background_song.ogg",
    "background_song.wav",
)
MUSIC_VOLUME = 0.46

# ============================ DISPLAY CONFIG ===============================
WIDTH, HEIGHT = 1100, 740
FPS = 60
HORIZON_Y = 528

SKY_TOP = (3, 6, 22)
SKY_MID = (10, 12, 38)
SKY_BOT = (30, 14, 52)

THEMES = [
    (
        "Midnight Gold",
        [
            (255, 212, 96),   # gold
            (255, 78, 158),   # hot pink
            (72, 214, 255),   # cyan
            (116, 255, 192),  # mint
            (196, 126, 255),  # violet
            (255, 134, 78),   # coral
            (255, 246, 228),  # pearl
        ],
    ),
    (
        "Cyber Neon",
        [
            (255, 50, 180),   # neon magenta
            (0, 240, 255),    # laser cyan
            (140, 255, 80),   # neon lime
            (175, 90, 255),   # ultraviolet
            (255, 185, 50),   # electric amber
            (255, 255, 255),  # pure white
        ],
    ),
    (
        "Royal Champagne",
        [
            (255, 222, 132),  # champagne gold
            (255, 180, 148),  # rose gold
            (240, 240, 255),  # platinum
            (255, 162, 68),   # warm amber
            (255, 246, 220),  # ivory
            (225, 190, 110),  # antique gold
        ],
    ),
    (
        "Aurora Magic",
        [
            (92, 255, 188),   # emerald aurora
            (68, 224, 255),   # arctic cyan
            (130, 155, 255),  # ice blue
            (205, 120, 255),  # soft violet
            (255, 135, 195),  # northern rose
            (235, 250, 255),  # starlight
        ],
    ),
]

FIREWORK_STYLES = [
    "peony", "chrysanthemum", "ring", "double_ring",
    "willow", "star", "heart", "palm", "crackle", "spiral",
]


# ============================== UTILITIES ==================================
def clamp(v, lo=0, hi=255):
    return lo if v < lo else (hi if v > hi else v)


def ease_out_back(x):
    c1 = 1.70158
    c3 = c1 + 1
    return 1 + c3 * ((x - 1) ** 3) + c1 * ((x - 1) ** 2)


def ease_out_cubic(x):
    return 1 - ((1 - x) ** 3)


def ease_in_out_cubic(x):
    return 4 * x * x * x if x < 0.5 else 1 - ((-2 * x + 2) ** 3) / 2


def scale_color(color, factor):
    return (
        clamp(int(color[0] * factor)),
        clamp(int(color[1] * factor)),
        clamp(int(color[2] * factor)),
    )


def mix_color(a, b, t):
    return (
        clamp(int(a[0] + (b[0] - a[0]) * t)),
        clamp(int(a[1] + (b[1] - a[1]) * t)),
        clamp(int(a[2] + (b[2] - a[2]) * t)),
    )


def midi_to_freq(note):
    return 440.0 * (2.0 ** ((note - 69) / 12.0))


def load_font(size, bold=True, mono=False, serif=False, tamil=False):
    if tamil:
        candidates = [
            "nirmala ui", "latha", "noto sans tamil", "lohit tamil",
            "tamil sangam mn", "vanavil avvaiyar", "seguisym",
        ]
    elif mono:
        candidates = ["consolas", "cascadia mono", "courier new", "dejavu sans mono"]
    elif serif:
        candidates = ["georgia", "palatino linotype", "book antiqua", "times new roman", "dejavu serif"]
    else:
        candidates = ["segoe ui", "helvetica neue", "arial", "dejavu sans"]

    for name in candidates:
        path = pygame.font.match_font(name, bold=bold)
        if path:
            font = pygame.font.Font(path, size)
            if tamil and hasattr(font, "set_script"):
                try:
                    font.set_script("Taml")
                except Exception:
                    pass
            return font
    return pygame.font.SysFont("arial", size, bold=bold)


def wrap_text(text, font, max_width):
    """Wraps text safely without clipping long words or Tamil phrases."""
    words = text.split(" ")
    lines = []
    cur = ""
    for w in words:
        candidate = w if not cur else f"{cur} {w}"
        if font.size(candidate)[0] <= max_width:
            cur = candidate
        else:
            if cur:
                lines.append(cur)
            if font.size(w)[0] <= max_width:
                cur = w
            else:
                # Fallback character wrap for an extra-long single token
                chunk = ""
                for ch in w:
                    if font.size(chunk + ch)[0] <= max_width or not chunk:
                        chunk += ch
                    else:
                        lines.append(chunk)
                        chunk = ch
                cur = chunk
    if cur:
        lines.append(cur)
    return lines or [""]


# ========================== PROCEDURAL AUDIO ===============================
_LUT_SIZE = 2048
_SIN_LUT = [math.sin(math.tau * i / _LUT_SIZE) for i in range(_LUT_SIZE)]

# Emotional Mohanam / D-major pentatonic heartfelt theme (80 BPM, 16 bars = 48s)
# Blends serene Tamil evening flute emotion with soft acoustic piano warmth!
_THEME_BPM = 80.0
_THEME_BEAT = 60.0 / _THEME_BPM
_THEME_BARS = 16
_THEME_TOTAL_BEATS = _THEME_BARS * 4.0
_THEME_DURATION = _THEME_TOTAL_BEATS * _THEME_BEAT

# (chord_midi_list, start_beat, dur_beats)
_HEARTFELT_CHORDS = [
    ([50, 57, 61, 66], 0.0, 8.0),    # Dmaj7
    ([47, 54, 57, 62], 8.0, 8.0),    # Bm7
    ([43, 50, 54, 59], 16.0, 8.0),   # Gmaj7
    ([45, 52, 57, 59], 24.0, 8.0),   # Aadd9
    ([50, 57, 61, 66], 32.0, 8.0),   # Dmaj7
    ([47, 54, 57, 62], 40.0, 8.0),   # Bm7
    ([43, 50, 54, 59], 48.0, 8.0),   # Gmaj7
    ([45, 52, 55, 59], 56.0, 4.0),   # A7sus4
    ([50, 54, 57, 62], 60.0, 4.0),   # D (peaceful resolve)
]

# Tender singing flute / music-box melody in Mohanam (D E F# A B)
# (midi_note, start_beat, dur_beats)
_HEARTFELT_MELODY = [
    # Phrase 1 — gentle apology & warmth
    (66, 0.5, 1.5), (69, 2.0, 0.5), (71, 2.5, 1.5), (69, 4.0, 1.0),
    (66, 5.0, 1.5), (64, 6.5, 0.5), (62, 7.0, 1.5),
    # Phrase 2 — tender honesty
    (62, 8.5, 1.0), (66, 9.5, 1.0), (69, 10.5, 1.5), (71, 12.0, 0.5),
    (74, 12.5, 2.0), (71, 14.5, 0.75), (69, 15.25, 0.75),
    # Phrase 3 — hopeful New Year breath
    (71, 16.5, 1.5), (69, 18.0, 0.5), (66, 18.5, 1.0), (64, 19.5, 1.0),
    (62, 20.5, 1.5), (64, 22.0, 0.5), (66, 22.5, 1.5),
    # Phrase 4 — calm reassurance ("no pressure")
    (64, 24.5, 1.0), (66, 25.5, 1.0), (69, 26.5, 1.5), (66, 28.0, 0.75),
    (64, 28.75, 2.25), (62, 31.0, 1.0),
    # Phrase 5 — gentle emotional lift
    (69, 32.5, 1.0), (71, 33.5, 1.0), (74, 34.5, 1.5), (76, 36.0, 0.5),
    (78, 36.5, 2.0), (76, 38.5, 0.75), (74, 39.25, 0.75),
    # Phrase 6 — heartfelt friendship wish
    (74, 40.5, 1.5), (71, 42.0, 0.5), (69, 42.5, 1.0), (66, 43.5, 1.0),
    (69, 44.5, 1.75), (71, 46.25, 1.75),
    # Phrase 7 — serene twilight glow
    (71, 48.5, 1.0), (74, 49.5, 1.0), (76, 50.5, 1.5), (74, 52.0, 0.5),
    (71, 52.5, 1.5), (69, 54.0, 0.75), (66, 54.75, 1.25),
    # Phrase 8 — peaceful sigh home
    (64, 56.5, 1.0), (66, 57.5, 1.0), (69, 58.5, 1.0), (64, 59.5, 0.75),
    (62, 60.25, 3.75),
]


def _build_heartfelt_song_wav(sample_rate=16000):
    """Synthesizes a soulful Tamil-feeling Mohanam Bansuri Flute + Tanpura + Strings BGM."""
    total_samples = int(_THEME_DURATION * sample_rate)
    mix = array.array("f", [0.0] * total_samples)
    lut = _SIN_LUT
    mask = _LUT_SIZE - 1
    lut_scale = _LUT_SIZE / sample_rate

    # 1. Soft breathing Tanpura drone on Sa-Pa (D2 + A2) for authentic Tamil emotional depth
    sa_step = midi_to_freq(38) * lut_scale   # D2
    pa_step = midi_to_freq(45) * lut_scale   # A2
    sa_oct_step = midi_to_freq(50) * lut_scale  # D3
    drone_lfo = 0.22 * lut_scale
    for i in range(total_samples):
        sway = 0.72 + 0.28 * lut[int(i * drone_lfo) & mask]
        d_sig = (
            0.48 * lut[int(i * sa_step) & mask]
            + 0.34 * lut[int(i * pa_step) & mask]
            + 0.18 * lut[int(i * sa_oct_step) & mask]
        )
        mix[i] += d_sig * sway * 0.045

    # 2. Warm swelling string pad + gentle acoustic harp/guitar broken arpeggio
    arp_pattern = (0, 1, 2, 3, 2, 1, 2, 3)
    for chord, start_b, dur_b in _HEARTFELT_CHORDS:
        s_idx = int(start_b * _THEME_BEAT * sample_rate)
        n_len = int((dur_b + 0.45) * _THEME_BEAT * sample_rate)
        e_idx = min(total_samples, s_idx + n_len)
        count = e_idx - s_idx
        if count <= 0:
            continue

        # Soft cello/string pad
        freqs = [midi_to_freq(m) * lut_scale for m in chord]
        att_n = max(1, int(0.45 * sample_rate))
        rel_n = max(1, int(0.55 * sample_rate))
        amp = 0.052 / len(freqs)
        for i in range(count):
            env = 1.0
            if i < att_n:
                env = i / att_n
            elif i > count - rel_n:
                env = max(0.0, (count - i) / rel_n)
            s = 0.0
            for fs in freqs:
                ph = int(i * fs) & mask
                s += lut[ph] + 0.14 * lut[(ph * 2) & mask]
            mix[s_idx + i] += s * amp * env

        # Soft plucked acoustic arpeggio (gentle 1-beat rolling notes)
        steps = max(1, int(dur_b))
        arp_dur = 2.2 * _THEME_BEAT
        arp_len = int(arp_dur * sample_rate)
        p_att = max(1, int(0.014 * sample_rate))
        p_dec = 2.0 / sample_rate
        for k in range(steps):
            note_midi = chord[arp_pattern[k % len(arp_pattern)]] + (12 if (k % 4 == 3) else 0)
            ps = s_idx + int(k * _THEME_BEAT * sample_rate)
            pe = min(total_samples, ps + arp_len)
            p_step = midi_to_freq(note_midi) * lut_scale
            for i in range(pe - ps):
                env = (i / p_att if i < p_att else 1.0) * math.exp(-i * p_dec)
                ph = int(i * p_step) & mask
                tone = 0.72 * lut[ph] + 0.21 * lut[(ph * 2) & mask] + 0.07 * lut[(ph * 3) & mask]
                mix[ps + i] += tone * env * 0.092

    # 3. Expressive Tamil-feeling Bansuri Flute lead with gentle meend (pitch glides) & vibrato
    vib_step = 4.9 * lut_scale
    prev_midi = _HEARTFELT_MELODY[0][0]
    for midi_note, start_b, dur_b in _HEARTFELT_MELODY:
        s_idx = int(start_b * _THEME_BEAT * sample_rate)
        note_sec = dur_b * _THEME_BEAT + 0.44
        e_idx = min(total_samples, s_idx + int(note_sec * sample_rate))
        count = e_idx - s_idx
        if count <= 0:
            continue
        f_target = midi_to_freq(midi_note)
        f_prev = midi_to_freq(prev_midi)
        # Subtle expressive glide only when moving to a nearby note (classic flute gamaka feel)
        glide_from = f_prev if (0 < abs(midi_note - prev_midi) <= 5) else f_target
        glide_len = max(1, int(min(0.11, dur_b * _THEME_BEAT * 0.26) * sample_rate))
        att_n = max(1, int(0.068 * sample_rate))
        rel_n = max(1, int(0.32 * sample_rate))
        body_end = max(att_n + 1, count - rel_n)
        phase_acc = 0.0
        for i in range(count):
            if i < att_n:
                env = (i / att_n) ** 0.8
            elif i > body_end:
                env = max(0.0, (count - i) / rel_n) ** 1.35
            else:
                env = 1.0 - 0.14 * ((i - att_n) / max(1, body_end - att_n))
            if i < glide_len:
                gf = i / glide_len
                cur_f = glide_from + (f_target - glide_from) * (1.0 - (1.0 - gf) ** 2.2)
            else:
                cur_f = f_target
            # Soft expressive vibrato swells in gently on longer notes
            vib_amt = min(1.0, i / (0.24 * sample_rate)) * 0.0058
            vib = lut[int(i * vib_step) & mask] * vib_amt
            phase_acc += (cur_f * lut_scale) * (1.0 + vib)
            ph = int(phase_acc) & mask
            # Warm airy bansuri tone (fundamental + tender 2nd & subtle 3rd harmonic)
            flute = 0.72 * lut[ph] + 0.19 * lut[(ph * 2) & mask] + 0.06 * lut[(ph * 3) & mask]
            mix[s_idx + i] += flute * env * 0.225
        prev_midi = midi_note

    # 4. Gentle soft warm bass pulse (subtle heartbeat on beats 0 & 2 of each bar)
    pulse_len = int(0.28 * sample_rate)
    p_step_low = 64.0 * lut_scale
    p_dec = 12.0 / sample_rate
    for b in range(0, int(_THEME_TOTAL_BEATS), 2):
        s_idx = int(b * _THEME_BEAT * sample_rate)
        for i in range(min(pulse_len, total_samples - s_idx)):
            env = min(1.0, i / 120.0) * math.exp(-i * p_dec)
            mix[s_idx + i] += lut[int(i * p_step_low) & mask] * env * 0.065

    # 5. Delicate starlight celesta sparkle chimes on phrase peaks
    for midi_note, beat_pos in [(78, 0.0), (81, 16.0), (86, 32.0), (81, 48.0), (74, 60.0)]:
        s_idx = int(beat_pos * _THEME_BEAT * sample_rate)
        clen = min(total_samples - s_idx, int(2.6 * sample_rate))
        cstep = midi_to_freq(midi_note) * lut_scale
        catt = max(1, int(0.008 * sample_rate))
        cdec = 1.75 / sample_rate
        for i in range(clen):
            env = (i / catt if i < catt else 1.0) * math.exp(-i * cdec)
            ph = int(i * cstep) & mask
            mix[s_idx + i] += (0.8 * lut[ph] + 0.2 * lut[(ph * 2) & mask]) * env * 0.068

    # 6. Soft normalize + seamless fade edges so looping is click-free
    peak = max(0.01, max(abs(x) for x in mix))
    norm = 0.88 / peak
    fade_n = min(int(0.08 * sample_rate), total_samples // 10)
    pcm = array.array("h", [0] * total_samples)
    for i in range(total_samples):
        env = 1.0
        if i < fade_n:
            env = i / fade_n
        elif i >= total_samples - fade_n:
            env = (total_samples - 1 - i) / fade_n
        v = int(mix[i] * norm * env * 32767)
        pcm[i] = -32767 if v < -32767 else (32767 if v > 32767 else v)

    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(pcm.tobytes())
    return buf.getvalue()


class SoundEngine:
    """Synthesizes gentle fireworks & heartfelt Mohanam Piano+Flute background music."""

    def __init__(self):
        self.enabled = False
        self.muted = False
        self.music_enabled = True
        self.sounds = {}
        self.song_sound = None
        self.music_channel = None
        self.music_playing = False
        self.using_custom_file = False
        self.song_label = "No song loaded (press B for Munbe Vaa)"
        self._pending_wav = None

        try:
            if not pygame.mixer.get_init():
                pygame.mixer.init(frequency=22050, size=-16, channels=2, buffer=512)
            pygame.mixer.set_num_channels(24)
            pygame.mixer.set_reserved(1)
            self._build_sfx()
            self.enabled = True
            self._init_music()
        except Exception:
            self.enabled = False

    def _to_sound(self, samples, sample_rate=22050, volume=0.4):
        buf = io.BytesIO()
        with wave.open(buf, "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sample_rate)
            arr = array.array("h", (clamp(int(s * 32767), -32767, 32767) for s in samples))
            wf.writeframes(arr.tobytes())
        buf.seek(0)
        snd = pygame.mixer.Sound(file=buf)
        snd.set_volume(volume)
        return snd

    def _build_sfx(self):
        sr = 22050
        rng = random.Random(2027)

        # Countdown chimes (soft D major rising bells)
        for idx, freq in enumerate((587.33, 659.25, 739.99)):
            dur = 0.48
            n = int(sr * dur)
            samples = [
                (0.68 * math.sin(math.tau * freq * (i / sr))
                 + 0.22 * math.sin(math.tau * freq * 2.0 * (i / sr)) * math.exp(-(i / sr) * 4.0)
                 + 0.10 * math.sin(math.tau * freq * 3.0 * (i / sr)) * math.exp(-(i / sr) * 9.0))
                * math.exp(-(i / sr) * 6.0) * min(1.0, (i / sr) / 0.01) * 0.65
                for i in range(n)
            ]
            self.sounds[f"tick_{idx}"] = self._to_sound(samples, sr, volume=0.34)

        # Soft rocket whoosh
        dur = 0.34
        n = int(sr * dur)
        lp = 0.0
        samples = []
        for i in range(n):
            t = i / sr
            p = t / dur
            env = math.sin(math.pi * p) * (1.0 - p * 0.4)
            noise = rng.uniform(-1, 1)
            lp += (0.10 + 0.20 * p) * (noise - lp)
            tone = 0.16 * math.sin(math.tau * (240 + 540 * p) * t)
            samples.append((lp * 0.85 + tone) * env * 0.38)
        self.sounds["launch"] = self._to_sound(samples, sr, volume=0.14)

        # Deep firework booms (softened to sit gracefully behind heartfelt music)
        for variant, (base_f, decay) in enumerate([(86, 3.3), (108, 3.9)]):
            dur = 0.90
            n = int(sr * dur)
            lp = 0.0
            samples = []
            for i in range(n):
                t = i / sr
                pf = base_f * (1.0 - 0.55 * min(1.0, t * 4.0))
                punch = math.sin(math.tau * pf * t) * math.exp(-t * 7.2)
                noise = rng.uniform(-1, 1)
                lp += (0.26 * math.exp(-t * 2.5) + 0.03) * (noise - lp)
                roar = lp * math.exp(-t * decay)
                crackle = (rng.uniform(-1, 1) * 0.30 if t > 0.16 and rng.random() < 0.035 else 0.0)
                env = min(1.0, t / 0.006)
                samples.append((punch * 0.62 + roar * 1.05 + crackle) * env * 0.55)
            self.sounds[f"boom_{variant}"] = self._to_sound(samples, sr, volume=0.22)

        # Soft crackle sparkle
        dur = 0.26
        n = int(sr * dur)
        samples = [
            rng.uniform(-1, 1) * math.exp(-(i / sr) * 15.0) * min(1.0, (i / sr) / 0.003) * 0.38
            for i in range(n)
        ]
        self.sounds["crackle"] = self._to_sound(samples, sr, volume=0.11)

        # Gentle D major 9 reveal chord
        dur = 2.4
        n = int(sr * dur)
        chord = [293.66, 369.99, 440.00, 554.37, 659.25, 739.99]
        samples = []
        for i in range(n):
            t = i / sr
            env = min(1.0, t / 0.14) * math.exp(-t * 1.05)
            s = sum(
                math.sin(math.tau * freq * (t - k * 0.06)) * math.exp(-(t - k * 0.06) * 0.6)
                for k, freq in enumerate(chord) if t >= k * 0.06
            )
            samples.append((s / len(chord)) * env * 0.78)
        self.sounds["fanfare"] = self._to_sound(samples, sr, volume=0.30)

    def _find_startup_song(self):
        script_dir = os.path.dirname(os.path.abspath(__file__))
        # First check exact preferred filenames (Munbe Vaa first)
        for fname in CUSTOM_SONG_FILES:
            fpath = os.path.join(script_dir, fname)
            if os.path.isfile(fpath):
                return fpath
        # Next check any audio file containing "munbe" in its name
        try:
            audio_files = [
                f for f in sorted(os.listdir(script_dir))
                if f.lower().endswith((".mp3", ".ogg", ".wav")) and os.path.isfile(os.path.join(script_dir, f))
            ]
            for fname in audio_files:
                if "munbe" in fname.lower():
                    return os.path.join(script_dir, fname)
            if audio_files:
                return os.path.join(script_dir, audio_files[0])
        except Exception:
            pass
        return None

    def load_song_file(self, fpath):
        """Loads and loops any chosen MP3/OGG/WAV track seamlessly."""
        if not self.enabled or not fpath or not os.path.isfile(fpath):
            return False
        try:
            if self.music_channel is not None:
                self.music_channel.stop()
            pygame.mixer.music.load(fpath)
            pygame.mixer.music.set_volume(self._target_vol())
            pygame.mixer.music.play(loops=-1, fade_ms=900)
            self.using_custom_file = True
            self.music_enabled = True
            self.music_playing = True
            stem = os.path.splitext(os.path.basename(fpath))[0]
            self.song_label = (stem[:26] + "...") if len(stem) > 29 else stem
            return True
        except Exception:
            return False

    def browse_and_load_song(self):
        """Opens a native file picker so the user can choose any Tamil movie MP3."""
        try:
            import tkinter as tk
            from tkinter import filedialog
            root = tk.Tk()
            root.withdraw()
            root.attributes("-topmost", True)
            chosen = filedialog.askopenfilename(
                title="Choose your Tamil feeling song (MP3 / OGG / WAV)",
                filetypes=[("Audio Files", "*.mp3 *.ogg *.wav"), ("All Files", "*.*")],
            )
            root.destroy()
        except Exception:
            return None
        if not chosen:
            return ""
        return self.song_label if self.load_song_file(chosen) else None

    def _init_music(self):
        # Play Munbe Vaa (or any placed MP3/OGG/WAV); no built-in fallback song.
        found = self._find_startup_song()
        if found:
            self.load_song_file(found)

    def poll_music_ready(self):
        if not self.enabled or self.using_custom_file or self.song_sound is not None:
            return
        if self._pending_wav is not None:
            try:
                self.song_sound = pygame.mixer.Sound(file=io.BytesIO(self._pending_wav))
                self.song_sound.set_volume(self._target_vol())
                self.music_channel = pygame.mixer.Channel(0)
                self.music_channel.play(self.song_sound, loops=-1, fade_ms=1100)
                self.music_channel.set_volume(self._target_vol())
                self.music_playing = True
            except Exception:
                self.song_sound = None
            self._pending_wav = None

    def _target_vol(self):
        return MUSIC_VOLUME if (self.music_enabled and not self.muted) else 0.0

    def apply_volume(self):
        vol = self._target_vol()
        if not self.enabled:
            return
        if self.using_custom_file:
            pygame.mixer.music.set_volume(vol)
        elif self.music_channel is not None:
            self.music_channel.set_volume(vol)

    def set_paused(self, paused):
        if not self.enabled or not self.music_playing:
            return
        if self.using_custom_file:
            pygame.mixer.music.pause() if paused else pygame.mixer.music.unpause()
        elif self.music_channel is not None:
            self.music_channel.pause() if paused else self.music_channel.unpause()

    def play(self, name, volume_mult=1.0):
        if not self.enabled or self.muted:
            return
        snd = self.sounds.get(name)
        if snd is None:
            return
        ch = snd.play()
        if ch is not None and volume_mult != 1.0:
            ch.set_volume(max(0.0, min(1.0, snd.get_volume() * volume_mult)))

    def toggle_mute(self):
        self.muted = not self.muted
        self.apply_volume()
        return self.muted

    def toggle_music(self):
        self.music_enabled = not self.music_enabled
        self.apply_volume()
        return self.music_enabled


# ========================== CACHED GLOW TEXT ===============================
class GlowTextCache:
    """Renders and caches neon glow text once so 60 FPS stays effortless."""

    def __init__(self):
        self._cache = {}

    def get(self, text, font, color, glow_color, glow_radius=10, pad=24):
        key = (text, id(font), color, glow_color, glow_radius)
        surf = self._cache.get(key)
        if surf is not None:
            return surf

        base = font.render(text, True, color)
        glow = font.render(text, True, glow_color)
        w, h = base.get_size()
        surf = pygame.Surface((w + pad * 2, h + pad * 2), pygame.SRCALPHA)
        cx, cy = pad, pad

        rings = [
            (glow_radius, 18),
            (int(glow_radius * 0.65), 28),
            (int(glow_radius * 0.35), 48),
            (max(1, int(glow_radius * 0.16)), 75),
        ]
        for r, alpha in rings:
            if r <= 0:
                continue
            layer = glow.copy()
            layer.set_alpha(alpha)
            steps = 8 if r >= 4 else 4
            for i in range(steps):
                ang = math.tau * i / steps
                ox = int(round(math.cos(ang) * r))
                oy = int(round(math.sin(ang) * r))
                surf.blit(layer, (cx + ox, cy + oy))

        surf.blit(base, (cx, cy))
        self._cache[key] = surf
        return surf

    def get_mask(self, text, font):
        key = ("__mask__", text, id(font))
        surf = self._cache.get(key)
        if surf is None:
            surf = font.render(text, True, (255, 255, 255)).convert_alpha()
            self._cache[key] = surf
        return surf

    def blit_glow(self, target, text, font, center, color, glow_color,
                  alpha=255, scale=1.0, glow_radius=10):
        surf = self.get(text, font, color, glow_color, glow_radius)
        if scale != 1.0:
            nw = max(1, int(surf.get_width() * scale))
            nh = max(1, int(surf.get_height() * scale))
            surf = pygame.transform.smoothscale(surf, (nw, nh))
        if alpha < 255:
            surf = surf.copy()
            surf.set_alpha(clamp(int(alpha)))
        target.blit(surf, surf.get_rect(center=center))


# ========================= BACKGROUND & ATMOSPHERE =========================
def build_sky_background():
    bg = pygame.Surface((WIDTH, HEIGHT))
    mid_y = int(HORIZON_Y * 0.62)
    for y in range(HORIZON_Y + 1):
        if y < mid_y:
            f = y / max(1, mid_y)
            c = mix_color(SKY_TOP, SKY_MID, f)
        else:
            f = (y - mid_y) / max(1, HORIZON_Y - mid_y)
            c = mix_color(SKY_MID, SKY_BOT, f)
        pygame.draw.line(bg, c, (0, y), (WIDTH, y))

    haze = pygame.Surface((WIDTH, 150), pygame.SRCALPHA)
    for y in range(150):
        f = y / 150.0
        a = int((f ** 2.2) * 62)
        col = (195, 110, 145, a) if f < 0.72 else (255, 165, 110, a)
        pygame.draw.line(haze, col, (0, y), (WIDTH, y))
    bg.blit(haze, (0, HORIZON_Y - 150))

    moon_x, moon_y = int(WIDTH * 0.87), 96
    glow = pygame.Surface((WIDTH, HORIZON_Y), pygame.SRCALPHA)
    for r, a in [(180, 6), (120, 10), (78, 15), (44, 22)]:
        pygame.draw.circle(glow, (180, 200, 255, a), (moon_x, moon_y), r)
    for r, a in [(290, 5), (210, 8), (135, 10)]:
        pygame.draw.circle(glow, (115, 78, 200, a), (WIDTH // 2, 160), r)
    bg.blit(glow, (0, 0))

    moon_clean = pygame.Surface((80, 80), pygame.SRCALPHA)
    pygame.draw.circle(moon_clean, (252, 246, 226, 240), (40, 40), 22)
    cut = pygame.Surface((80, 80), pygame.SRCALPHA)
    pygame.draw.circle(cut, (255, 255, 255, 255), (49, 34), 19)
    moon_clean.blit(cut, (0, 0), special_flags=pygame.BLEND_RGBA_SUB)
    bg.blit(moon_clean, (moon_x - 40, moon_y - 40))

    for y in range(HORIZON_Y, HEIGHT):
        f = (y - HORIZON_Y) / max(1, HEIGHT - HORIZON_Y)
        c = mix_color((14, 16, 44), (3, 5, 16), f)
        pygame.draw.line(bg, c, (0, y), (WIDTH, y))
    return bg


def build_stars():
    rng = random.Random(42)
    tints = [(255, 255, 255), (210, 228, 255), (255, 236, 200), (225, 205, 255)]
    out = []
    for _ in range(210):
        x = rng.randrange(WIDTH)
        y = int((rng.random() ** 1.15) * (HORIZON_Y - 50))
        size = rng.uniform(0.7, 2.3)
        out.append((x, y, size, rng.uniform(0, math.tau), rng.uniform(1.6, 3.8), rng.choice(tints), size > 1.85 and rng.random() < 0.45))
    return out


def build_city_layers():
    rng = random.Random(2027)
    far = []
    x = -12
    while x < WIDTH + 12:
        bw = rng.randint(44, 96)
        bh = rng.randint(85, 205)
        far.append((x, bw, bh, rng.random() < 0.28, rng.uniform(0, math.tau)))
        x += bw + rng.randint(-6, 12)

    near = []
    x = -6
    win_colors = [(255, 220, 132), (255, 198, 108), (140, 222, 255), (255, 162, 208), (215, 235, 255)]
    while x < WIDTH + 6:
        bw = rng.randint(40, 88)
        bh = rng.randint(52, 154)
        roof_style = rng.choice(["flat", "flat", "step", "antenna", "slope"])
        windows = []
        for wy in range(16, bh - 14, 15):
            if rng.random() < 0.72:
                for wx in range(8, bw - 10, 13):
                    if rng.random() < 0.46:
                        windows.append((wx, wy, rng.choice(win_colors), rng.uniform(0, math.tau)))
        near.append((x, bw, bh, roof_style, windows))
        x += bw + rng.randint(2, 8)
    return far, near


def draw_aurora(surface, elapsed):
    aw, ah = 140, 56
    buf = pygame.Surface((aw, ah), pygame.SRCALPHA)
    for band in range(3):
        base_y = 14 + band * 11
        color = [(60, 220, 255), (175, 95, 255), (255, 95, 175)][band]
        for x in range(0, aw, 2):
            wave = math.sin(x * 0.08 + elapsed * (0.38 + band * 0.12) + band * 1.9) * 6 + math.cos(x * 0.15 - elapsed * 0.25 + band) * 3
            yy = int(base_y + wave)
            alpha = int(14 + 9 * math.sin(x * 0.11 + elapsed * 0.7 + band))
            pygame.draw.line(buf, (*color, max(4, alpha)), (x, max(0, yy - 8)), (x, min(ah - 1, yy + 10)), 2)
    surface.blit(pygame.transform.smoothscale(buf, (WIDTH, int(HORIZON_Y * 0.62))), (0, 0))


class ShootingStar:
    def __init__(self):
        self.x = random.uniform(WIDTH * 0.12, WIDTH * 0.98)
        self.y = random.uniform(18, 170)
        angle = random.uniform(math.pi * 0.68, math.pi * 0.86)
        speed = random.uniform(520, 820)
        self.vx = math.cos(angle) * speed
        self.vy = abs(math.sin(angle) * speed) + 80
        self.life = random.uniform(0.55, 1.05)
        self.age = 0.0
        self.tail_len = random.uniform(75, 145)
        self.color = random.choice([(220, 240, 255), (255, 242, 200), (195, 225, 255)])

    def update(self, dt):
        self.x += self.vx * dt
        self.y += self.vy * dt
        self.age += dt
        return self.age < self.life and -160 < self.x < WIDTH + 160 and self.y < HORIZON_Y - 30

    def draw(self, surface):
        fade = math.sin(min(1.0, self.age / self.life) * math.pi)
        mag = math.hypot(self.vx, self.vy) or 1.0
        dx, dy = self.vx / mag, self.vy / mag
        for i in range(8):
            f0, f1 = i / 8, (i + 1) / 8
            col = scale_color(self.color, fade * (1.0 - f0) ** 1.35)
            pygame.draw.line(
                surface, col,
                (int(self.x - dx * self.tail_len * f0), int(self.y - dy * self.tail_len * f0)),
                (int(self.x - dx * self.tail_len * f1), int(self.y - dy * self.tail_len * f1)),
                max(1, int(3 * (1 - f0))),
            )
        pygame.draw.circle(surface, scale_color((255, 255, 255), fade), (int(self.x), int(self.y)), max(1, int(3 * fade)))


class SkyLantern:
    def __init__(self, random_y=False):
        self.reset(random_y=random_y)

    def reset(self, random_y=False):
        self.x = random.uniform(30, WIDTH - 30)
        self.y = random.uniform(120, HORIZON_Y - 20) if random_y else HORIZON_Y - random.uniform(4, 24)
        self.vy = random.uniform(-16, -7)
        self.drift_amp = random.uniform(8, 22)
        self.drift_freq = random.uniform(0.35, 0.9)
        self.phase = random.uniform(0, math.tau)
        self.radius = random.uniform(2.0, 4.4)
        self.color = random.choice([(255, 195, 105), (255, 155, 95), (255, 225, 145)])
        self.alpha = random.uniform(38, 92)

    def update(self, dt):
        self.y += self.vy * dt
        self.phase += self.drift_freq * dt
        if self.y < 30:
            self.reset(random_y=False)

    def draw(self, surface):
        px = self.x + math.sin(self.phase) * self.drift_amp
        height_fade = min(1.0, (self.y - 30) / 140.0) * min(1.0, (HORIZON_Y - self.y) / 60.0)
        a = int(self.alpha * height_fade)
        if a <= 3:
            return
        r = int(self.radius * 2.6)
        glow = pygame.Surface((r * 2, r * 2), pygame.SRCALPHA)
        pygame.draw.circle(glow, (*self.color, a // 3), (r, r), r)
        pygame.draw.circle(glow, (*self.color, a), (r, r), max(1, int(self.radius * 0.85)))
        surface.blit(glow, (int(px) - r, int(self.y) - r))


# ============================ FIREWORK ENGINE ==============================
class Shockwave:
    def __init__(self, x, y, color, max_radius=125, duration=0.52):
        self.x, self.y, self.color, self.max_radius, self.duration, self.age = x, y, color, max_radius, duration, 0.0

    def update(self, dt):
        self.age += dt
        return self.age < self.duration

    def draw(self, surface):
        f = self.age / self.duration
        radius = int(12 + self.max_radius * ease_out_cubic(f))
        pygame.draw.circle(surface, scale_color(self.color, ((1.0 - f) ** 1.5) * 0.72), (int(self.x), int(self.y)), radius, max(1, int(5 * (1.0 - f))))


class BurstFlash:
    def __init__(self, x, y, color, radius=135, duration=0.22):
        self.x, self.y, self.color, self.radius, self.duration, self.age = x, y, color, radius, duration, 0.0

    def update(self, dt):
        self.age += dt
        return self.age < self.duration

    def draw(self, surface):
        f = self.age / self.duration
        fade = (1.0 - f) ** 2.0
        r = int(self.radius * (0.45 + 0.55 * f))
        for mult, inten in [(1.0, 0.24), (0.55, 0.45), (0.22, 0.88)]:
            pygame.draw.circle(surface, scale_color(self.color if mult > 0.3 else (255, 255, 245), fade * inten), (int(self.x), int(self.y)), max(2, int(r * mult)))


class Particle:
    __slots__ = ("x", "y", "px", "py", "vx", "vy", "color", "tip_color", "life", "age", "size", "gravity", "drag", "twinkle", "crackle", "phase", "swirl")

    def __init__(self, x, y, vx, vy, color, life=1.6, size=3.0, gravity=105, drag=0.986, twinkle=False, crackle=False, tip_color=None, swirl=0.0):
        self.x = self.px = float(x)
        self.y = self.py = float(y)
        self.vx, self.vy = float(vx), float(vy)
        self.color, self.tip_color = color, tip_color
        self.life, self.age, self.size, self.gravity, self.drag = life, 0.0, size, gravity, drag
        self.twinkle, self.crackle, self.phase, self.swirl = twinkle, crackle, random.uniform(0, math.tau), swirl

    def update(self, dt, spawn_list):
        self.px, self.py = self.x, self.y
        if self.swirl != 0.0:
            ca, sa = math.cos(self.swirl * dt), math.sin(self.swirl * dt)
            self.vx, self.vy = self.vx * ca - self.vy * sa, self.vx * sa + self.vy * ca
        d = self.drag ** (dt * 60.0)
        self.vx *= d
        self.vy = self.vy * d + self.gravity * dt
        self.x += self.vx * dt
        self.y += self.vy * dt
        self.age += dt
        if self.crackle and self.age >= self.life * 0.72:
            self.crackle = False
            for _ in range(4):
                ang, spd = random.uniform(0, math.tau), random.uniform(35, 95)
                spawn_list.append(Particle(self.x, self.y, math.cos(ang) * spd, math.sin(ang) * spd, (255, 245, 200), life=random.uniform(0.22, 0.42), size=2.0, gravity=130, drag=0.94, twinkle=True))
            return "crackle" if (self.age < self.life and self.y < HORIZON_Y + 12) else False
        return self.age < self.life and self.y < HORIZON_Y + 12

    def draw(self, trail_surf, spark_surf, elapsed):
        progress = self.age / self.life
        fade = max(0.0, 1.0 - progress)
        if self.twinkle and progress > 0.35:
            fade *= 0.25 + 0.75 * abs(math.sin(elapsed * 22.0 + self.phase))
        col = self.color if self.tip_color is None else mix_color(self.color, self.tip_color, progress)
        pygame.draw.line(trail_surf, scale_color(col, fade * 1.15), (int(self.px), int(self.py)), (int(self.x), int(self.y)), max(1, int(self.size * fade * 1.35)))
        pygame.draw.circle(spark_surf, scale_color(mix_color(col, (255, 255, 255), 0.55), fade), (int(self.x), int(self.y)), max(1, int(self.size * (0.45 + 0.55 * fade))))


class Confetti:
    def __init__(self, x, y, palette):
        self.x, self.y = float(x), float(y)
        self.vx, self.vy = random.uniform(-110, 110), random.uniform(-160, 20)
        self.color = random.choice(palette)
        self.size, self.angle, self.spin = random.uniform(3.5, 6.5), random.uniform(0, math.tau), random.uniform(-7, 7)
        self.sway_phase, self.life, self.age = random.uniform(0, math.tau), random.uniform(3.2, 5.8), 0.0

    def update(self, dt):
        self.age += dt
        self.vy = min(95.0, self.vy + 88 * dt)
        self.vx *= 0.985 ** (dt * 60.0)
        self.x += (self.vx + math.sin(self.age * 3.8 + self.sway_phase) * 32) * dt
        self.y += self.vy * dt
        self.angle += self.spin * dt
        return self.age < self.life and self.y < HORIZON_Y + 6

    def draw(self, surface):
        fade = max(0.0, min(1.0, (1.0 - self.age / self.life) * 2.2))
        w, h = max(2, int(self.size * (0.3 + 0.7 * abs(math.cos(self.angle))))), max(2, int(self.size * 0.55))
        pygame.draw.rect(surface, scale_color(self.color, fade), (int(self.x) - w // 2, int(self.y) - h // 2, w, h))


class Rocket:
    def __init__(self, start_x, target_x, target_y, color, style=None, scale=1.0):
        self.x, self.y = float(start_x), float(HORIZON_Y)
        self.color, self.style, self.scale = color, style or random.choice(FIREWORK_STYLES), scale
        ft = random.uniform(0.68, 1.05)
        self.gravity = 240.0
        self.vx = (target_x - self.x) / ft
        self.vy = (target_y - self.y - 0.5 * self.gravity * ft * ft) / ft
        self.time_left, self.px, self.py, self.ember_timer = ft, self.x, self.y, 0.0

    def update(self, dt, particles):
        self.px, self.py = self.x, self.y
        self.vy += self.gravity * dt
        self.x += self.vx * dt
        self.y += self.vy * dt
        self.time_left -= dt
        self.ember_timer -= dt
        if self.ember_timer <= 0:
            self.ember_timer = 0.018
            particles.append(Particle(self.x + random.uniform(-2, 2), self.y + random.uniform(-1, 3), -self.vx * 0.12 + random.uniform(-22, 22), random.uniform(15, 65), (255, 225, 165), life=random.uniform(0.22, 0.45), size=random.uniform(1.6, 2.5), gravity=130, drag=0.95, twinkle=True))
        return self.time_left > 0 and self.vy < 45

    def draw(self, trail_surf, spark_surf):
        pygame.draw.line(trail_surf, scale_color(self.color, 0.9), (int(self.px), int(self.py)), (int(self.x), int(self.y)), 3)
        pygame.draw.circle(spark_surf, (255, 255, 240), (int(self.x), int(self.y)), 3)


def create_burst(x, y, color, palette, style="peony", scale=1.0):
    particles = []
    alt_color = random.choice([c for c in palette if c != color] or [color])
    white_gold = (255, 248, 220)

    if style == "ring":
        tilt, rot = random.uniform(0.38, 0.88), random.uniform(-0.55, 0.55)
        cr, sr = math.cos(rot), math.sin(rot)
        cnt = int(76 * scale)
        for i in range(cnt):
            a, spd = math.tau * i / cnt, 235 * scale * random.uniform(0.95, 1.05)
            lx, ly = math.cos(a) * spd, math.sin(a) * spd * tilt
            particles.append(Particle(x, y, lx * cr - ly * sr, lx * sr + ly * cr, color if i % 2 == 0 else alt_color, life=random.uniform(1.3, 1.9), size=3.2 * scale, gravity=82, drag=0.972, twinkle=True))
    elif style == "double_ring":
        for ring_i, (sb, cnt, col, sz) in enumerate([(130, int(44 * scale), alt_color, 2.8), (250, int(80 * scale), color, 3.3)]):
            for i in range(cnt):
                a, spd = math.tau * i / cnt, sb * scale * random.uniform(0.94, 1.06)
                particles.append(Particle(x, y, math.cos(a) * spd, math.sin(a) * spd, col, life=random.uniform(1.35, 2.05) + ring_i * 0.2, size=sz * scale, gravity=85, drag=0.972, twinkle=(ring_i == 1)))
    elif style == "heart":
        cnt = int(96 * scale)
        for i in range(cnt):
            t = math.tau * i / cnt
            hx = 16 * (math.sin(t) ** 3)
            hy = -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
            spd = 13.8 * scale * random.uniform(0.94, 1.06)
            col = mix_color(color, (255, 120, 175), 0.35) if i % 5 != 0 else white_gold
            particles.append(Particle(x, y, hx * spd, hy * spd, col, life=random.uniform(1.6, 2.2), size=3.4 * scale, gravity=58, drag=0.973, twinkle=True))
    elif style == "star":
        cnt, rot = int(110 * scale), random.uniform(0, math.tau)
        for i in range(cnt):
            a = math.tau * i / cnt
            sector = abs(((a * 5 / math.tau) % 1.0) - 0.5) * 2.0
            spd = 270 * scale * (0.44 + 0.56 * (1.0 - sector) ** 1.35) * random.uniform(0.93, 1.05)
            particles.append(Particle(x, y, math.cos(a + rot) * spd, math.sin(a + rot) * spd, white_gold if sector < 0.14 else color, life=random.uniform(1.4, 2.05), size=3.3 * scale, gravity=78, drag=0.973, twinkle=True))
    elif style == "willow":
        gold = random.choice([(255, 214, 108), (255, 232, 165), color])
        for _ in range(int(95 * scale)):
            a, spd = random.uniform(0, math.tau), random.uniform(60, 225) * scale
            particles.append(Particle(x, y, math.cos(a) * spd, math.sin(a) * spd, gold, tip_color=(255, 138, 60), life=random.uniform(2.1, 3.1), size=2.9 * scale, gravity=118, drag=0.968, twinkle=True))
    elif style == "chrysanthemum":
        cnt = int(130 * scale)
        for i in range(cnt):
            a = math.tau * i / cnt + random.uniform(-0.02, 0.02)
            layer = 1.0 if i % 2 == 0 else 0.62
            spd = 265 * scale * layer * random.uniform(0.92, 1.06)
            particles.append(Particle(x, y, math.cos(a) * spd, math.sin(a) * spd, color if layer > 0.8 else alt_color, tip_color=white_gold, life=random.uniform(1.55, 2.25), size=3.1 * scale, gravity=88, drag=0.974))
    elif style == "palm":
        for fi in range(7):
            ba = math.tau * fi / 7 + random.uniform(-0.18, 0.18)
            for k in range(14):
                t = k / 13.0
                spd, ang = (110 + 185 * t) * scale, ba + random.uniform(-0.06, 0.06)
                particles.append(Particle(x, y, math.cos(ang) * spd, math.sin(ang) * spd, mix_color(white_gold, color, t), life=random.uniform(1.5, 2.25), size=(2.2 + 1.8 * t) * scale, gravity=122, drag=0.972, twinkle=(k > 9)))
    elif style == "crackle":
        for _ in range(int(68 * scale)):
            a, spd = random.uniform(0, math.tau), random.uniform(100, 260) * scale
            particles.append(Particle(x, y, math.cos(a) * spd, math.sin(a) * spd, color, life=random.uniform(1.0, 1.55), size=3.3 * scale, gravity=96, drag=0.971, crackle=True))
    elif style == "spiral":
        pa, sd = int(24 * scale), random.choice([-1.8, 1.8])
        for arm in range(4):
            base = math.tau * arm / 4
            for k in range(pa):
                t = (k + 1) / pa
                spd, ang = (65 + 225 * t) * scale, base + t * 0.65
                particles.append(Particle(x, y, math.cos(ang) * spd, math.sin(ang) * spd, mix_color(color, alt_color, t), life=random.uniform(1.4, 2.0), size=3.0 * scale, gravity=64, drag=0.975, swirl=sd, twinkle=True))
    else:
        for _ in range(int(108 * scale)):
            a, spd = random.uniform(0, math.tau), (random.random() ** 0.42) * 265 * scale
            col = color if random.random() < 0.78 else (alt_color if random.random() < 0.6 else white_gold)
            particles.append(Particle(x, y, math.cos(a) * spd, math.sin(a) * spd, col, life=random.uniform(1.25, 2.15), size=random.uniform(2.2, 4.0) * scale, gravity=96, drag=0.973, twinkle=random.random() < 0.45))

    return particles, Shockwave(x, y, color, int(130 * scale), 0.52), BurstFlash(x, y, color, int(135 * scale), 0.22)


# ======================= CITY & WATER REFLECTIONS ==========================
def draw_city(surface, far_city, near_city, elapsed, rim_color, rim_strength):
    far_col = mix_color((14, 15, 38), rim_color, min(0.18, rim_strength * 0.25))
    for bx, bw, bh, spire, phase in far_city:
        pygame.draw.rect(surface, far_col, (bx, HORIZON_Y - bh, bw, bh))
        if spire:
            sx, sy = bx + bw // 2, HORIZON_Y - bh - 34
            pygame.draw.line(surface, far_col, (sx, HORIZON_Y - bh), (sx, sy), 2)
            b = 0.25 + 0.75 * max(0.0, math.sin(elapsed * 2.6 + phase))
            if b > 0.62:
                pygame.draw.circle(surface, (255, int(70 * b), int(70 * b)), (sx, sy), 2)

    active_rim = mix_color((52, 54, 96), rim_color, min(0.88, rim_strength * 1.1))
    b_col = (7, 9, 24)
    for bx, bw, bh, roof_style, windows in near_city:
        top_y = HORIZON_Y - bh
        pygame.draw.rect(surface, b_col, (bx, top_y, bw, bh))
        if roof_style == "step":
            sw = int(bw * 0.6)
            sx = bx + (bw - sw) // 2
            pygame.draw.rect(surface, b_col, (sx, top_y - 16, sw, 16))
            pygame.draw.line(surface, active_rim, (sx, top_y - 16), (sx + sw, top_y - 16), 2)
        elif roof_style == "antenna":
            ax = bx + bw // 2
            pygame.draw.line(surface, active_rim, (ax, top_y), (ax, top_y - 36), 2)
            if math.sin(elapsed * 3.4 + bx) > 0.35:
                pygame.draw.circle(surface, (255, 78, 88), (ax, top_y - 36), 2)
        elif roof_style == "slope":
            pygame.draw.polygon(surface, b_col, [(bx, top_y), (bx + bw, top_y), (bx + bw, top_y - 18)])
            pygame.draw.line(surface, active_rim, (bx, top_y), (bx + bw, top_y - 18), 2)
        pygame.draw.line(surface, active_rim, (bx, top_y), (bx + bw, top_y), 1)
        pygame.draw.line(surface, mix_color((16, 18, 42), active_rim, 0.35), (bx, top_y), (bx, HORIZON_Y), 1)
        for wx, wy, wc, phase in windows:
            pygame.draw.rect(surface, scale_color(wc, 0.72 + 0.28 * math.sin(elapsed * 1.9 + phase)), (bx + wx, top_y + wy, 5, 7))


def draw_water_reflections(surface, elapsed, rim_color, rim_strength):
    water_h = HEIGHT - HORIZON_Y
    src_y = 45
    flipped = pygame.transform.flip(surface.subsurface((0, src_y, WIDTH, HORIZON_Y - src_y)), False, True)
    flipped = pygame.transform.smoothscale(flipped, (WIDTH, water_h))
    soft = pygame.transform.smoothscale(flipped, (WIDTH // 2, max(1, water_h // 2)))
    soft = pygame.transform.smoothscale(soft, (WIDTH, water_h))

    tint = pygame.Surface((WIDTH, water_h), pygame.SRCALPHA)
    tint.fill((6, 10, 30, 145))
    soft.blit(tint, (0, 0))

    for sy in range(0, water_h, 4):
        amp = 2.0 + (sy / max(1, water_h)) * 12.0
        shift = int(math.sin(sy * 0.14 - elapsed * 3.8) * amp + math.cos(sy * 0.06 + elapsed * 2.1) * (amp * 0.45))
        sh = min(4, water_h - sy)
        surface.blit(soft, (shift, HORIZON_Y + sy), (0, sy, WIDTH, sh))
        if shift > 0:
            surface.blit(soft, (0, HORIZON_Y + sy), (WIDTH - shift, sy, shift, sh))
        elif shift < 0:
            surface.blit(soft, (WIDTH + shift, HORIZON_Y + sy), (0, sy, -shift, sh))

    depth_fade = pygame.Surface((WIDTH, water_h), pygame.SRCALPHA)
    for y in range(0, water_h, 2):
        pygame.draw.line(depth_fade, (3, 5, 18, int(((y / max(1, water_h)) ** 1.35) * 145)), (0, y), (WIDTH, y), 2)
    surface.blit(depth_fade, (0, HORIZON_Y))

    shimmer = pygame.Surface((WIDTH, water_h), pygame.SRCALPHA)
    base_col = mix_color((255, 200, 128), rim_color, min(0.65, rim_strength))
    for i in range(40):
        yy = 6 + int((i / 40.0) ** 1.15 * (water_h - 14))
        ww = int((22 + (i * 37) % 105) * (1.0 - (i / 52.0)))
        xx = int((i * 113 + math.sin(elapsed * 1.55 + i * 0.9) * 58) % WIDTH)
        alpha = max(10, int((76 - i * 1.6) * (0.65 + 0.35 * math.sin(elapsed * 3.0 + i))))
        pygame.draw.line(shimmer, (*base_col, alpha), (xx, yy), (min(WIDTH, xx + ww), yy), 1)

    moon_x = int(WIDTH * 0.87)
    for y in range(8, water_h - 18, 6):
        f = y / water_h
        w = int(12 + f * 38 + 8 * math.sin(elapsed * 3.4 + y * 0.2))
        ox = int(math.sin(elapsed * 2.8 + y * 0.14) * (4 + f * 10))
        pygame.draw.line(shimmer, (235, 240, 255, int((1.0 - f) * 58)), (moon_x - w + ox, y), (moon_x + w + ox, y), 2)

    surface.blit(shimmer, (0, HORIZON_Y))
    pygame.draw.line(surface, mix_color((255, 192, 130), rim_color, min(0.6, rim_strength)), (0, HORIZON_Y), (WIDTH, HORIZON_Y), 2)


# ===================== HEARTFELT ANIMATED LETTER ===========================
def _draw_mini_heart(surface, cx, cy, size, color):
    r = max(2, int(size * 0.36))
    pygame.draw.circle(surface, color, (int(cx - r * 0.85), int(cy - r * 0.45)), r)
    pygame.draw.circle(surface, color, (int(cx + r * 0.85), int(cy - r * 0.45)), r)
    pygame.draw.polygon(surface, color, [
        (int(cx - r * 1.75), int(cy - r * 0.15)),
        (int(cx + r * 1.75), int(cy - r * 0.15)),
        (int(cx), int(cy + size * 0.82)),
    ])


def _draw_wax_seal(surface, cx, cy, radius, pulse=0.0):
    # Soft outer golden glow
    glow = pygame.Surface((radius * 4, radius * 4), pygame.SRCALPHA)
    pygame.draw.circle(glow, (255, 160, 180, int(45 + 30 * pulse)), (radius * 2, radius * 2), int(radius * 1.8))
    surface.blit(glow, (int(cx) - radius * 2, int(cy) - radius * 2))
    # Irregular wax rim + raised inner ring
    pygame.draw.circle(surface, (148, 36, 62), (int(cx), int(cy)), radius + 2)
    pygame.draw.circle(surface, (192, 54, 86), (int(cx), int(cy)), radius)
    pygame.draw.circle(surface, (232, 118, 142), (int(cx), int(cy)), radius - 5, 2)
    _draw_mini_heart(surface, cx, cy - 1, int(radius * 0.65), (255, 232, 224))


class LetterCard:
    """Animated Envelope -> Wax Seal -> Unfolding Parchment Letter (English only)."""

    OPEN_RECT = pygame.Rect(102, 226, WIDTH - 204, 392)
    MIN_RECT = pygame.Rect(WIDTH - 134, HEIGHT - 144, 108, 72)

    def __init__(self, fonts):
        self.font_header = fonts["header"]
        self.font_en = fonts["en"]
        self.font_badge = fonts["badge"]

        self.is_open = True
        self.anim = 0.0     # 0.0 = folded/hidden, 1.0 = fully unfolded letter
        self.typing_time = 0.0
        self._wrapped_cache = {}
        self._paper_cache = {}

    def reset(self):
        self.is_open = True
        self.anim = 0.0
        self.typing_time = 0.0

    def toggle_open(self):
        self.is_open = not self.is_open
        if self.is_open:
            self.typing_time = 0.0
        return self.is_open

    def hit_minimized_envelope(self, pos):
        return (not self.is_open) and self.MIN_RECT.inflate(16, 16).collidepoint(pos)

    def hit_close_button(self, pos):
        if not self.is_open or self.anim < 0.85:
            return False
        btn = pygame.Rect(self.OPEN_RECT.right - 44, self.OPEN_RECT.top + 12, 30, 30)
        return btn.collidepoint(pos)

    def update(self, dt, active):
        if not active:
            return
        if self.is_open:
            self.anim = min(1.0, self.anim + dt * 0.48)
            if self.anim >= 0.78:
                self.typing_time += dt
        else:
            self.anim = max(0.0, self.anim - dt * 1.45)

    def _get_paper_surface(self, w, h):
        key = (w, h)
        surf = self._paper_cache.get(key)
        if surf is not None:
            return surf

        surf = pygame.Surface((w, h), pygame.SRCALPHA)
        rect = surf.get_rect()

        # Soft outer shadow halo
        shadow = pygame.Surface((w, h), pygame.SRCALPHA)
        pygame.draw.rect(shadow, (255, 224, 185, 24), rect, border_radius=20)
        surf.blit(shadow, (0, 0))

        # Warm luxury cream-to-blush parchment gradient
        inner = rect.inflate(-8, -8)
        paper_body = pygame.Surface(inner.size, pygame.SRCALPHA)
        iw, ih = inner.size
        for y in range(ih):
            f = y / max(1, ih - 1)
            col = mix_color((255, 251, 243), (247, 232, 218), f)
            pygame.draw.line(paper_body, (*col, 244), (0, y), (iw, y))

        # Mask rounded corners cleanly
        mask = pygame.Surface(inner.size, pygame.SRCALPHA)
        pygame.draw.rect(mask, (255, 255, 255, 255), mask.get_rect(), border_radius=16)
        paper_body.blit(mask, (0, 0), special_flags=pygame.BLEND_RGBA_MULT)
        surf.blit(paper_body, inner.topleft)

        # Delicate stationery ruled lines inside the letter body
        for ly in range(96, h - 42, 30):
            pygame.draw.line(surf, (214, 188, 174, 65), (52, ly), (w - 52, ly), 1)

        # Double rose-gold & champagne stationery borders
        pygame.draw.rect(surf, (198, 134, 112, 210), inner, 2, border_radius=16)
        pygame.draw.rect(surf, (226, 176, 128, 155), inner.inflate(-14, -14), 1, border_radius=11)

        # Tiny ornate diamond flourishes at the four inner corners
        for fx, fy in [(26, 26), (w - 26, 26), (26, h - 26), (w - 26, h - 26)]:
            pts = [(fx, fy - 6), (fx + 6, fy), (fx, fy + 6), (fx - 6, fy)]
            pygame.draw.polygon(surf, (210, 148, 122, 185), pts)

        self._paper_cache[key] = surf
        return surf

    def _build_wrapped_entries(self, max_w):
        if max_w in self._wrapped_cache:
            return self._wrapped_cache[max_w]
        entries = [wrap_text(line, self.font_en, max_w) for line in MESSAGE_LINES]
        self._wrapped_cache[max_w] = entries
        return entries

    def _draw_envelope(self, surface, rect, flap_open, alpha, pulse):
        """Draws a warm cream & rose-gold envelope with animated folding flap."""
        env = pygame.Surface((rect.width + 40, rect.height + 160), pygame.SRCALPHA)
        ox, oy = 20, 140
        ew, eh = rect.width, rect.height

        # Back shadow glow
        pygame.draw.rect(env, (255, 200, 165, int(36 * alpha)), (ox - 6, oy - 4, ew + 12, eh + 12), border_radius=14)
        # Envelope body interior (warm darker rose inside when flap opens)
        pygame.draw.rect(env, (218, 186, 172, int(248 * alpha)), (ox, oy, ew, eh), border_radius=10)

        # If flap opening, draw inner cream letter peeking out inside!
        if flap_open > 0.15:
            peek = int(eh * 0.42 * min(1.0, (flap_open - 0.15) / 0.85))
            pygame.draw.rect(env, (255, 250, 240, int(245 * alpha)), (ox + 18, oy + 12 - peek // 2, ew - 36, eh - 20), border_radius=6)

        # Left, right & bottom envelope pocket folds
        cx, cy = ox + ew // 2, oy + eh // 2
        pygame.draw.polygon(env, (244, 224, 208, int(252 * alpha)), [(ox, oy), (cx, cy + 8), (ox, oy + eh)])
        pygame.draw.polygon(env, (240, 218, 202, int(252 * alpha)), [(ox + ew, oy), (cx, cy + 8), (ox + ew, oy + eh)])
        pygame.draw.polygon(env, (248, 232, 216, int(254 * alpha)), [(ox, oy + eh), (cx, cy - 2), (ox + ew, oy + eh)])
        pygame.draw.rect(env, (196, 134, 114, int(220 * alpha)), (ox, oy, ew, eh), 2, border_radius=10)

        # Animated top triangular flap (folds smoothly upward from closed -> open)
        apex_y = oy + int((eh * 0.56) * (1.0 - flap_open) - (eh * 0.52) * flap_open)
        flap_col = (252, 238, 224, int(252 * alpha)) if flap_open < 0.5 else (232, 204, 188, int(248 * alpha))
        pygame.draw.polygon(env, flap_col, [(ox + 2, oy + 2), (ox + ew - 2, oy + 2), (cx, apex_y)])
        pygame.draw.polygon(env, (196, 134, 114, int(205 * alpha)), [(ox + 2, oy + 2), (ox + ew - 2, oy + 2), (cx, apex_y)], 2)

        # Glowing wax seal fades gently once flap lifts open
        if flap_open < 0.62:
            seal_r = max(10, int(min(ew, eh) * 0.145))
            _draw_wax_seal(env, cx, int(oy + eh * 0.50 * (1.0 - flap_open * 0.5)), seal_r, pulse)

        surface.blit(env, (rect.x - ox, rect.y - oy))

    def draw(self, surface, elapsed):
        pulse = 0.5 + 0.5 * math.sin(elapsed * 2.1)

        # If minimized, draw a cute floating sealed envelope button in bottom-right
        if not self.is_open and self.anim <= 0.01:
            mr = self.MIN_RECT.move(0, int(math.sin(elapsed * 2.4) * 4))
            self._draw_envelope(surface, mr, flap_open=0.0, alpha=0.95, pulse=pulse)
            lbl = self.font_badge.render("OPEN LETTER [O]", True, (255, 238, 206))
            surface.blit(lbl, lbl.get_rect(center=(mr.centerx, mr.bottom + 14)))
            return

        # Stage 1: Envelope slides up into sky (anim 0.00 -> 0.30)
        if self.anim < 0.30:
            p = ease_out_cubic(self.anim / 0.30)
            env_w, env_h = 460, 265
            ey = int(HEIGHT - 90 - (HEIGHT - 90 - (self.OPEN_RECT.centery - env_h // 2)) * p)
            env_rect = pygame.Rect(WIDTH // 2 - env_w // 2, ey, env_w, env_h)
            self._draw_envelope(surface, env_rect, flap_open=0.0, alpha=min(1.0, p * 1.3), pulse=pulse)
            return

        # Stage 2: Wax seal breaks & flap folds open (anim 0.30 -> 0.58)
        if self.anim < 0.58:
            p = ease_in_out_cubic((self.anim - 0.30) / 0.28)
            env_w, env_h = 460, 265
            env_rect = pygame.Rect(WIDTH // 2 - env_w // 2, self.OPEN_RECT.centery - env_h // 2, env_w, env_h)
            self._draw_envelope(surface, env_rect, flap_open=p, alpha=1.0, pulse=pulse)
            return

        # Stage 3: Parchment letter rises out & unfurls to full luxury card (anim 0.58 -> 1.00)
        unfold = ease_out_back(min(1.0, (self.anim - 0.58) / 0.42))
        unfold_c = min(1.0, max(0.0, (self.anim - 0.58) / 0.42))

        if unfold_c < 0.85:
            env_w, env_h = 460, 265
            env_rect = pygame.Rect(WIDTH // 2 - env_w // 2, self.OPEN_RECT.centery - env_h // 2 + int(unfold_c * 32), env_w, env_h)
            self._draw_envelope(surface, env_rect, flap_open=1.0, alpha=max(0.0, 1.0 - unfold_c * 1.25), pulse=pulse)

        cur_w = int(420 + (self.OPEN_RECT.width - 420) * min(1.05, unfold))
        cur_h = int(220 + (self.OPEN_RECT.height - 220) * min(1.05, unfold))
        float_y = math.sin(elapsed * 1.2) * 2.5 if unfold_c >= 0.99 else 0.0
        card_rect = pygame.Rect(0, 0, cur_w, cur_h)
        card_rect.center = (self.OPEN_RECT.centerx, int(self.OPEN_RECT.centery + float_y))

        paper = self._get_paper_surface(self.OPEN_RECT.width, self.OPEN_RECT.height)
        if cur_w != self.OPEN_RECT.width or cur_h != self.OPEN_RECT.height:
            draw_paper = pygame.transform.smoothscale(paper, (cur_w, cur_h))
        else:
            draw_paper = paper
        surface.blit(draw_paper, card_rect.topleft)

        # Tiny floating rose-gold hearts softly accenting the sides of the open letter
        paper_tone = (251, 242, 231)
        if unfold_c > 0.7:
            hf = min(1.0, (unfold_c - 0.7) / 0.3) * (0.48 + 0.28 * pulse)
            h_col = mix_color(paper_tone, (214, 92, 126), hf)
            for hx in (card_rect.left + 26, card_rect.right - 26):
                hy = card_rect.centery + math.sin(elapsed * 1.5 + hx) * 7
                _draw_mini_heart(surface, hx, hy, 11, h_col)

        # Wait until mostly unfolded before painting crisp text
        if unfold_c < 0.72:
            return

        text_alpha_master = min(1.0, (unfold_c - 0.72) / 0.28)
        cx = card_rect.centerx

        # Wax-seal emblem peeking at top center of the stationery
        _draw_wax_seal(surface, cx, card_rect.top + 2, 19, pulse)

        # Letter header (pure English serif ink)
        hdr = self.font_header.render("A New Year Letter", True, (112, 46, 68))
        hdr.set_alpha(int(245 * text_alpha_master))
        surface.blit(hdr, hdr.get_rect(center=(cx, card_rect.top + 45)))

        div_col = mix_color(paper_tone, (206, 152, 124), 0.72 * text_alpha_master)
        pygame.draw.line(surface, div_col, (card_rect.left + 92, card_rect.top + 66), (card_rect.right - 92, card_rect.top + 66), 1)

        # Subtle fold/close × button at top-right of stationery
        bx, by = card_rect.right - 29, card_rect.top + 27
        btn_bg = mix_color(paper_tone, (218, 186, 172), 0.78 * text_alpha_master)
        btn_fg = mix_color(paper_tone, (118, 52, 72), text_alpha_master)
        pygame.draw.circle(surface, btn_bg, (bx, by), 12)
        pygame.draw.line(surface, btn_fg, (bx - 4, by - 4), (bx + 4, by + 4), 2)
        pygame.draw.line(surface, btn_fg, (bx + 4, by - 4), (bx - 4, by + 4), 2)

        # Compute wrapped English paragraphs and center gracefully inside paper
        max_text_w = self.OPEN_RECT.width - 124
        entries = self._build_wrapped_entries(max_text_w)
        en_lh = self.font_en.get_linesize() + 4
        gap = 22
        total_h = sum(len(lines) * en_lh for lines in entries) + gap * max(0, len(entries) - 1)
        body_top = card_rect.top + 78
        body_bottom = card_rect.bottom - 42
        y = body_top + max(0, (body_bottom - body_top - total_h) // 2)

        # Smooth typewriter character reveal speed
        chars_budget = int(self.typing_time * 38.0)
        chars_used = 0
        ink_en = (54, 30, 44)

        for idx, lines in enumerate(entries):
            for line in lines:
                if chars_used < chars_budget:
                    shown_n = min(len(line), chars_budget - chars_used)
                    part = line[:shown_n]
                    surf = self.font_en.render(part, True, ink_en)
                    surf.set_alpha(int(255 * text_alpha_master))
                    rect_l = surf.get_rect(center=(cx, y + en_lh // 2))
                    # Anchor to full line width so text stays centered without jitter
                    left_x = cx - self.font_en.size(line)[0] // 2
                    surface.blit(surf, (left_x, rect_l.top))
                    if shown_n < len(line) and (elapsed * 4) % 1.0 < 0.6:
                        cx_pen = left_x + self.font_en.size(part)[0] + 2
                        pygame.draw.line(surface, (192, 68, 96), (cx_pen, rect_l.top + 3), (cx_pen, rect_l.bottom - 3), 2)
                chars_used += len(line)
                y += en_lh

            if idx < len(entries) - 1:
                sep_y = y + gap // 2
                pygame.draw.circle(surface, mix_color(paper_tone, (206, 152, 126), 0.65 * text_alpha_master), (cx, sep_y), 2)
                y += gap

        # Quiet bottom stationery flourish
        sig_s = self.font_badge.render("Warm New Year Wishes  •  2027", True, (148, 96, 108))
        sig_s.set_alpha(int(205 * text_alpha_master))
        surface.blit(sig_s, sig_s.get_rect(center=(cx, card_rect.bottom - 22)))


# ============================ TITLE & COUNTDOWN ============================
def draw_countdown(surface, glow_cache, font_big, font_sub, number, beat_progress, elapsed):
    center = (WIDTH // 2, 265)
    wave_r = int(88 + ease_out_cubic(beat_progress) * 145)
    wave_a = int((1.0 - beat_progress) ** 1.7 * 135)
    ring_surf = pygame.Surface((WIDTH, HORIZON_Y), pygame.SRCALPHA)
    pygame.draw.circle(ring_surf, (255, 212, 96, wave_a), center, wave_r, 3)

    pulse = 1.0 + 0.06 * math.exp(-beat_progress * 5.0)
    rad = int(98 * pulse)
    pygame.draw.circle(ring_surf, (255, 212, 96, 36), center, rad + 16, 4)
    pygame.draw.circle(ring_surf, (255, 255, 255, 58), center, rad, 2)

    arc_rect = pygame.Rect(center[0] - rad - 6, center[1] - rad - 6, (rad + 6) * 2, (rad + 6) * 2)
    pygame.draw.arc(ring_surf, (255, 210, 96, 240), arc_rect, math.pi / 2 - math.tau * beat_progress, math.pi / 2, 5)
    surface.blit(ring_surf, (0, 0))

    idx = 3 - number if 1 <= number <= 3 else 0
    num_color = [(255, 255, 255), (255, 245, 215), (255, 224, 130)][idx]
    glow_color = [(72, 214, 255), (255, 86, 165), (255, 195, 68)][idx]
    glow_cache.blit_glow(surface, str(number), font_big, center, num_color, glow_color, scale=1.0 + 0.24 * math.exp(-beat_progress * 7.5), glow_radius=13)

    for i in range(6):
        a = elapsed * 2.1 + math.tau * i / 6.0
        pygame.draw.circle(surface, (255, 232, 168), (int(center[0] + math.cos(a) * (rad + 26)), int(center[1] + math.sin(a) * (rad + 26))), 3)

    glow_cache.blit_glow(surface, "COUNTDOWN TO A BRIGHT NEW YEAR", font_sub, (WIDTH // 2, 412), (220, 232, 255), (105, 145, 255), glow_radius=7)
    bw = 260
    pygame.draw.rect(surface, (42, 48, 86), (WIDTH // 2 - bw // 2, 444, bw, 5), border_radius=3)
    pygame.draw.rect(surface, (255, 212, 98), (WIDTH // 2 - bw // 2, 444, max(4, int(bw * beat_progress)), 5), border_radius=3)


def draw_title(surface, glow_cache, font_med, font_year, font_sub, show_age, elapsed, letter_lift):
    intro = min(1.0, show_age / 0.85)
    scale_in = 0.72 + 0.28 * ease_out_back(intro)
    alpha_in = int(min(1.0, show_age / 0.45) * 255)
    float_y = math.sin(elapsed * 1.4) * 2.5

    # Smoothly glide header upward as the envelope opens into the letter!
    t = ease_in_out_cubic(max(0.0, min(1.0, letter_lift)))
    y_top = 112 + (48 - 112) * t
    y_year = 222 + (114 - 222) * t
    y_sub = 322 + (178 - 322) * t
    year_scale = (1.0 + (0.72 - 1.0) * t) * scale_in
    top_scale = scale_in * (1.0 + (0.86 - 1.0) * t)

    glow_cache.blit_glow(
        surface, TITLE_TOP, font_med, (WIDTH // 2, int(y_top + float_y)),
        (255, 255, 255), (255, 72, 160), alpha=alpha_in, scale=top_scale, glow_radius=8,
    )

    year_surf = glow_cache.get(YEAR, font_year, (255, 230, 142), (255, 140, 32), glow_radius=12).copy()
    cycle = elapsed % 3.8
    if cycle < 1.05:
        mask = glow_cache.get_mask(YEAR, font_year)
        mw, mh = mask.get_size()
        gx = int(-70 + (mw + 140) * (cycle / 1.05))
        glint = pygame.Surface((mw, mh), pygame.SRCALPHA)
        pygame.draw.polygon(glint, (255, 255, 245, 175), [(gx, 0), (gx + 44, 0), (gx - 22, mh), (gx - 66, mh)])
        glint.blit(mask, (0, 0), special_flags=pygame.BLEND_RGBA_MULT)
        year_surf.blit(glint, ((year_surf.get_width() - mw) // 2, (year_surf.get_height() - mh) // 2))

    if year_scale != 1.0:
        year_surf = pygame.transform.smoothscale(
            year_surf, (max(1, int(year_surf.get_width() * year_scale)), max(1, int(year_surf.get_height() * year_scale)))
        )
    if alpha_in < 255:
        year_surf.set_alpha(alpha_in)
    surface.blit(year_surf, year_surf.get_rect(center=(WIDTH // 2, int(y_year + float_y))))

    sub_alpha = int(min(1.0, max(0.0, (show_age - 0.35) / 0.6)) * 255)
    if sub_alpha > 0:
        glow_cache.blit_glow(
            surface, SUBTITLE, font_sub, (WIDTH // 2, int(y_sub + float_y)),
            (215, 232, 255), (82, 178, 255), alpha=sub_alpha, glow_radius=6,
        )
        if SENDER_NAME.strip():
            glow_cache.blit_glow(
                surface, f"FROM {SENDER_NAME.strip().upper()}", font_sub,
                (WIDTH // 2, int(y_sub + 24 + float_y)),
                (255, 224, 150), (255, 130, 80), alpha=sub_alpha, glow_radius=6,
            )


def draw_hud(surface, font_hud, theme_name, song_label, music_on, muted, show_hints, toast_text, toast_alpha):
    if show_hints:
        footer = font_hud.render(FOOTER_TEXT, True, (195, 208, 240))
        surface.blit(footer, footer.get_rect(center=(WIDTH // 2, HEIGHT - 22)))
        hint_str = "O: LETTER  •  B: SONG FILE  •  N: MUSIC  •  SPACE: SALVO  •  G: FINALE  •  T: THEME  •  S: SNAP  •  M: MUTE  •  F: FULL  •  H: HUD  •  R: REPLAY"
        hint = font_hud.render(hint_str, True, (132, 148, 192))
        surface.blit(hint, hint.get_rect(center=(WIDTH // 2, HEIGHT - 43)))

    if toast_text and toast_alpha > 0:
        t_surf = font_hud.render(toast_text, True, (255, 245, 215))
        tr = t_surf.get_rect(center=(WIDTH // 2, 26))
        bg = pygame.Surface((tr.width + 28, tr.height + 12), pygame.SRCALPHA)
        pygame.draw.rect(bg, (18, 22, 52, int(205 * toast_alpha)), bg.get_rect(), border_radius=12)
        pygame.draw.rect(bg, (255, 212, 96, int(190 * toast_alpha)), bg.get_rect(), 1, border_radius=12)
        t_surf.set_alpha(int(255 * toast_alpha))
        surface.blit(bg, (tr.x - 14, tr.y - 6))
        surface.blit(t_surf, tr)


# =============================== MAIN SHOW =================================
def map_window_to_canvas(pos, dst_rect):
    rx, ry = pos
    if dst_rect.width == 0 or dst_rect.height == 0:
        return WIDTH // 2, HEIGHT // 2
    cx = (rx - dst_rect.x) * WIDTH / dst_rect.width
    cy = (ry - dst_rect.y) * HEIGHT / dst_rect.height
    return max(0, min(WIDTH, cx)), max(0, min(HEIGHT, cy))


def main():
    pygame.init()
    display = pygame.display.set_mode((WIDTH, HEIGHT), pygame.RESIZABLE)
    pygame.display.set_caption(f"Happy New Year {YEAR} | Letter & Fireworks Spectacular")
    clock = pygame.time.Clock()

    canvas = pygame.Surface((WIDTH, HEIGHT))
    trail_surf = pygame.Surface((WIDTH, HORIZON_Y))
    trail_surf.fill((0, 0, 0))
    spark_surf = pygame.Surface((WIDTH, HORIZON_Y))

    font_big = load_font(128, bold=True)
    font_year = load_font(134, bold=True)
    font_med = load_font(34, bold=True)
    font_sub = load_font(15, bold=True)
    font_hud = load_font(13, bold=True, mono=True)

    letter_fonts = {
        "header": load_font(22, bold=True, serif=True),
        "en": load_font(21, bold=False, serif=True),
        "badge": load_font(12, bold=True),
    }

    glow_cache = GlowTextCache()
    letter = LetterCard(letter_fonts)
    sound = SoundEngine()
    sky_bg = build_sky_background()
    stars = build_stars()
    far_city, near_city = build_city_layers()
    lanterns = [SkyLantern(random_y=True) for _ in range(18)]

    rockets, particles, shockwaves, flashes, confetti, shooting_stars = [], [], [], [], [], []
    theme_idx = 0
    palette = THEMES[theme_idx][1]

    elapsed = 0.0
    show_age = 0.0
    countdown_duration = 3.0
    last_count_num = 4
    show_started = False
    spawn_timer = 0.25
    shoot_timer = 2.6
    finale_timer = 0.0
    next_mini_finale = 24.0
    paused = False
    show_hints = True
    fullscreen = False

    sky_flash_color = (255, 195, 110)
    sky_flash_intensity = 0.0
    shake_strength = 0.0
    toast_text = ""
    toast_timer = 0.0

    def show_toast(msg, duration=2.0):
        nonlocal toast_text, toast_timer
        toast_text = msg
        toast_timer = duration

    def trigger_explosion(x, y, color=None, style=None, scale=1.0, shake=0.0):
        nonlocal sky_flash_color, sky_flash_intensity, shake_strength
        col = color or random.choice(palette)
        st = style or random.choice(FIREWORK_STYLES)
        new_p, shock, flash = create_burst(x, y, col, palette, st, scale)
        particles.extend(new_p)
        shockwaves.append(shock)
        flashes.append(flash)
        sky_flash_color = col
        sky_flash_intensity = min(1.0, sky_flash_intensity + 0.42 * scale)
        shake_strength = min(5.5, max(shake_strength, shake))
        duck = 0.52 if (show_started and letter.is_open) else 1.0
        sound.play(random.choice(["boom_0", "boom_1"]), volume_mult=min(1.15, (0.72 + 0.28 * scale) * duck))

    def launch_rocket(target_x=None, target_y=None, style=None, scale=1.0, start_x=None):
        tx = random.randint(110, WIDTH - 110) if target_x is None else target_x
        ty = random.randint(85, 290) if target_y is None else min(HORIZON_Y - 125, max(68, target_y))
        sx = tx + random.uniform(-90, 90) if start_x is None else start_x
        rockets.append(Rocket(max(45, min(WIDTH - 45, sx)), tx, ty, random.choice(palette), style=style, scale=scale))
        duck = 0.48 if (show_started and letter.is_open) else 1.0
        sound.play("launch", volume_mult=random.uniform(0.7, 1.05) * duck)

    def launch_opening_salvo():
        specs = [
            (WIDTH // 2 - 360, 175, palette[0], "star", 1.25, 3.2),
            (WIDTH // 2 + 360, 175, palette[1 % len(palette)], "star", 1.25, 3.2),
            (WIDTH // 2, 165, palette[2 % len(palette)], "double_ring", 1.32, 3.8),
            (WIDTH // 2 - 220, 235, palette[3 % len(palette)], "heart", 1.05, 1.8),
            (WIDTH // 2 + 220, 235, palette[4 % len(palette)], "heart", 1.05, 1.8),
        ]
        for sx, sy, col, st, sc, sh in specs:
            trigger_explosion(sx, sy, col, st, sc, sh)
        for _ in range(95):
            confetti.append(Confetti(random.uniform(WIDTH * 0.14, WIDTH * 0.86), random.uniform(60, 230), palette))
        sound.play("fanfare", volume_mult=1.0)

    def launch_fan_salvo(count=3):
        spread = min(WIDTH - 200, count * 170)
        start = WIDTH // 2 - spread // 2
        for i in range(count):
            tx = start + int(spread * (i / max(1, count - 1))) if count > 1 else WIDTH // 2
            launch_rocket(tx, random.randint(105, 255), scale=random.uniform(0.95, 1.18), start_x=WIDTH // 2 + (i - count // 2) * 35)

    def trigger_grand_finale():
        nonlocal finale_timer
        finale_timer = 5.2
        show_toast("★  GRAND FINALE  ★", 2.2)

    def reset_show():
        nonlocal elapsed, show_age, last_count_num, show_started, spawn_timer, finale_timer, next_mini_finale, sky_flash_intensity
        letter.reset()
        elapsed = show_age = 0.0
        last_count_num = 4
        show_started = False
        spawn_timer = 0.25
        finale_timer = 0.0
        next_mini_finale = 24.0
        sky_flash_intensity = 0.0
        rockets.clear()
        particles.clear()
        shockwaves.clear()
        flashes.clear()
        confetti.clear()
        trail_surf.fill((0, 0, 0))

    def get_dst_rect(win_size):
        ww, wh = win_size
        scale = min(ww / WIDTH, wh / HEIGHT)
        nw, nh = int(WIDTH * scale), int(HEIGHT * scale)
        return pygame.Rect((ww - nw) // 2, (wh - nh) // 2, nw, nh)

    running = True
    while running:
        dt = min(clock.tick(FPS) / 1000.0, 0.035)
        dst_rect = get_dst_rect(display.get_size())
        sound.poll_music_ready()

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False
            elif event.type == pygame.KEYDOWN:
                if event.key == pygame.K_ESCAPE:
                    if fullscreen:
                        fullscreen = False
                        display = pygame.display.set_mode((WIDTH, HEIGHT), pygame.RESIZABLE)
                    else:
                        running = False
                elif event.key == pygame.K_f:
                    fullscreen = not fullscreen
                    display = pygame.display.set_mode((0, 0), pygame.FULLSCREEN) if fullscreen else pygame.display.set_mode((WIDTH, HEIGHT), pygame.RESIZABLE)
                elif event.key == pygame.K_m:
                    m = sound.toggle_mute()
                    show_toast("Audio Muted" if m else "Audio Enabled", 1.4)
                elif event.key == pygame.K_n:
                    on = sound.toggle_music()
                    show_toast(f"Music: {sound.song_label}" if on else "Music Off", 1.8)
                elif event.key == pygame.K_b:
                    result = sound.browse_and_load_song()
                    if result:
                        show_toast(f"Now Playing: {result}", 2.6)
                    elif result is None:
                        show_toast("Could not open audio file", 2.0)
                elif event.key == pygame.K_o:
                    if show_started:
                        opened = letter.toggle_open()
                        show_toast("Letter Opened" if opened else "Letter Folded (click envelope or press O)", 1.9)
                elif event.key == pygame.K_h:
                    show_hints = not show_hints
                elif event.key == pygame.K_p:
                    paused = not paused
                    sound.set_paused(paused)
                    show_toast("Paused" if paused else "Resumed", 1.2)
                elif event.key == pygame.K_r:
                    paused = False
                    sound.set_paused(False)
                    reset_show()
                elif event.key == pygame.K_SPACE:
                    if show_started:
                        launch_fan_salvo(random.choice([3, 4]))
                    else:
                        trigger_explosion(random.randint(180, WIDTH - 180), random.randint(120, 290))
                elif event.key == pygame.K_g:
                    if not show_started:
                        show_started = True
                        elapsed = countdown_duration
                        launch_opening_salvo()
                    trigger_grand_finale()
                elif event.key == pygame.K_t:
                    theme_idx = (theme_idx + 1) % len(THEMES)
                    palette = THEMES[theme_idx][1]
                    show_toast(f"Theme: {THEMES[theme_idx][0]}", 1.7)
                elif event.key == pygame.K_s:
                    stamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
                    filename = f"happy_new_year_{YEAR}_{stamp}.png"
                    pygame.image.save(canvas, filename)
                    show_toast(f"Saved: {os.path.basename(filename)}", 2.4)
            elif event.type == pygame.MOUSEBUTTONDOWN:
                cx, cy = map_window_to_canvas(event.pos, dst_rect)
                if event.button == 1:
                    if show_started and letter.hit_minimized_envelope((cx, cy)):
                        letter.toggle_open()
                    elif show_started and letter.hit_close_button((cx, cy)):
                        letter.toggle_open()
                        show_toast("Letter Folded (click envelope or press O)", 1.9)
                    elif cy < HORIZON_Y - 35:
                        launch_rocket(cx, cy, scale=random.uniform(1.0, 1.25))
                    else:
                        trigger_explosion(cx, random.randint(130, 280), scale=1.1)
                elif event.button == 3:
                    trigger_explosion(cx, min(HORIZON_Y - 110, max(90, cy)), style=random.choice(["heart", "double_ring"]), scale=1.22, shake=2.2)

        if not paused:
            elapsed += dt
            if toast_timer > 0:
                toast_timer -= dt

            trail_surf.fill((17, 15, 24), special_flags=pygame.BLEND_RGB_SUB)
            spark_surf.fill((0, 0, 0))
            sky_flash_intensity = max(0.0, sky_flash_intensity - dt * 1.45)
            shake_strength = max(0.0, shake_strength - dt * 11.0)

            for lnt in lanterns:
                lnt.update(dt)
            shoot_timer -= dt
            if shoot_timer <= 0:
                shooting_stars.append(ShootingStar())
                shoot_timer = random.uniform(3.2, 6.8)
            shooting_stars = [s for s in shooting_stars if s.update(dt)]

            if elapsed < countdown_duration:
                count_num = max(1, 3 - int(elapsed))
                if count_num != last_count_num:
                    last_count_num = count_num
                    sound.play(f"tick_{3 - count_num}")
            else:
                if not show_started:
                    show_started = True
                    show_age = 0.0
                    launch_opening_salvo()
                else:
                    show_age += dt

                # Smoothly unfold envelope into letter card after brief awe-pause
                letter.update(dt, active=(show_age > 0.75))

                if show_age >= next_mini_finale and finale_timer <= 0:
                    finale_timer = 3.2
                    next_mini_finale = show_age + random.uniform(24, 32)

                if finale_timer > 0:
                    finale_timer -= dt
                    spawn_timer -= dt
                    if spawn_timer <= 0:
                        spawn_timer = random.uniform(0.14, 0.24)
                        launch_rocket(random.randint(95, WIDTH - 95), random.randint(80, 265), scale=random.uniform(0.95, 1.25))
                        if random.random() < 0.32:
                            confetti.append(Confetti(random.uniform(120, WIDTH - 120), random.uniform(60, 180), palette))
                else:
                    spawn_timer -= dt
                    if spawn_timer <= 0:
                        roll = random.random()
                        if roll < 0.16:
                            launch_fan_salvo(3)
                            spawn_timer = random.uniform(1.3, 1.9)
                        elif roll < 0.38:
                            dx = random.randint(240, 440) if letter.is_open else random.randint(150, 380)
                            ty = random.randint(105, 240)
                            st = random.choice(["ring", "double_ring", "heart", "star", "willow"])
                            launch_rocket(WIDTH // 2 - dx, ty, style=st, scale=1.06)
                            launch_rocket(WIDTH // 2 + dx, ty, style=st, scale=1.06)
                            spawn_timer = random.uniform(1.1, 1.65)
                        else:
                            # Bias fireworks slightly toward left/right edges while letter is open
                            if letter.is_open and random.random() < 0.65:
                                tx = random.choice([random.randint(95, 250), random.randint(WIDTH - 250, WIDTH - 95)])
                            else:
                                tx = random.randint(110, WIDTH - 110)
                            launch_rocket(target_x=tx, scale=random.uniform(0.92, 1.20))
                            spawn_timer = random.uniform(0.45, 0.85)

            flashes = [fl for fl in flashes if fl.update(dt)]
            for fl in flashes:
                fl.draw(spark_surf)
            shockwaves = [sw for sw in shockwaves if sw.update(dt)]
            for sw in shockwaves:
                sw.draw(spark_surf)

            next_rockets = []
            for r in rockets:
                if r.update(dt, particles):
                    r.draw(trail_surf, spark_surf)
                    next_rockets.append(r)
                else:
                    trigger_explosion(r.x, r.y, r.color, r.style, r.scale, shake=(2.6 if r.scale > 1.15 else 0.9))
            rockets = next_rockets

            spawns = []
            next_particles = []
            played_crackle = False
            for p in particles:
                res = p.update(dt, spawns)
                if res:
                    if res == "crackle" and not played_crackle:
                        sound.play("crackle", volume_mult=(0.45 if letter.is_open else 0.8))
                        played_crackle = True
                    p.draw(trail_surf, spark_surf, elapsed)
                    next_particles.append(p)
            next_particles.extend(spawns)
            particles = next_particles[-2600:] if len(next_particles) > 2600 else next_particles
            confetti = [c for c in confetti if c.update(dt)]

        # --------------------------- RENDER FRAME --------------------------
        canvas.blit(sky_bg, (0, 0))
        if sky_flash_intensity > 0.01:
            flash_ov = pygame.Surface((WIDTH, HORIZON_Y))
            flash_ov.fill(scale_color(sky_flash_color, sky_flash_intensity * 0.22))
            canvas.blit(flash_ov, (0, 0), special_flags=pygame.BLEND_RGB_ADD)

        draw_aurora(canvas, elapsed)

        for sx, sy, sr, phase, spd, tint, glint in stars:
            tw = 0.30 + 0.70 * (0.5 + 0.5 * math.sin(elapsed * spd + phase))
            col = scale_color(tint, tw)
            pygame.draw.circle(canvas, col, (sx, sy), max(1, int(sr * tw)))
            if glint and tw > 0.80:
                gl = int(4 + 3 * (tw - 0.80) * 5)
                pygame.draw.line(canvas, col, (sx - gl, sy), (sx + gl, sy), 1)
                pygame.draw.line(canvas, col, (sx, sy - gl), (sx, sy + gl), 1)

        for s in shooting_stars:
            s.draw(canvas)
        for lnt in lanterns:
            lnt.draw(canvas)

        canvas.blit(trail_surf, (0, 0), special_flags=pygame.BLEND_RGB_ADD)
        canvas.blit(spark_surf, (0, 0), special_flags=pygame.BLEND_RGB_ADD)

        for c in confetti:
            c.draw(canvas)

        if not show_started:
            count_num = max(1, 3 - int(elapsed))
            draw_countdown(canvas, glow_cache, font_big, font_sub, count_num, min(0.999, elapsed % 1.0), elapsed)
        else:
            draw_title(canvas, glow_cache, font_med, font_year, font_sub, show_age, elapsed, letter.anim)

        draw_city(canvas, far_city, near_city, elapsed, sky_flash_color, sky_flash_intensity)
        draw_water_reflections(canvas, elapsed, sky_flash_color, sky_flash_intensity)

        # Draw animated Envelope -> Unfolding Bilingual Letter on top so every word is razor clear!
        if show_started and show_age > 0.75:
            letter.draw(canvas, elapsed)

        toast_alpha = min(1.0, toast_timer / 0.5) if toast_timer > 0 else 0.0
        draw_hud(canvas, font_hud, THEMES[theme_idx][0], sound.song_label, sound.music_enabled, sound.muted, show_hints, toast_text, toast_alpha)

        sx_off = int(random.uniform(-shake_strength, shake_strength)) if shake_strength > 0.2 else 0
        sy_off = int(random.uniform(-shake_strength, shake_strength)) if shake_strength > 0.2 else 0
        display.fill((2, 4, 14))
        if dst_rect.size == (WIDTH, HEIGHT):
            display.blit(canvas, (dst_rect.x + sx_off, dst_rect.y + sy_off))
        else:
            display.blit(pygame.transform.smoothscale(canvas, dst_rect.size), (dst_rect.x + sx_off, dst_rect.y + sy_off))

        pygame.display.flip()

    pygame.quit()
    sys.exit()


if __name__ == "__main__":
    main()
