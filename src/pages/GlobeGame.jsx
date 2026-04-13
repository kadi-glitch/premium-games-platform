/**
 * GlobeGame.jsx — v3.0
 * Premium Geography Game | Desktop + Mobile
 * ─────────────────────────────────────────
 * No extra installs needed — audio via Web Audio API (zero deps).
 */

import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Globe from "react-globe.gl";

// ─── Assets ───────────────────────────────────────────────────────────────────
const TEXTURE_DAY   = "https://unpkg.com/three-globe@2.31.1/example/img/earth-blue-marble.jpg";
const TEXTURE_NIGHT = "https://unpkg.com/three-globe@2.31.1/example/img/earth-night.jpg";
const TEXTURE_CLOUDS= "https://unpkg.com/three-globe@2.31.1/example/img/earth-clouds.png";
const GEOJSON_URL   = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson";

// ─── Difficulty Config ────────────────────────────────────────────────────────
const LEVELS = {
  1: {
    label: "EASY",
    labelAr: "سهل",
    timer: 30,
    countries: [
      { name: "United States of America", display: "USA",          lat: 37.09,   lng: -95.71  },
      { name: "Russia",                   display: "Russia",       lat: 61.52,   lng: 105.31  },
      { name: "China",                    display: "China",        lat: 35.86,   lng: 104.19  },
      { name: "Algeria",                  display: "Algeria",      lat: 28.03,   lng: 1.66    },
      { name: "Brazil",                   display: "Brazil",       lat: -14.24,  lng: -51.93  },
      { name: "Canada",                   display: "Canada",       lat: 56.13,   lng: -106.35 },
      { name: "Australia",                display: "Australia",    lat: -25.27,  lng: 133.78  },
      { name: "India",                    display: "India",        lat: 20.59,   lng: 78.96   },
      { name: "Argentina",                display: "Argentina",    lat: -38.42,  lng: -63.62  },
      { name: "Egypt",                    display: "Egypt",        lat: 26.82,   lng: 30.80   },
      { name: "France",                   display: "France",       lat: 46.23,   lng: 2.21    },
      { name: "Nigeria",                  display: "Nigeria",      lat: 9.08,    lng: 8.68    },
      { name: "Mexico",                   display: "Mexico",       lat: 23.63,   lng: -102.55 },
      { name: "Japan",                    display: "Japan",        lat: 36.20,   lng: 138.25  },
      { name: "South Africa",             display: "South Africa", lat: -30.56,  lng: 22.94   },
    ],
  },
  2: {
    label: "HARD",
    labelAr: "صعب",
    timer: 10,
    countries: [
      { name: "Iceland",      display: "Iceland",      lat: 64.96,  lng: -19.02  },
      { name: "Jamaica",      display: "Jamaica",      lat: 18.11,  lng: -77.30  },
      { name: "Norway",       display: "Norway",       lat: 60.47,  lng: 8.47    },
      { name: "Peru",         display: "Peru",         lat: -9.19,  lng: -75.02  },
      { name: "Vietnam",      display: "Vietnam",      lat: 14.06,  lng: 108.28  },
      { name: "Morocco",      display: "Morocco",      lat: 31.79,  lng: -7.09   },
      { name: "Colombia",     display: "Colombia",     lat: 4.57,   lng: -74.30  },
      { name: "Sweden",       display: "Sweden",       lat: 60.13,  lng: 18.64   },
      { name: "Nepal",        display: "Nepal",        lat: 28.39,  lng: 84.12   },
      { name: "Ghana",        display: "Ghana",        lat: 7.95,   lng: -1.02   },
      { name: "Bolivia",      display: "Bolivia",      lat: -16.29, lng: -63.59  },
      { name: "Myanmar",      display: "Myanmar",      lat: 21.91,  lng: 95.96   },
      { name: "Uzbekistan",   display: "Uzbekistan",   lat: 41.38,  lng: 64.59   },
      { name: "Mozambique",   display: "Mozambique",   lat: -18.67, lng: 35.53   },
      { name: "Ecuador",      display: "Ecuador",      lat: -1.83,  lng: -78.18  },
    ],
  },
};

// ─── Question Pool — three challenge modes ────────────────────────────────────
// Each entry has: countryName (matches GeoJSON), lat, lng, and one of:
//   mode:"normal"    → just the display name
//   mode:"landmark"  → clue about a famous landmark / cultural item
//   mode:"mystery"   → 3 bullet-point hints, no name given
export const QUESTION_POOL = [
  // ── NORMAL ──────────────────────────────────────────────────────────────────
  { countryName:"Brazil",                   lat:-14.24, lng:-51.93, mode:"normal",   display:"Brazil" },
  { countryName:"Russia",                   lat: 61.52, lng:105.31, mode:"normal",   display:"Russia" },
  { countryName:"China",                    lat: 35.86, lng:104.19, mode:"normal",   display:"China" },
  { countryName:"Algeria",                  lat: 28.03, lng:  1.66, mode:"normal",   display:"Algeria" },
  { countryName:"Canada",                   lat: 56.13, lng:-106.35,mode:"normal",   display:"Canada" },
  { countryName:"Australia",                lat:-25.27, lng:133.78, mode:"normal",   display:"Australia" },
  { countryName:"India",                    lat: 20.59, lng: 78.96, mode:"normal",   display:"India" },
  { countryName:"Japan",                    lat: 36.20, lng:138.25, mode:"normal",   display:"Japan" },
  { countryName:"Nigeria",                  lat:  9.08, lng:  8.68, mode:"normal",   display:"Nigeria" },
  { countryName:"Mexico",                   lat: 23.63, lng:-102.55,mode:"normal",   display:"Mexico" },
  { countryName:"Iceland",                  lat: 64.96, lng:-19.02, mode:"normal",   display:"Iceland" },
  { countryName:"Peru",                     lat: -9.19, lng:-75.02, mode:"normal",   display:"Peru" },
  { countryName:"Norway",                   lat: 60.47, lng:  8.47, mode:"normal",   display:"Norway" },
  { countryName:"Ghana",                    lat:  7.95, lng: -1.02, mode:"normal",   display:"Ghana" },
  { countryName:"Bolivia",                  lat:-16.29, lng:-63.59, mode:"normal",   display:"Bolivia" },

  // ── LANDMARK HUNTER ─────────────────────────────────────────────────────────
  { countryName:"France",       lat: 46.23, lng:  2.21, mode:"landmark",
    clue:"🗼 Home of the Eiffel Tower" },
  { countryName:"Egypt",        lat: 26.82, lng: 30.80, mode:"landmark",
    clue:"🔺 Where the Great Pyramids of Giza stand" },
  { countryName:"United States of America", lat:37.09, lng:-95.71, mode:"landmark",
    clue:"🗽 Nation of the Statue of Liberty" },
  { countryName:"Argentina",    lat:-38.42, lng:-63.62, mode:"landmark",
    clue:"💃 Birthplace of the Tango dance" },
  { countryName:"Italy",        lat: 41.87, lng: 12.57, mode:"landmark",
    clue:"🏟️ Home of the Colosseum" },
  { countryName:"Greece",       lat: 39.07, lng: 21.82, mode:"landmark",
    clue:"🏛️ Where the Parthenon was built" },
  { countryName:"United Kingdom",lat:55.38, lng: -3.44, mode:"landmark",
    clue:"🎡 Home of Big Ben & the London Eye" },
  { countryName:"Cambodia",     lat: 12.57, lng:104.99, mode:"landmark",
    clue:"🛕 Find the home of Angkor Wat" },
  { countryName:"Jordan",       lat: 30.59, lng: 36.24, mode:"landmark",
    clue:"🌹 Where the Rose-Red City of Petra lies" },
  { countryName:"Peru",         lat: -9.19, lng:-75.02, mode:"landmark",
    clue:"🏔️ Land of Machu Picchu" },
  { countryName:"Brazil",       lat:-14.24, lng:-51.93, mode:"landmark",
    clue:"🌊 Nation of Christ the Redeemer" },
  { countryName:"China",        lat: 35.86, lng:104.19, mode:"landmark",
    clue:"🏯 Where the Great Wall stretches for 21,000 km" },
  { countryName:"India",        lat: 20.59, lng: 78.96, mode:"landmark",
    clue:"🕌 Home of the Taj Mahal" },
  { countryName:"Australia",    lat:-25.27, lng:133.78, mode:"landmark",
    clue:"🎶 Nation of the Sydney Opera House" },
  { countryName:"Spain",        lat: 40.46, lng: -3.75, mode:"landmark",
    clue:"🦄 Where the Sagrada Família cathedral stands" },
  { countryName:"Russia",       lat: 61.52, lng:105.31, mode:"landmark",
    clue:"🧅 Home of Saint Basil's Cathedral" },
  { countryName:"Morocco",      lat: 31.79, lng: -7.09, mode:"landmark",
    clue:"🔵 Find the Blue City of Chefchaouen" },
  { countryName:"Japan",        lat: 36.20, lng:138.25, mode:"landmark",
    clue:"⛩️ Nation of Mount Fuji & Torii Gates" },
  { countryName:"Colombia",     lat:  4.57, lng:-74.30, mode:"landmark",
    clue:"☕ The world's most famous coffee exporter" },
  { countryName:"South Africa", lat:-30.56, lng: 22.94, mode:"landmark",
    clue:"💎 Nation of Table Mountain & Robben Island" },

  // ── MYSTERY HINTS ────────────────────────────────────────────────────────────
  { countryName:"Argentina", lat:-38.42, lng:-63.62, mode:"mystery", hints:[
    "Official language is Spanish",
    "Located in South America's southern cone",
    "Famous for beef, Tango, and Lionel Messi",
  ]},
  { countryName:"Sweden", lat:60.13, lng:18.64, mode:"mystery", hints:[
    "Located in Scandinavia",
    "Home of IKEA, ABBA and Spotify",
    "Named after the Norse word for the 'Svear' people",
  ]},
  { countryName:"Kenya", lat:-0.02, lng:37.91, mode:"mystery", hints:[
    "Equator passes right through it",
    "Famous for the Great Wildebeest Migration",
    "Home of the Maasai people",
  ]},
  { countryName:"Vietnam", lat:14.06, lng:108.28, mode:"mystery", hints:[
    "S-shaped country in Southeast Asia",
    "Bordered by China to the north",
    "Famous for Pho, Hạ Long Bay, and Ao Dai",
  ]},
  { countryName:"Nepal", lat:28.39, lng:84.12, mode:"mystery", hints:[
    "A landlocked country in South Asia",
    "Home of 8 of the world's 10 tallest mountains",
    "Mount Everest lies within its borders",
  ]},
  { countryName:"New Zealand", lat:-40.90, lng:174.89, mode:"mystery", hints:[
    "Island nation in the South Pacific",
    "Filmed location for the Lord of the Rings",
    "Known as the Land of the Long White Cloud",
  ]},
  { countryName:"Turkey", lat:38.96, lng:35.24, mode:"mystery", hints:[
    "Country that spans two continents",
    "Home of Istanbul (formerly Constantinople)",
    "Famous for Turkish delight and hot air balloons over Cappadocia",
  ]},
  { countryName:"Finland", lat:61.92, lng:25.75, mode:"mystery", hints:[
    "Land of a Thousand Lakes (actually 188,000!)",
    "Consistently ranked the world's happiest nation",
    "The official homeland of Santa Claus",
  ]},
  { countryName:"Ethiopia", lat: 9.14, lng:40.49, mode:"mystery", hints:[
    "One of Africa's oldest nations, never colonised",
    "Origin of coffee — the plant is native here",
    "Home of the ancient obelisks of Aksum",
  ]},
  { countryName:"Uzbekistan", lat:41.38, lng:64.59, mode:"mystery", hints:[
    "Doubly landlocked in Central Asia",
    "Ancient Silk Road city of Samarkand is here",
    "Home of the Aral Sea — now largely dried up",
  ]},
  { countryName:"Iceland", lat:64.96, lng:-19.02, mode:"mystery", hints:[
    "Despite the name, it's mostly green",
    "Runs almost entirely on geothermal energy",
    "Has no standing army and no mosquitoes",
  ]},
  { countryName:"Morocco", lat:31.79, lng:-7.09, mode:"mystery", hints:[
    "Northwest African country touching two seas",
    "Its city of Fes has the world's oldest university",
    "Famous for argan oil and the Sahara's golden dunes",
  ]},
];

// ─── Audio Engine (Web Audio API — no libraries needed) ───────────────────────
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.ambientNode = null;
    this.tickNodes = [];
    this.tickInterval = null;
    this.ambientGain = null;
  }

  _init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
  }

  // Sci-fi ambient drone: layered sine oscillators
  startAmbient() {
    this._init();
    if (this.ambientNode) return;
    const freqs = [55, 82.4, 110, 164.8];
    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.ambientGain.gain.linearRampToValueAtTime(0.07, this.ctx.currentTime + 3);
    this.ambientGain.connect(this.ctx.destination);

    this.ambientOscillators = freqs.map((f, i) => {
      const osc = this.ctx.createOscillator();
      const g   = this.ctx.createGain();
      osc.type = i % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(f, this.ctx.currentTime);
      g.gain.setValueAtTime(0.3 - i * 0.05, this.ctx.currentTime);
      osc.connect(g);
      g.connect(this.ambientGain);
      osc.start();
      return osc;
    });
    this.ambientNode = true;
  }

  stopAmbient() {
    if (!this.ambientOscillators) return;
    this.ambientGain?.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1);
    setTimeout(() => {
      this.ambientOscillators?.forEach((o) => { try { o.stop(); } catch {} });
      this.ambientOscillators = null;
      this.ambientNode = null;
    }, 1100);
  }

  // Single tick pulse
  tick() {
    this._init();
    const osc  = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(880, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.09);
  }

  // Correct answer chime
  correct() {
    this._init();
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const osc  = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, this.ctx.currentTime + i * 0.1);
      gain.gain.setValueAtTime(0.22, this.ctx.currentTime + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + i * 0.1 + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(this.ctx.currentTime + i * 0.1);
      osc.stop(this.ctx.currentTime + i * 0.1 + 0.4);
    });
  }

  // Wrong buzz
  wrong() {
    this._init();
    const osc  = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(120, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(80, this.ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.4);
  }
}

const audio = new AudioEngine();

// ─── Helpers ──────────────────────────────────────────────────────────────────
const pickRandom = (arr, exclude) => {
  const pool = arr.filter((c) => c.name !== exclude?.name);
  return pool[Math.floor(Math.random() * pool.length)];
};

const isMobile = () => window.innerWidth < 768 || "ontouchstart" in window;

// ─── Starfield ────────────────────────────────────────────────────────────────
function Starfield() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext("2d");
    let animId;
    const stars  = Array.from({ length: 360 }, () => ({
      x: Math.random(), y: Math.random(),
      r: Math.random() * 1.5 + 0.2,
      alpha: Math.random(),
      speed: Math.random() * 0.004 + 0.001,
    }));
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach((s) => {
        s.alpha += s.speed;
        const a = Math.abs(Math.sin(s.alpha));
        ctx.beginPath();
        ctx.arc(s.x * canvas.width, s.y * canvas.height, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${a * 0.9})`;
        ctx.fill();
      });
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);
  return (
    <canvas ref={canvasRef} style={{
      position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none",
      background: "radial-gradient(ellipse at 50% 40%, #07091e 0%, #000005 100%)",
    }} />
  );
}

// ─── Start / Level Select Screen ──────────────────────────────────────────────
function StartScreen({ onStart }) {
  const [selectedLevel, setSelectedLevel] = useState(1);
  const mobile = isMobile();
  return (
    <div style={ss.overlay}>
      <div style={ss.card}>
        {/* Title */}
        <div style={ss.titleRow}>
          <span style={ss.hexIcon}>⬡</span>
          <div>
            <div style={ss.title}>GEO MASTER</div>
            <div style={ss.subtitle}>جيو ماستر · Geography Challenge</div>
          </div>
        </div>

        <div style={ss.divider} />

        {/* Level selector */}
        <div style={ss.sectionLabel}>SELECT DIFFICULTY · اختر المستوى</div>
        <div style={ss.levelRow}>
          {[1, 2].map((lvl) => (
            <button
              key={lvl}
              style={{
                ...ss.levelBtn,
                ...(selectedLevel === lvl ? ss.levelBtnActive : {}),
              }}
              onClick={() => setSelectedLevel(lvl)}
            >
              <div style={ss.levelNum}>Level {lvl}</div>
              <div style={{
                ...ss.levelBadge,
                color: lvl === 1 ? "#69ff84" : "#ff6b6b",
                borderColor: lvl === 1 ? "#69ff8460" : "#ff6b6b60",
              }}>
                {LEVELS[lvl].label} · {LEVELS[lvl].labelAr}
              </div>
              <div style={ss.levelTimer}>⏱ {LEVELS[lvl].timer}s per round</div>
            </button>
          ))}
        </div>

        <div style={ss.divider} />

        {/* Rules */}
        <div style={ss.rules}>
          <div style={ss.ruleItem}>🌍 Tap the correct country on the globe</div>
          <div style={ss.ruleItem}>🔥 Build streaks for bonus points</div>
          <div style={ss.ruleItem}>♥ You have 3 lives — don't waste them</div>
          <div style={ss.ruleItem}>🏷️ Country labels are hidden — stay sharp</div>
        </div>

        {/* Play button */}
        <button
          style={ss.playBtn}
          onClick={() => onStart(selectedLevel)}
        >
          <span style={ss.playAr}>العب</span>
          <span style={ss.playSep}>·</span>
          <span>PLAY</span>
        </button>
      </div>
    </div>
  );
}

const ss = {
  overlay: {
    position: "fixed", inset: 0, zIndex: 30,
    display: "flex", alignItems: "center", justifyContent: "center",
    background: "rgba(0,0,5,0.82)", backdropFilter: "blur(10px)",
  },
  card: {
    background: "linear-gradient(145deg, rgba(6,10,32,0.97) 0%, rgba(10,20,55,0.95) 100%)",
    border: "1px solid rgba(255,215,0,0.4)",
    borderRadius: 18,
    padding: "clamp(28px,5vw,44px) clamp(24px,6vw,52px)",
    width: "min(92vw, 440px)",
    boxShadow: "0 0 80px rgba(255,215,0,0.1), 0 24px 64px rgba(0,0,0,0.85)",
    fontFamily: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
    color: "#e8e8f0",
  },
  titleRow: { display: "flex", alignItems: "center", gap: 16, marginBottom: 18 },
  hexIcon:  { fontSize: 42, color: "#FFD700", textShadow: "0 0 24px #FFD70090", lineHeight: 1 },
  title:    { fontSize: "clamp(22px,5vw,30px)", fontWeight: 800, letterSpacing: "0.14em", color: "#FFD700", textShadow: "0 0 18px #FFD70070" },
  subtitle: { fontSize: 11, color: "#8899bb", letterSpacing: "0.08em", marginTop: 3 },
  divider:  { height: 1, background: "linear-gradient(90deg,transparent,rgba(255,215,0,0.3),transparent)", margin: "16px 0" },
  sectionLabel: { fontSize: 9, letterSpacing: "0.22em", color: "#FFD700", opacity: 0.65, marginBottom: 12 },
  levelRow: { display: "flex", gap: 12, marginBottom: 4 },
  levelBtn: {
    flex: 1, padding: "14px 10px", borderRadius: 10, cursor: "pointer",
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
    color: "#ccc", textAlign: "center", transition: "all 0.2s",
    fontFamily: "inherit",
  },
  levelBtnActive: {
    background: "rgba(255,215,0,0.08)", border: "1px solid rgba(255,215,0,0.45)",
    boxShadow: "0 0 20px rgba(255,215,0,0.12)",
  },
  levelNum:   { fontSize: 13, fontWeight: 700, letterSpacing: "0.1em", color: "#fff", marginBottom: 6 },
  levelBadge: { fontSize: 11, fontWeight: 600, border: "1px solid", borderRadius: 4, padding: "2px 8px", display: "inline-block", marginBottom: 6 },
  levelTimer: { fontSize: 10, color: "#666", letterSpacing: "0.05em" },
  rules: { marginBottom: 20 },
  ruleItem: { fontSize: 12, color: "#99aabb", marginBottom: 7, letterSpacing: "0.02em" },
  playBtn: {
    width: "100%", padding: "16px 0",
    background: "linear-gradient(135deg, #FFD700 0%, #c8960c 60%, #a07800 100%)",
    border: "none", borderRadius: 10, cursor: "pointer",
    fontSize: "clamp(15px,4vw,18px)", fontWeight: 800, letterSpacing: "0.16em",
    color: "#0a0a00", display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
    boxShadow: "0 0 32px rgba(255,215,0,0.35), 0 6px 20px rgba(0,0,0,0.4)",
    fontFamily: "inherit", transition: "transform 0.15s",
  },
  playAr:  { fontSize: "1.1em", fontWeight: 900 },
  playSep: { opacity: 0.5 },
};

// ─── HUD ──────────────────────────────────────────────────────────────────────
function HUD({ mission, score, streak, lives, feedback, round, totalRounds, timeLeft, maxTime }) {
  const pct = (timeLeft / maxTime) * 100;
  const timerColor = timeLeft > maxTime * 0.5 ? "#FFD700" : timeLeft > maxTime * 0.25 ? "#ff9800" : "#ff3d3d";
  const mobile = isMobile();

  return (
    <div style={{ ...hud.panel, ...(mobile ? hud.panelMobile : {}) }}>
      {/* Header */}
      <div style={hud.header}>
        <span style={hud.title}>⬡ GEO MASTER</span>
        <span style={hud.round}>{round}/{totalRounds}</span>
      </div>
      <div style={hud.divider} />

      {/* Mission */}
      <div style={hud.missionLbl}>MISSION · المهمة</div>
      {mission.mode === "mystery" ? (
        <div style={{ marginBottom: 8 }}>
          <div style={{ fontSize: 10, color: "#ff9800", letterSpacing: "0.14em", marginBottom: 5, fontWeight: 700 }}>
            🔎 MYSTERY HINTS
          </div>
          {mission.hints.map((h, i) => (
            <div key={i} style={{ fontSize: 11, color: "#c8d4f0", marginBottom: 4, paddingRight: 6,
              borderRight: "2px solid rgba(255,215,0,0.4)", lineHeight: 1.4 }}>
              {i + 1}. {h}
            </div>
          ))}
        </div>
      ) : mission.mode === "landmark" ? (
        <div style={{ marginBottom: 8 }}>
          <div style={{ fontSize: 10, color: "#69c0ff", letterSpacing: "0.14em", marginBottom: 4, fontWeight: 700 }}>
            🏛 LANDMARK HUNTER
          </div>
          <div style={hud.missionVal}>{mission.clue}</div>
        </div>
      ) : (
        <div style={hud.missionVal}>Find: {mission.display}</div>
      )}

      {/* Timer */}
      <div style={hud.timerTrack}>
        <div style={{
          ...hud.timerFill,
          width: `${pct}%`,
          background: `linear-gradient(90deg, ${timerColor}, #fff6)`,
          boxShadow: `0 0 8px ${timerColor}`,
        }} />
      </div>
      <div style={{ ...hud.timerNum, color: timerColor }}>
        {timeLeft}s {timeLeft <= 5 && timeLeft > 0 ? "⚠️" : ""}
      </div>

      <div style={hud.divider} />

      {/* Stats */}
      <div style={hud.stats}>
        <div style={hud.stat}>
          <div style={hud.statVal}>{score.toLocaleString()}</div>
          <div style={hud.statLbl}>SCORE</div>
        </div>
        <div style={hud.stat}>
          <div style={{ ...hud.statVal, color: streak > 2 ? "#ff9800" : "#FFD700" }}>
            {streak}🔥
          </div>
          <div style={hud.statLbl}>STREAK</div>
        </div>
        <div style={hud.stat}>
          <div style={{ ...hud.statVal, color: "#ff6b6b", letterSpacing: 2 }}>
            {"♥".repeat(lives)}{"♡".repeat(Math.max(0, 3 - lives))}
          </div>
          <div style={hud.statLbl}>LIVES</div>
        </div>
      </div>

      {/* Feedback */}
      {feedback && (
        <div style={{
          ...hud.feedback,
          color: feedback.correct ? "#69ff84" : "#ff6b6b",
          textShadow: `0 0 14px ${feedback.correct ? "#69ff84" : "#ff4444"}`,
        }}>
          {feedback.correct ? `✓ +${feedback.pts}` : "✗ Wrong!"}
          <div style={hud.feedbackSub}>{feedback.msg}</div>
        </div>
      )}
    </div>
  );
}

const hud = {
  panel: {
    position: "fixed", top: 20, right: 20, zIndex: 10,
    width: 220,
    background: "linear-gradient(145deg, rgba(5,10,30,0.93), rgba(10,20,55,0.9))",
    border: "1px solid rgba(255,215,0,0.35)",
    borderRadius: 14,
    padding: "14px 16px",
    boxShadow: "0 0 40px rgba(255,215,0,0.07), 0 8px 32px rgba(0,0,0,0.65)",
    backdropFilter: "blur(14px)",
    color: "#e8e8f0",
    fontFamily: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
  },
  panelMobile: {
    top: 10, right: 10, left: 10, width: "auto",
    borderRadius: 12, padding: "10px 14px",
  },
  header:    { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  title:     { fontSize: 12, fontWeight: 700, letterSpacing: "0.16em", color: "#FFD700", textShadow: "0 0 10px #FFD70080" },
  round:     { fontSize: 10, color: "#777", letterSpacing: "0.1em" },
  divider:   { height: 1, background: "linear-gradient(90deg,transparent,rgba(255,215,0,0.28),transparent)", margin: "7px 0" },
  missionLbl:{ fontSize: 8, letterSpacing: "0.2em", color: "#FFD700", opacity: 0.65, marginBottom: 3 },
  missionVal:{ fontSize: "clamp(15px,4vw,19px)", fontWeight: 800, color: "#fff", letterSpacing: "0.03em", marginBottom: 8, textShadow: "0 0 14px rgba(255,255,255,0.18)" },
  timerTrack:{ height: 5, background: "rgba(255,255,255,0.07)", borderRadius: 3, overflow: "hidden", marginBottom: 4 },
  timerFill: { height: "100%", borderRadius: 3, transition: "width 1s linear, background 0.5s" },
  timerNum:  { fontSize: 13, fontWeight: 700, textAlign: "right", letterSpacing: "0.08em", marginBottom: 5, transition: "color 0.4s" },
  stats:     { display: "flex", justifyContent: "space-between", gap: 6 },
  stat:      { textAlign: "center", flex: 1 },
  statVal:   { fontSize: "clamp(13px,3.5vw,16px)", fontWeight: 700, color: "#FFD700", textShadow: "0 0 8px #FFD70050" },
  statLbl:   { fontSize: 7, letterSpacing: "0.14em", color: "#555", marginTop: 2 },
  feedback:  { marginTop: 10, fontSize: "clamp(13px,3.5vw,15px)", fontWeight: 700, textAlign: "center", letterSpacing: "0.05em" },
  feedbackSub: { fontSize: 10, color: "#aaa", marginTop: 2, fontWeight: 400 },
};

// ─── Game Over ────────────────────────────────────────────────────────────────
function GameOver({ score, onRestart, onMenu }) {
  const navigate = useNavigate();
  const grade = score >= 2800 ? "S" : score >= 1800 ? "A" : score >= 900 ? "B" : "C";
  const gradeColor = { S: "#FFD700", A: "#c0c0c0", B: "#cd7f32", C: "#888" }[grade];
  return (
    <div style={go.overlay}>
      <div style={go.card}>
        <div style={go.title}>MISSION COMPLETE · اكتمل</div>
        <div style={{ ...go.grade, color: gradeColor }}>RANK: {grade}</div>
        <div style={go.score}>{score.toLocaleString()} PTS</div>
        <div style={go.btnRow}>
          <button style={go.restartBtn} onClick={onRestart}>↺ Again</button>
          <button style={go.menuBtn} onClick={onMenu}>⌂ Menu</button>
          <button style={go.exitBtn} onClick={() => navigate("/dashboard")}>← Exit</button>
        </div>
      </div>
    </div>
  );
}

const go = {
  overlay: { position: "fixed", inset: 0, zIndex: 25, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,5,0.78)", backdropFilter: "blur(10px)" },
  card:    { background: "linear-gradient(145deg,rgba(6,10,32,0.97),rgba(10,20,55,0.95))", border: "1px solid rgba(255,215,0,0.45)", borderRadius: 18, padding: "clamp(32px,6vw,50px) clamp(28px,7vw,60px)", textAlign: "center", boxShadow: "0 0 80px rgba(255,215,0,0.12),0 24px 64px rgba(0,0,0,0.8)", fontFamily: "'Segoe UI','Helvetica Neue',Arial,sans-serif" },
  title:   { fontSize: 11, letterSpacing: "0.24em", color: "#FFD700", opacity: 0.8, marginBottom: 10 },
  grade:   { fontSize: "clamp(40px,10vw,52px)", fontWeight: 900, letterSpacing: "0.1em", textShadow: "0 0 32px currentColor", marginBottom: 8 },
  score:   { fontSize: "clamp(22px,5vw,30px)", fontWeight: 700, color: "#fff", letterSpacing: "0.06em", marginBottom: 28 },
  btnRow:  { display: "flex", gap: 14, justifyContent: "center" },
  restartBtn: { padding: "12px 28px", background: "linear-gradient(135deg,#FFD700,#b8860b)", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 800, letterSpacing: "0.14em", color: "#000", cursor: "pointer", boxShadow: "0 0 22px rgba(255,215,0,0.3)", fontFamily: "inherit" },
  menuBtn:    { padding: "12px 24px", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 8, fontSize: 14, fontWeight: 700, letterSpacing: "0.1em", color: "#aaa", cursor: "pointer", fontFamily: "inherit" },
  exitBtn:    { padding: "12px 20px", background: "rgba(255,60,60,0.08)", border: "1px solid rgba(255,80,80,0.25)", borderRadius: 8, fontSize: 13, fontWeight: 700, letterSpacing: "0.1em", color: "#ff8080", cursor: "pointer", fontFamily: "inherit" },
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function GlobeGame() {
  const navigate    = useNavigate();
  const globeRef   = useRef(null);
  const timerRef   = useRef(null);
  const livesRef   = useRef(3);
  const roundRef   = useRef(1);
  const targetRef  = useRef(null);
  const tickingRef = useRef(false);
  const isProcessingClick = useRef(false);   // ← multi-click exploit lock

  const [phase, setPhase]       = useState("menu");  // "menu" | "playing" | "over"
  const [level, setLevel]       = useState(1);
  const [geoData, setGeoData]   = useState(null);
  const [hovered, setHovered]   = useState(null);
  const [target, setTarget]     = useState(null);
  const [score, setScore]       = useState(0);
  const [streak, setStreak]     = useState(0);
  const [lives, setLives]       = useState(3);
  const [round, setRound]       = useState(1);
  const [feedback, setFeedback] = useState(null);
  const [arcs, setArcs]         = useState([]);
  const [rings, setRings]       = useState([]);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isNight, setIsNight]   = useState(false);
  const [globeSize, setGlobeSize] = useState({ w: window.innerWidth, h: window.innerHeight });

  const TOTAL_ROUNDS = 10;
  const maxTime = LEVELS[level]?.timer ?? 30;

  // Keep refs in sync
  useEffect(() => { livesRef.current = lives; }, [lives]);
  useEffect(() => { roundRef.current = round; }, [round]);
  useEffect(() => { targetRef.current = target; }, [target]);

  // Load GeoJSON once
  useEffect(() => {
    fetch(GEOJSON_URL).then((r) => r.json()).then(setGeoData);
  }, []);

  // Responsive globe resize
  useEffect(() => {
    const onResize = () => setGlobeSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // ── Round management ─────────────────────────────────────────────────────────
  const startRound = useCallback((currentTarget, lvl) => {
    // Pick from the full QUESTION_POOL (filter out current country to avoid repeat)
    const pool = QUESTION_POOL.filter(q => q.countryName !== currentTarget?.countryName);
    const next = pool[Math.floor(Math.random() * pool.length)];
    setTarget(next);
    setFeedback(null);
    setTimeLeft(LEVELS[lvl ?? level]?.timer ?? 30);
    tickingRef.current = false;
    isProcessingClick.current = false;    // unlock for the new round
    // BUG FIX: NO camera pan — player must find the country themselves
  }, [level]);

  // ── Timeout (ref so it sees latest state) ───────────────────────────────────
  const handleTimeoutRef = useRef(null);
  handleTimeoutRef.current = () => {
    const t = targetRef.current;
    audio.wrong();
    setStreak(0);
    const nl = livesRef.current - 1;
    setLives(nl);
    setFeedback({ correct: false, pts: 0, msg: `⏱ Time's up! It was ${t?.display}` });
    if (nl <= 0 || roundRef.current >= TOTAL_ROUNDS) {
      setTimeout(() => setPhase("over"), 1400);
    } else {
      setRound((r) => r + 1);
      setTimeout(() => startRound(t), 1500);
    }
  };

  // ── Timer ────────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== "playing" || !target) return;
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        // Ticking sound below 5s
        if (t <= 5 && t > 0 && !tickingRef.current) {
          tickingRef.current = true;
        }
        if (t <= 5 && t > 0 && tickingRef.current) {
          audio.tick();
        }
        if (t <= 1) {
          clearInterval(timerRef.current);
          handleTimeoutRef.current();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
    // eslint-disable-next-line
  }, [target, phase]);

  // ── Click handler ────────────────────────────────────────────────────────────
  const streakRef = useRef(streak);
  useEffect(() => { streakRef.current = streak; }, [streak]);

  const handleCountryClick = useCallback((feat) => {
    // BUG FIX: Instantly lock to prevent multi-click exploit
    if (!targetRef.current || phase !== "playing" || isProcessingClick.current) return;

    const t = targetRef.current;
    const name   = feat?.properties?.NAME   || feat?.properties?.ADMIN || "";
    const nameEn = feat?.properties?.NAME_EN || "";

    // Match against countryName field used in QUESTION_POOL
    const isCorrect =
      name.toLowerCase()   === t.countryName?.toLowerCase() ||
      nameEn.toLowerCase() === t.countryName?.toLowerCase() ||
      name.toLowerCase()   === (t.display    || "").toLowerCase();

    if (isCorrect) {
      // Lock immediately — only one correct click allowed
      isProcessingClick.current = true;
    }

    clearInterval(timerRef.current);
    tickingRef.current = false;

    setTimeLeft((tl) => {
      if (isCorrect) {
        audio.correct();
        const bonus = Math.ceil(tl * (level === 2 ? 18 : 8));
        const currentStreak = streakRef.current;
        const streakBonus = currentStreak >= 2 ? currentStreak * 60 : 0;
        const pts = 100 + bonus + streakBonus;
        const ns = currentStreak + 1;
        setScore((s) => s + pts);
        setStreak(ns);
        setFeedback({ correct: true, pts, msg: ns > 1 ? `${ns}× Streak! 🔥` : "Nice! 🌍" });
        setRings([{ lat: t.lat, lng: t.lng, id: Date.now() }]);
        setTimeout(() => setRings([]), 3000);
        setArcs([{ startLat: t.lat + 45, startLng: t.lng - 70, endLat: t.lat, endLng: t.lng, color: "#FFD700" }]);
        setTimeout(() => setArcs([]), 2500);
        // Brief zoom-in to celebrate the find
        if (globeRef.current) globeRef.current.pointOfView({ lat: t.lat, lng: t.lng, altitude: 1.1 }, 850);
        if (roundRef.current >= TOTAL_ROUNDS) {
          setTimeout(() => setPhase("over"), 2000);
        } else {
          setRound((r) => r + 1);
          setTimeout(() => startRound(t), 2200);
        }
      } else {
        audio.wrong();
        const nl = livesRef.current - 1;
        setLives(nl);
        setStreak(0);
        setFeedback({ correct: false, pts: 0, msg: `That was ${name || "unknown"}` });
        if (nl <= 0 || roundRef.current >= TOTAL_ROUNDS) {
          setTimeout(() => setPhase("over"), 1600);
        } else {
          setRound((r) => r + 1);
          setTimeout(() => startRound(t), 1800);
        }
      }
      return tl;
    });
  }, [phase, level, startRound]);

  // ── Start game ───────────────────────────────────────────────────────────────
  const handleStart = (selectedLevel) => {
    setLevel(selectedLevel);
    setScore(0); setStreak(0); setLives(3); setRound(1);
    setArcs([]); setRings([]); setFeedback(null);
    livesRef.current = 3; roundRef.current = 1;
    setPhase("playing");
    audio.startAmbient();
    // Defer startRound so level state is committed
    setTimeout(() => startRound(null, selectedLevel), 50);
  };

  const handleRestart = () => {
    setScore(0); setStreak(0); setLives(3); setRound(1);
    setArcs([]); setRings([]); setFeedback(null);
    livesRef.current = 3; roundRef.current = 1;
    setPhase("playing");
    setTimeout(() => startRound(null, level), 50);
  };

  const handleMenu = () => {
    audio.stopAmbient();
    clearInterval(timerRef.current);
    setPhase("menu");
    setTarget(null);
  };

  // ── Polygon styles ────────────────────────────────────────────────────────────
  const polyCapColor = useCallback((feat) => {
    const name   = feat?.properties?.NAME || feat?.properties?.ADMIN || "";
    const nameEn = feat?.properties?.NAME_EN || "";
    const t      = targetRef.current;
    const isTarget = t && (
      name.toLowerCase()   === t.countryName?.toLowerCase() ||
      nameEn.toLowerCase() === t.countryName?.toLowerCase()
    );
    const isHov = hovered === feat;
    if (isHov && isTarget) return "rgba(255,215,0,0.60)";
    if (isHov)             return "rgba(80,180,255,0.40)";
    return                        "rgba(30,80,160,0.07)";
  }, [hovered]);

  const polySideColor = useCallback((feat) =>
    hovered === feat ? "rgba(100,200,255,0.55)" : "rgba(60,120,200,0.12)",
  [hovered]);

  const polyStroke = useCallback((feat) => {
    const name   = feat?.properties?.NAME || feat?.properties?.ADMIN || "";
    const nameEn = feat?.properties?.NAME_EN || "";
    const t      = targetRef.current;
    const isTarget = t && (
      name.toLowerCase()   === t.countryName?.toLowerCase() ||
      nameEn.toLowerCase() === t.countryName?.toLowerCase()
    );
    if (isTarget && hovered === feat) return "#FFD700";
    return "#3a7fff";
  }, [hovered]);

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh", overflow: "hidden", fontFamily: "'Segoe UI','Helvetica Neue',Arial,sans-serif" }}>
      <Starfield />

      {/* Globe — always mounted so GeoJSON stays loaded */}
      <div style={{ position: "absolute", inset: 0, zIndex: 1 }}>
        {geoData && (
          <Globe
            ref={globeRef}
            width={globeSize.w}
            height={globeSize.h}
            globeImageUrl={isNight ? TEXTURE_NIGHT : TEXTURE_DAY}
            bumpImageUrl="https://unpkg.com/three-globe@2.31.1/example/img/earth-topology.png"
            cloudsImageUrl={TEXTURE_CLOUDS}
            cloudsOpacity={0.22}
            backgroundColor="rgba(0,0,0,0)"
            showAtmosphere
            atmosphereColor="rgba(80,160,255,0.68)"
            atmosphereAltitude={0.18}
            // Polygons
            polygonsData={geoData.features}
            polygonCapColor={polyCapColor}
            polygonSideColor={polySideColor}
            polygonStrokeColor={polyStroke}
            polygonAltitude={(feat) => (hovered === feat ? 0.02 : 0.006)}
            onPolygonHover={phase === "playing" ? setHovered : undefined}
            onPolygonClick={phase === "playing" ? handleCountryClick : undefined}
            // Labels hidden during gameplay (challenge mode)
            polygonLabel={phase !== "playing"
              ? (feat) => `<div style="font-family:sans-serif;background:#000c;color:#FFD700;padding:4px 10px;border-radius:4px;border:1px solid #FFD70055;font-size:13px">${feat?.properties?.NAME || feat?.properties?.ADMIN}</div>`
              : () => ""
            }
            // Arcs
            arcsData={arcs}
            arcColor="color"
            arcStroke={1.4}
            arcDashLength={0.4}
            arcDashGap={0.2}
            arcDashAnimateTime={1200}
            arcAltitude={0.38}
            // Rings
            ringsData={rings}
            ringColor={() => (t) => `rgba(255,215,0,${1 - t})`}
            ringMaxRadius={6}
            ringPropagationSpeed={3}
            ringRepeatPeriod={700}
          />
        )}
      </div>

      {/* Exit / Back button — always visible */}
      <button
        onClick={() => { audio.stopAmbient(); navigate("/dashboard"); }}
        style={{
          position: "fixed", top: 16, left: 16, zIndex: 15,
          background: "rgba(5,10,30,0.85)", border: "1px solid rgba(255,80,80,0.3)",
          borderRadius: 10, padding: "8px 16px",
          color: "#ff8080", fontSize: 13, fontWeight: 700, letterSpacing: "0.08em",
          cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
          backdropFilter: "blur(8px)", boxShadow: "0 0 16px rgba(255,60,60,0.1)",
        }}
        title="Back to Dashboard"
      >
        ← Exit
      </button>

      {/* Day/Night toggle — only during play */}
      {phase === "playing" && (
        <button
          style={{
            position: "fixed", bottom: 22, right: 22, zIndex: 12,
            background: "rgba(5,10,30,0.85)", border: "1px solid rgba(255,215,0,0.28)",
            borderRadius: "50%", width: 44, height: 44, fontSize: 20,
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
            backdropFilter: "blur(8px)", boxShadow: "0 0 18px rgba(255,215,0,0.1)",
          }}
          onClick={() => setIsNight((n) => !n)}
          title="Toggle Day/Night"
        >
          {isNight ? "☀️" : "🌙"}
        </button>
      )}

      {/* HUD */}
      {phase === "playing" && target && (
        <HUD
          mission={target}
          score={score} streak={streak} lives={lives}
          feedback={feedback} round={round} totalRounds={TOTAL_ROUNDS}
          timeLeft={timeLeft} maxTime={maxTime}
        />
      )}

      {/* Overlays */}
      {phase === "menu" && <StartScreen onStart={handleStart} />}
      {phase === "over"  && <GameOver score={score} onRestart={handleRestart} onMenu={handleMenu} />}
    </div>
  );
}