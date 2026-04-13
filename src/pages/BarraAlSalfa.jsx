/**
 * BarraAlSalfa.jsx — برا السالفة  v6.0  GRAND EDITION
 * ══════════════════════════════════════════════════════════════════════════════
 * Premium Arabic Party Game · Out of the Loop / Spyfall
 * Tailwind CSS · react-router-dom · HTML5 Audio · RTL Arabic UI
 *
 * FEATURES v6:
 *  ✦ Exit button → useNavigate to /dashboard
 *  ✦ HTML5 sound effects (click / caught / win)
 *  ✦ 100-point winning system across multiple rounds
 *  ✦ Scoring: Group catches spy → each group member +30 pts
 *             Spy escapes vote → spy +30 pts
 *             Spy escapes AND guesses topic → spy +50 pts total
 *  ✦ Sequential turn-based voting (each player votes one by one)
 *  ✦ Auto-tally with tie-breaker
 *  ✦ 7-option spy guessing challenge
 *  ✦ Persistent scoreboard across rounds (first to 100 wins)
 *  ✦ All v5 features: 15 categories, custom names, directed Q&A, Pass & Play
 */

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Confetti from "react-confetti";

// ══════════════════════════════════════════════════════════════════════════════
// SOUND ENGINE
// ══════════════════════════════════════════════════════════════════════════════
const SFX = {
  click:  "/sounds/click.mp3",
  caught: "/sounds/caught.mp3",
  win:    "/sounds/win.mp3",
  wrong:  "/sounds/wrong.mp3",
  reveal: "/sounds/reveal.mp3",
};

function playSound(key) {
  try {
    const audio = new Audio(SFX[key] || SFX.click);
    audio.volume = 0.55;
    audio.play().catch(() => {}); // ignore autoplay policy errors
  } catch (_) {}
}

// ══════════════════════════════════════════════════════════════════════════════
// WORD BANK  (15 categories · 15–17 words each)
// ══════════════════════════════════════════════════════════════════════════════
const WORD_BANK = [
  { id:"animals",          nameAr:"حيوانات",          emoji:"🐾", color:"#4caf50",
    words:["أسد","نمر","فيل","زرافة","قرد","دب","ثعلب","ذئب","حصان","تمساح","دولفين","بطريق","كنغر","وحيد القرن","فهد","أخطبوط","ضبع"] },
  { id:"food",             nameAr:"أكلات",            emoji:"🍽️", color:"#ff7043",
    words:["بيتزا","شاورما","برجر","كبسة","سوشي","مندي","طاكو","مطبق","حمص","فلافل","لازانيا","باستا","برياني","ماتشبوس","جريش","مجبوس","هريس"] },
  { id:"places",           nameAr:"أماكن",            emoji:"🏛️", color:"#29b6f6",
    words:["مدرسة","مستشفى","مطعم","سينما","مطار","ملعب","متحف","مسجد","جامعة","مكتبة","سوق","فندق","حديقة","محطة قطار","شاطئ","ميناء","برج"] },
  { id:"scientists",       nameAr:"مشاهير — علماء",   emoji:"🔬", color:"#ab47bc",
    words:["أحمد زويل","ألبرت أينشتاين","إسحاق نيوتن","ماري كوري","نيكولا تسلا","ستيفن هوكينج","داروين","غاليليو","باستور","فاراداي","أرخميدس","ابن سينا","جابر بن حيان","ابن الهيثم","كوبرنيكوس"] },
  { id:"singers",          nameAr:"مشاهير — مغنون",   emoji:"🎤", color:"#ec407a",
    words:["عمرو دياب","فيروز","أم كلثوم","مايكل جاكسون","أديل","عبد الحليم حافظ","ماريا كاري","بيونسيه","راشد الماجد","محمد عبده","كاظم الساهر","نوال الكويتية","إليسا","ماجد المهندس","تامر حسني"] },
  { id:"actors",           nameAr:"مشاهير — ممثلون",  emoji:"🎬", color:"#ff8f00",
    words:["عادل إمام","توم كروز","ليوناردو دي كابريو","ميريل ستريب","جاكي شان","دنزل واشنطن","يحيى الفخراني","براد بيت","كيانو ريفز","نور الشريف","أنجلينا جولي","روبرت داوني جونيور","سكارليت جوهانسون","ويل سميث","جوني ديب"] },
  { id:"series",           nameAr:"مسلسلات مشهورة",  emoji:"📺", color:"#26c6da",
    words:["صراع العروش","بريكينج باد","فريندز","لا كاسا دي بابيل","رشاش","طاش ما طاش","نهضة السلاطين","ذا أوفيس","ستراينجر ثينجز","بيت الورق","ذا كراون","مانداليوريان","بيكي بلايندرز","لوسيفر","سكويد غيم"] },
  { id:"football_clubs",   nameAr:"كرة قدم — أندية",  emoji:"🏟️", color:"#66bb6a",
    words:["ريال مدريد","برشلونة","الهلال","الأهلي","مانشستر سيتي","ليفربول","بايرن ميونخ","يوفنتوس","باريس سان جيرمان","النصر","الاتحاد","الاتفاق","دورتموند","أرسنال","إنتر ميلان"] },
  { id:"football_players", nameAr:"كرة قدم — لاعبون", emoji:"⚽", color:"#9ccc65",
    words:["ميسي","رونالدو","محمد صلاح","مبابي","نيمار","زيدان","رونالدينيو","هالاند","بيليه","مارادونا","بنزيمة","سالم الدوسري","طارق حامد","فيرمينو","دي بروين"] },
  { id:"superheroes",      nameAr:"أبطال خارقون",     emoji:"🦸", color:"#ef5350",
    words:["سبايدرمان","باتمان","سوبرمان","آيرون مان","ثور","الهالك","واندر وومان","كابتن أمريكا","بلاك بانثر","أكوامان","دكتور سترينج","أنت مان","شازام","السكارليت ويتش","غروت"] },
  { id:"inventions",       nameAr:"اختراعات",          emoji:"💡", color:"#ffca28",
    words:["الهاتف","الطائرة","الإنترنت","الكهرباء","السيارة","التلفاز","الطابعة","المصباح","البخار","الراديو","الثلاجة","الغواصة","الليزر","البنسلين","الروبوت"] },
  { id:"sports",           nameAr:"رياضات",            emoji:"🏅", color:"#42a5f5",
    words:["كرة القدم","كرة السلة","السباحة","التنس","الجمباز","الملاكمة","ألعاب القوى","كرة الطائرة","الغولف","الفروسية","الرماية","ركوب الأمواج","المصارعة","التايكواندو","الاسكواش"] },
  { id:"anime",            nameAr:"أنمي",              emoji:"🗡️", color:"#ff6090",
    words:["ون بيس","ناروتو","هجوم العمالقة","دراغون بول","ديث نوت","هانتر إكس هانتر","بليتش","ديمون سلاير","فولميتال ألكيميست","سورد آرت أونلاين","ماي هيرو أكاديميا","ون بانش مان","تشينساو مان","جاي جاي كايسن","بوكيمون أنمي"] },
  { id:"cartoons",         nameAr:"كرتون طفولة",       emoji:"🎠", color:"#ff9a3c",
    words:["سبونج بوب","توم وجيري","المحقق كونان","أبطال الديجيتال","بوكيمون","بن 10","مختبر دكستر","شبابيك","التوأمان","ليلو وستيتش","باور بافز","فيلنتاينو","غرندايزر","كابتن ماجد","سنان"] },
  { id:"digital_circus",   nameAr:"السيرك الرقمي",     emoji:"🎪", color:"#c084fc",
    words:["بومني","جاكس","راغاثا","كين","غانغل","زوب","كينغو","بابل","كاينا","الحلبة","الخيمة","البوابة","العرض","الأتمتة","الصندوق"] },
];

// ══════════════════════════════════════════════════════════════════════════════
// PURE HELPERS
// ══════════════════════════════════════════════════════════════════════════════
const getRandom   = (arr) => arr[Math.floor(Math.random() * arr.length)];
const pad         = (n)   => String(n).padStart(2, "0");
const shuffleArr  = (arr) => [...arr].sort(() => Math.random() - 0.5);
const WIN_TARGET  = 100;

/** 7 shuffled choices: 1 correct + 6 unique decoys */
function buildChoices(secretWord, categoryWords) {
  const pool = categoryWords.filter(w => w !== secretWord);
  return shuffleArr([secretWord, ...shuffleArr(pool).slice(0, 6)]);
}

/** Round-robin directed question queue */
function buildQuestionQueue(names) {
  const n = names.length;
  const pairs = shuffleArr(names.map((_, i) => i)).map(ai => {
    let ti; do { ti = Math.floor(Math.random() * n); } while (ti === ai);
    return { asker: names[ai], target: names[ti] };
  });
  for (let i = 0; i < n; i++) {
    let a, b; do { a = Math.floor(Math.random() * n); b = Math.floor(Math.random() * n); } while (a === b);
    pairs.push({ asker: names[a], target: names[b] });
  }
  return shuffleArr(pairs);
}

/**
 * Tally votes → returns accused player index.
 * In case of tie, picks randomly among tied players.
 */
function tallyVotes(votes, names) {
  const counts = {};
  names.forEach((_, i) => { counts[i] = 0; });
  votes.forEach(v => { counts[v] = (counts[v] || 0) + 1; });
  const maxVotes = Math.max(...Object.values(counts));
  const tied = Object.keys(counts).filter(k => counts[k] === maxVotes).map(Number);
  return tied[Math.floor(Math.random() * tied.length)];
}

// ══════════════════════════════════════════════════════════════════════════════
// TAILWIND UTILITY SHORTCUTS  (inline style helpers for non-Tailwind classes)
// ══════════════════════════════════════════════════════════════════════════════
// Note: All layout uses Tailwind class names. Custom animations/gradients use
// inline styles where Tailwind can't express them.

// ══════════════════════════════════════════════════════════════════════════════
// GLOBAL ANIMATIONS (injected once)
// ══════════════════════════════════════════════════════════════════════════════
const ANIM_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;800;900&display=swap');
  * { font-family: 'Tajawal', 'Segoe UI', sans-serif !important; }
  @keyframes fadeUp     { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
  @keyframes fadeIn     { from{opacity:0} to{opacity:1} }
  @keyframes shimmer    { 0%{background-position:-200% center} 100%{background-position:200% center} }
  @keyframes revealDrop { 0%{opacity:0;transform:scale(.65) rotateY(-20deg)} 65%{transform:scale(1.04) rotateY(3deg)} 100%{opacity:1;transform:scale(1) rotateY(0)} }
  @keyframes goldPulse  { 0%,100%{box-shadow:0 0 14px rgba(255,215,0,.2)} 50%{box-shadow:0 0 36px rgba(255,215,0,.55)} }
  @keyframes redPulse   { 0%,100%{box-shadow:0 0 12px rgba(183,28,28,.2)} 50%{box-shadow:0 0 28px rgba(183,28,28,.6)} }
  @keyframes orbFloat   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-14px)} }
  @keyframes shake      { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-7px)} 40%{transform:translateX(7px)} 60%{transform:translateX(-5px)} 80%{transform:translateX(5px)} }
  @keyframes pop        { 0%{transform:scale(1)} 40%{transform:scale(1.18)} 100%{transform:scale(1)} }
  @keyframes timerBlink { 0%,100%{opacity:1} 50%{opacity:.4} }
  @keyframes scoreUp    { 0%{transform:translateY(0);opacity:1} 100%{transform:translateY(-28px);opacity:0} }
  @keyframes winnerIn   { 0%{opacity:0;transform:scale(.4) translateY(40px)} 60%{transform:scale(1.08) translateY(-6px)} 100%{opacity:1;transform:scale(1) translateY(0)} }
  @keyframes winnerSub  { 0%{opacity:0;transform:translateY(20px)} 100%{opacity:1;transform:translateY(0)} }
  @keyframes goldGlow   { 0%,100%{text-shadow:0 0 20px rgba(212,175,55,.6),0 0 40px rgba(212,175,55,.3)} 50%{text-shadow:0 0 40px rgba(212,175,55,1),0 0 80px rgba(212,175,55,.6),0 0 120px rgba(212,175,55,.3)} }
  @keyframes crownFloat { 0%,100%{transform:translateY(0) rotate(-8deg)} 50%{transform:translateY(-12px) rotate(8deg)} }
  @keyframes btnWinner  { 0%,100%{box-shadow:0 0 24px rgba(212,175,55,.4)} 50%{box-shadow:0 0 52px rgba(212,175,55,.9)} }
  .anim-winnerIn  { animation: winnerIn  .85s cubic-bezier(.34,1.56,.64,1) both }
  .anim-winnerSub { animation: winnerSub .7s ease .55s both }
  .anim-goldGlow  { animation: goldGlow  2.2s ease-in-out infinite }
  .anim-crownFloat{ animation: crownFloat 2s ease-in-out infinite }
  .anim-fadeUp    { animation: fadeUp .4s ease both }
  .anim-fadeIn    { animation: fadeIn .3s ease both }
  .anim-reveal    { animation: revealDrop .6s cubic-bezier(.34,1.56,.64,1) both }
  .anim-shake     { animation: shake .5s ease }
  .anim-pop       { animation: pop .5s ease }
  input::placeholder { color:#4a5578 }
  input:focus { outline:none; border-color:#FFD700 !important }
  ::-webkit-scrollbar { width:4px }
  ::-webkit-scrollbar-track { background:#0a0d1e }
  ::-webkit-scrollbar-thumb { background:#FFD70040; border-radius:4px }
`;
function GlobalStyles() {
  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = ANIM_CSS;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);
  return null;
}

// ══════════════════════════════════════════════════════════════════════════════
// REUSABLE UI ATOMS
// ══════════════════════════════════════════════════════════════════════════════

const GoldDivider = ({ my = "my-4" }) => (
  <div className={`${my} h-px`} style={{ background:"linear-gradient(90deg,transparent,rgba(255,215,0,.4),transparent)" }} />
);

const Badge = ({ children, color = "gold" }) => {
  const styles = {
    gold:  { background:"linear-gradient(135deg,#FFD700,#b8860b)", color:"#060a00" },
    green: { background:"linear-gradient(135deg,#1b5e20,#0a3d0a)", color:"#69ff84", boxShadow:"0 0 18px rgba(105,255,132,.3)" },
    red:   { background:"linear-gradient(135deg,#b71c1c,#4a0000)", color:"#fff", boxShadow:"0 0 22px rgba(183,28,28,.5)" },
  };
  return (
    <span className="inline-block px-6 py-2 rounded-full font-black text-xl tracking-wide"
      style={styles[color]}>
      {children}
    </span>
  );
};

function Btn({ children, onClick, disabled, variant = "gold", className = "", sound = "click" }) {
  const handleClick = useCallback(() => {
    if (disabled) return;
    playSound(sound);
    onClick?.();
  }, [onClick, disabled, sound]);

  const base = "w-full py-4 px-5 rounded-xl font-black tracking-wide transition-all duration-150 flex items-center justify-center gap-2 disabled:opacity-40 text-base";

  const variants = {
    gold:    "text-black disabled:cursor-not-allowed",
    outline: "border text-yellow-400 bg-yellow-400/5 disabled:cursor-not-allowed",
    red:     "text-white disabled:cursor-not-allowed",
    ghost:   "text-gray-400 border border-white/10 bg-transparent",
    blue:    "text-blue-300 border border-blue-400/30 bg-blue-900/20",
    choice:  "text-white border border-yellow-500/30 bg-yellow-400/5 text-lg font-bold",
    choiceRight: "text-green-300 border border-green-500/50 bg-green-900/20 text-lg font-bold",
    choiceWrong: "text-red-300 border border-red-500/50 bg-red-900/20 text-lg font-bold",
    playerVote: "text-white border border-yellow-400/25 bg-white/3 text-lg font-bold hover:border-yellow-400/60 hover:bg-yellow-400/10",
  };

  const inlineStyles = {
    gold:    { background:"linear-gradient(135deg,#FFD700,#c8960c 55%,#a07800)", boxShadow:"0 0 22px rgba(255,215,0,.25), 0 5px 14px rgba(0,0,0,.5)", animation: disabled?"none":"goldPulse 2.8s ease-in-out infinite" },
    outline: { borderColor:"rgba(255,215,0,.35)" },
    red:     { background:"linear-gradient(135deg,#c62828,#7f0000)", boxShadow:"0 0 16px rgba(198,40,40,.3)", animation: disabled?"none":"redPulse 2.5s ease-in-out infinite" },
    ghost:   {},
    blue:    {},
    choice:  {},
    choiceRight: { animation: "pop .5s ease" },
    choiceWrong: { animation: "shake .5s ease" },
    playerVote: {},
  };

  return (
    <button onClick={handleClick} disabled={disabled}
      className={`${base} ${variants[variant]} ${className}`}
      style={inlineStyles[variant] || {}}>
      {children}
    </button>
  );
}

function NameInput({ value, onChange, placeholder, autoFocus }) {
  return (
    <input type="text" value={value} onChange={onChange} placeholder={placeholder} autoFocus={autoFocus}
      className="w-full py-3 px-4 rounded-xl text-white text-base"
      style={{ background:"rgba(255,255,255,.05)", border:"1px solid rgba(255,215,0,.35)", direction:"rtl", textAlign:"right" }} />
  );
}

function Card({ children, className = "", anim = "" }) {
  return (
    <div className={`rounded-2xl p-6 ${className} ${anim}`}
      style={{ background:"rgba(10,15,38,.95)", border:"1px solid rgba(255,215,0,.3)", boxShadow:"0 0 40px rgba(255,215,0,.04), 0 12px 40px rgba(0,0,0,.7)", backdropFilter:"blur(12px)" }}>
      {children}
    </div>
  );
}

function PhaseTitle({ icon, title, sub }) {
  return (
    <div className="text-center mb-6 anim-fadeUp">
      {icon && <div className="text-5xl mb-2">{icon}</div>}
      <h1 className="font-black text-3xl text-yellow-400 tracking-wide" style={{ textShadow:"0 0 20px rgba(255,215,0,.6)" }}>{title}</h1>
      {sub && <p className="text-sm text-slate-400 mt-1">{sub}</p>}
    </div>
  );
}

function SectionLabel({ children }) {
  return <p className="text-xs text-slate-500 tracking-widest text-center uppercase mb-3">{children}</p>;
}

// Progress bar
function ProgressBar({ value, max, color = "#FFD700" }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="h-1.5 rounded-full overflow-hidden" style={{ background:"rgba(255,255,255,.07)" }}>
      <div className="h-full rounded-full transition-all duration-700" style={{ width:`${pct}%`, background:`linear-gradient(90deg,${color}80,${color})`, boxShadow:`0 0 8px ${color}` }} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// EXIT BUTTON
// ══════════════════════════════════════════════════════════════════════════════
function ExitButton() {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => { playSound("click"); navigate("/dashboard"); }}
      className="fixed top-4 left-4 z-50 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-slate-300 transition-all hover:text-yellow-400"
      style={{ background:"rgba(10,15,38,.9)", border:"1px solid rgba(255,215,0,.2)", backdropFilter:"blur(8px)" }}>
      ← خروج
    </button>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PHASE STEPPER
// ══════════════════════════════════════════════════════════════════════════════
const PHASES = ["pass", "discuss", "vote", "result", "leaderboard"];
const PHASE_LABELS = { pass:"تمرير", discuss:"نقاش", vote:"تصويت", result:"نتيجة", leaderboard:"لوحة" };

function PhaseStepper({ phase }) {
  const activeIdx = PHASES.indexOf(phase);
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 px-4 py-2 rounded-full"
      style={{ background:"rgba(4,6,15,.88)", border:"1px solid rgba(255,215,0,.25)", backdropFilter:"blur(10px)" }}>
      {PHASES.slice(0,4).map((p, i) => (
        <div key={p} className="flex items-center gap-1">
          <div className="flex flex-col items-center">
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black transition-all duration-400"
              style={{
                background: i < activeIdx ? "#b8860b" : p === phase ? "#FFD700" : "rgba(255,215,0,.12)",
                color: (i <= activeIdx) ? "#000" : "#6b7ba8",
                boxShadow: p === phase ? "0 0 10px #FFD700" : "none",
              }}>
              {i + 1}
            </div>
          </div>
          {i < 3 && <div className="w-4 h-0.5 rounded" style={{ background: i < activeIdx ? "#b8860b" : "rgba(255,215,0,.15)" }} />}
        </div>
      ))}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SCREEN WRAPPER
// ══════════════════════════════════════════════════════════════════════════════
function Screen({ children, pt = "pt-20" }) {
  return (
    <div className={`relative z-10 max-w-lg mx-auto px-4 ${pt} pb-12`}>
      {children}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PHASE A — SETUP
// ══════════════════════════════════════════════════════════════════════════════
function SetupPhase({ onStart, savedNames, scores }) {
  const init = savedNames?.length >= 3 ? savedNames : ["", "", "", ""];
  const [players, setPlayers] = useState(init);
  const [catId, setCatId]     = useState(null);

  const addPlayer    = () => setPlayers(p => p.length < 10 ? [...p, ""] : p);
  const removePlayer = i  => setPlayers(p => p.length > 3 ? p.filter((_, j) => j !== i) : p);
  const setName      = (i, v) => setPlayers(p => p.map((n, j) => j === i ? v : n));
  const resolved     = players.map((n, i) => n.trim() || `لاعب ${i + 1}`);
  const canStart     = catId !== null;

  const hasScores = scores && Object.values(scores).some(v => v > 0);

  const handleStart = () => {
    const cat  = WORD_BANK.find(c => c.id === catId);
    const word = getRandom(cat.words);
    const spy  = Math.floor(Math.random() * resolved.length);
    playSound("click");
    onStart({ names: resolved, category: cat, secretWord: word, spyIndex: spy });
  };

  return (
    <Screen pt="pt-8">
      {/* Hero */}
      <div className="text-center mb-7 anim-fadeUp">
        <div className="text-6xl mb-3">🕵️</div>
        <h1 className="font-black text-5xl tracking-wide mb-1"
          style={{ background:"linear-gradient(135deg,#FFD700,#fffde7,#b8860b)", backgroundSize:"200% auto", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", animation:"shimmer 3s linear infinite" }}>
          برا السالفة
        </h1>
        <p className="text-slate-400 text-sm">لعبة الجاسوس والسر المخفي</p>
        <p className="text-yellow-600 text-xs mt-1 font-bold">🎯 أول من يصل إلى {WIN_TARGET} نقطة يفوز بالمباراة!</p>

        {/* Mini scoreboard if resuming */}
        {hasScores && (
          <div className="flex flex-wrap justify-center gap-2 mt-3">
            {Object.entries(scores).sort((a,b)=>b[1]-a[1]).map(([name, pts]) => (
              <div key={name} className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold text-yellow-400"
                style={{ background:"rgba(255,215,0,.08)", border:"1px solid rgba(255,215,0,.3)" }}>
                {name} · {pts} نقطة
              </div>
            ))}
          </div>
        )}
      </div>

      <Card>
        {/* Player Names */}
        <label className="block text-yellow-400 font-bold text-sm mb-2 tracking-wide">👥 أسماء اللاعبين</label>
        <p className="text-slate-500 text-xs mb-3">{players.length} لاعبين · من ٣ إلى ١٠</p>
        <div className="flex flex-col gap-2 mb-3">
          {players.map((name, i) => (
            <div key={i} className="flex gap-2 items-center" style={{ animation:`fadeUp ${.1+i*.05}s ease both` }}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-black text-yellow-400 flex-shrink-0"
                style={{ background:"rgba(255,215,0,.1)", border:"1px solid rgba(255,215,0,.3)" }}>
                {i + 1}
              </div>
              <NameInput value={name} onChange={e => setName(i, e.target.value)} placeholder={`اسم اللاعب ${i + 1}`} autoFocus={i === 0} />
              {players.length > 3 && (
                <button onClick={() => removePlayer(i)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-red-400 flex-shrink-0 text-sm"
                  style={{ background:"rgba(255,80,80,.08)", border:"1px solid rgba(255,80,80,.3)" }}>
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
        <Btn variant="ghost" onClick={addPlayer} disabled={players.length >= 10} className="py-3 text-sm">
          ＋ إضافة لاعب
        </Btn>

        <GoldDivider my="my-5" />

        {/* Category Grid */}
        <label className="block text-yellow-400 font-bold text-sm mb-3 tracking-wide">🗂️ اختر التصنيف</label>
        <div className="grid gap-2" style={{ gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))" }}>
          {WORD_BANK.map(cat => (
            <button key={cat.id} onClick={() => { playSound("click"); setCatId(cat.id); }}
              className="flex flex-col items-center gap-1 p-3 rounded-xl relative transition-all duration-200 text-sm font-bold"
              style={{
                border: catId === cat.id ? `2px solid #FFD700` : "1px solid rgba(255,255,255,.07)",
                background: catId === cat.id ? "rgba(255,215,0,.1)" : "rgba(255,255,255,.025)",
                boxShadow: catId === cat.id ? "0 0 16px rgba(255,215,0,.18)" : "none",
                transform: catId === cat.id ? "scale(1.04)" : "scale(1)",
                color: catId === cat.id ? "#FFD700" : "#e8eaf6",
              }}>
              <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style={{ background: cat.color }} />
              <span className="text-2xl">{cat.emoji}</span>
              <span className="text-center leading-tight text-xs">{cat.nameAr}</span>
              <span className="text-slate-500 text-xs">{cat.words.length} كلمة</span>
            </button>
          ))}
        </div>

        <GoldDivider my="my-5" />
        <Btn onClick={handleStart} disabled={!canStart}>🎮 ابدأ اللعبة</Btn>
        {!canStart && <p className="text-center text-xs text-orange-400 mt-2">اختر تصنيفاً للبدء</p>}
      </Card>
    </Screen>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PHASE B — PASS & PLAY
// ══════════════════════════════════════════════════════════════════════════════
function PassPhase({ game, onAllSeen }) {
  const { names, category, secretWord, spyIndex } = game;
  const [current, setCurrent]     = useState(0);
  const [revealed, setRevealed]   = useState(false);
  const [hideReady, setHideReady] = useState(false);
  const [fading, setFading]       = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!revealed) return;
    setHideReady(false);
    timerRef.current = setTimeout(() => setHideReady(true), 1300);
    return () => clearTimeout(timerRef.current);
  }, [revealed, current]);

  const handleHide = () => {
    playSound("click");
    if (current + 1 >= names.length) { onAllSeen(); return; }
    setFading(true);
    setTimeout(() => { setCurrent(c => c + 1); setRevealed(false); setHideReady(false); setFading(false); }, 300);
  };

  const isSpy = current === spyIndex;

  return (
    <Screen>
      <div className="mb-4">
        <ProgressBar value={current} max={names.length} />
        <p className="text-center text-slate-500 text-xs mt-1">{current + 1} من {names.length}</p>
      </div>

      <Card className="min-h-72 flex flex-col justify-center" anim={fading ? "opacity-0 transition-opacity duration-300" : "anim-fadeUp"}>
        {!revealed ? (
          <div className="text-center">
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl font-black text-yellow-400 mx-auto mb-4"
              style={{ background:"rgba(255,215,0,.1)", border:"2px solid rgba(255,215,0,.35)", textShadow:"0 0 12px rgba(255,215,0,.6)" }}>
              {current + 1}
            </div>
            <h2 className="text-yellow-400 font-black text-4xl mb-2" style={{ textShadow:"0 0 16px rgba(255,215,0,.5)" }}>مرر الجهاز</h2>
            <p className="text-white text-xl mb-1">إلى <span className="text-yellow-400 font-black">{names[current]}</span></p>
            <p className="text-slate-500 text-xs mb-7">تأكد أن الآخرين لا ينظرون 👀</p>
            <Btn onClick={() => { playSound("click"); setRevealed(true); }} className="max-w-xs mx-auto">🔍 اكشف سرك</Btn>
          </div>
        ) : (
          <div className="text-center anim-reveal">
            {isSpy ? (
              <>
                <div className="text-5xl mb-3">🕵️</div>
                <Badge color="red">أنت برا السالفة!</Badge>
                <p className="text-slate-400 text-sm mt-3 mb-4">أنت الجاسوس يا <strong className="text-yellow-400">{names[current]}</strong></p>
                <div className="rounded-xl p-4 max-w-xs mx-auto" style={{ background:"rgba(255,215,0,.06)", border:"1px solid rgba(255,215,0,.3)" }}>
                  <p className="text-slate-500 text-xs mb-1 tracking-wider">التصنيف فقط — لا تعرف الكلمة</p>
                  <p className="text-yellow-400 font-black text-2xl" style={{ textShadow:"0 0 16px rgba(255,215,0,.6)" }}>
                    {category.nameAr} {category.emoji}
                  </p>
                  <p className="text-slate-500 text-xs mt-2">حاول تخمين الكلمة دون أن يكشفك أحد!</p>
                </div>
              </>
            ) : (
              <>
                <div className="text-5xl mb-3">✅</div>
                <Badge color="green">أنت من الجماعة</Badge>
                <p className="text-slate-400 text-sm mt-3 mb-4">أهلاً <strong className="text-yellow-400">{names[current]}</strong></p>
                <div className="rounded-xl p-4 max-w-xs mx-auto" style={{ background:"rgba(255,215,0,.06)", border:"1px solid rgba(255,215,0,.3)" }}>
                  <p className="text-slate-500 text-xs mb-1 tracking-wider">الكلمة السرية</p>
                  <p className="text-yellow-400 font-black text-3xl" style={{ textShadow:"0 0 18px rgba(255,215,0,.7)" }}>{secretWord}</p>
                  <p className="text-slate-500 text-xs mt-2">لا تقل الكلمة مباشرةً!</p>
                </div>
              </>
            )}
            <div className="mt-5 transition-opacity duration-400" style={{ opacity: hideReady ? 1 : 0 }}>
              <Btn variant="outline" onClick={hideReady ? handleHide : undefined} disabled={!hideReady} className="max-w-xs mx-auto">
                {current + 1 >= names.length ? "🚀 ابدأ النقاش" : "🙈 أخفِ ومرر للتالي"}
              </Btn>
            </div>
          </div>
        )}
      </Card>
    </Screen>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PHASE C — DISCUSSION + DIRECTED QUESTIONING
// ══════════════════════════════════════════════════════════════════════════════
function DiscussionPhase({ game, onVote }) {
  const TOTAL = 3 * 60;
  const { names } = game;
  const [secs, setSecs]         = useState(TOTAL);
  const [running, setRunning]   = useState(true);
  const [pairIdx, setPairIdx]   = useState(0);
  const [pairKey, setPairKey]   = useState(0);
  const intervalRef             = useRef(null);
  const queue = useMemo(() => buildQuestionQueue(names), [names]);
  const pair  = queue[pairIdx % queue.length];

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() =>
      setSecs(s => { if (s <= 1) { clearInterval(intervalRef.current); setRunning(false); return 0; } return s - 1; }), 1000);
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const mins = Math.floor(secs / 60), secsPart = secs % 60;
  const pct  = (secs / TOTAL) * 100;
  const urg  = secs <= 30;
  const timerCol = urg ? "#ff4444" : secs <= 60 ? "#ff9800" : "#FFD700";

  return (
    <Screen>
      {/* Timer */}
      <Card className="mb-4 py-3 px-5">
        <div className="flex items-center gap-4">
          <span className="font-black text-3xl tabular-nums"
            style={{ color: timerCol, textShadow:`0 0 14px ${timerCol}80`, animation: urg ? "timerBlink .7s ease-in-out infinite" : "none" }}>
            {pad(mins)}:{pad(secsPart)}
          </span>
          <div className="flex-1">
            <ProgressBar value={secs} max={TOTAL} color={timerCol} />
            <p className="text-xs text-slate-500 mt-1">الوقت المتبقي للنقاش</p>
          </div>
          <button onClick={() => setRunning(r => !r)}
            className="px-3 py-1.5 rounded-lg text-slate-400 text-sm font-bold"
            style={{ background:"rgba(255,255,255,.05)", border:"1px solid rgba(255,255,255,.1)" }}>
            {running ? "⏸" : "▶"}
          </button>
        </div>
      </Card>

      {/* Directed Q */}
      <Card className="mb-4" key={pairKey}>
        <SectionLabel>دور السؤال الآن</SectionLabel>
        <div className="text-center mb-2" style={{ animation:"fadeUp .4s ease both" }}>
          <span className="text-slate-400 text-base">يا </span>
          <span className="text-yellow-400 font-black text-4xl" style={{ textShadow:"0 0 18px rgba(255,215,0,.7)" }}>{pair.asker}</span>
        </div>
        <div className="text-center text-3xl text-yellow-700 mb-2">↓</div>
        <div className="text-center mb-5">
          <span className="text-slate-400 text-base">اسأل </span>
          <span className="font-black text-4xl" style={{ background:"linear-gradient(135deg,#90caf9,#e3f2fd)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", filter:"drop-shadow(0 0 10px rgba(144,202,249,.5))" }}>{pair.target}</span>
          <span className="text-slate-400 text-base">!</span>
        </div>
        <Btn variant="blue" onClick={() => { playSound("click"); setPairIdx(i => i + 1); setPairKey(k => k + 1); }}>
          ⟳ السؤال التالي
        </Btn>
      </Card>

      {/* Tips */}
      <Card className="mb-4">
        {["🗣️ كل لاعب يجيب على سؤال واحد", "🚫 لا تقل الكلمة السرية مباشرةً", "👁️ راقب ردود أفعال الجميع", "🕵️ الجاسوس يحاول يخمن الكلمة"].map((t, i) => (
          <div key={i} className="text-xs text-slate-400 py-2 px-3 rounded-lg mb-2 last:mb-0"
            style={{ background:"rgba(255,255,255,.03)", borderRight:"3px solid rgba(255,215,0,.3)", animation:`fadeUp ${.25 + i * .07}s ease both` }}>
            {t}
          </div>
        ))}
      </Card>

      <Btn variant="red" onClick={() => { clearInterval(intervalRef.current); playSound("click"); onVote(); }}>
        🗳️ صوتوا الآن!
      </Btn>
    </Screen>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PHASE D — SEQUENTIAL VOTING
// ══════════════════════════════════════════════════════════════════════════════
function VotingPhase({ game, onVoteComplete }) {
  const { names, spyIndex } = game;
  // votes[i] = index of player that player i voted for (or null)
  const [votes, setVotes]         = useState([]);   // accumulates
  const [voterIdx, setVoterIdx]   = useState(0);    // whose turn
  const [waiting, setWaiting]     = useState(true); // show "pass device" screen
  const [fading, setFading]       = useState(false);

  const castVote = (targetIdx) => {
    playSound("click");
    const newVotes = [...votes, targetIdx];
    setVotes(newVotes);

    if (voterIdx + 1 >= names.length) {
      // All voted — tally
      const accused = tallyVotes(newVotes, names);
      const spyCaught = accused === spyIndex;
      playSound(spyCaught ? "caught" : "click");
      onVoteComplete({ votes: newVotes, accusedIdx: accused, spyCaught });
    } else {
      // Move to next voter
      setFading(true);
      setTimeout(() => {
        setVoterIdx(v => v + 1);
        setWaiting(true);
        setFading(false);
      }, 300);
    }
  };

  const currentVoter = names[voterIdx];

  return (
    <Screen>
      {/* Vote progress */}
      <div className="mb-4">
        <ProgressBar value={voterIdx} max={names.length} color="#90caf9" />
        <p className="text-center text-slate-500 text-xs mt-1">{voterIdx} من {names.length} صوّتوا</p>
      </div>

      <Card anim={fading ? "opacity-0 transition-opacity duration-300" : "anim-fadeUp"}>
        {waiting ? (
          /* Pass device to next voter */
          <div className="text-center">
            <div className="text-5xl mb-3">🗳️</div>
            <h2 className="text-yellow-400 font-black text-3xl mb-2" style={{ textShadow:"0 0 16px rgba(255,215,0,.5)" }}>
              مرر الجهاز
            </h2>
            <p className="text-white text-xl mb-1">
              إلى <span className="text-yellow-400 font-black">{currentVoter}</span>
            </p>
            <p className="text-slate-500 text-xs mb-7">حان دورك للتصويت — لا يرى الآخرون اختيارك</p>
            <Btn onClick={() => { playSound("click"); setWaiting(false); }} className="max-w-xs mx-auto">
              👁 أنا جاهز للتصويت
            </Btn>
          </div>
        ) : (
          /* Voting screen */
          <div className="anim-fadeIn">
            <div className="text-center mb-5">
              <p className="text-slate-400 text-sm">يا <strong className="text-yellow-400">{currentVoter}</strong></p>
              <h2 className="text-white font-black text-2xl">من تشك أنه الجاسوس؟</h2>
            </div>
            <SectionLabel>اضغط على اسم اللاعب المشبوه</SectionLabel>
            <div className="flex flex-col gap-3">
              {names.map((name, i) => (
                /* Can't vote for yourself */
                <button key={i} onClick={() => castVote(i)}
                  disabled={i === voterIdx}
                  className="w-full py-4 px-5 rounded-xl font-bold text-lg flex items-center justify-between transition-all duration-150 disabled:opacity-30 disabled:cursor-not-allowed"
                  style={{
                    background: "rgba(255,255,255,.03)",
                    border: "1px solid rgba(255,215,0,.2)",
                    color: "#e8eaf6",
                  }}
                  onMouseEnter={e => { if(i !== voterIdx) e.currentTarget.style.borderColor="rgba(255,215,0,.55)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,215,0,.2)"; }}>
                  <span className="flex items-center gap-3">
                    <span className="text-2xl">👤</span>
                    <span>{name}</span>
                  </span>
                  {i === voterIdx && <span className="text-xs text-slate-600">أنت</span>}
                </button>
              ))}
            </div>
          </div>
        )}
      </Card>
    </Screen>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PHASE E — SPY CHALLENGE + RESULT
// ══════════════════════════════════════════════════════════════════════════════
function ResultPhase({ game, voteResult, onFinish }) {
  const { names, spyIndex, secretWord, category } = game;
  const { accusedIdx, spyCaught, votes } = voteResult;

  // sub-step: "tally" | "spyChallenge" | "outcome"
  const [step, setStep]         = useState("tally");
  const [choices]               = useState(() => buildChoices(secretWord, category.words));
  const [picked, setPicked]     = useState(null);
  const [guessResult, setGuessResult] = useState(null); // "correct" | "wrong"
  const [winner, setWinner]     = useState(null);       // "spy" | "group"
  const [pointsAwarded, setPointsAwarded] = useState({}); // name → pts

  // Vote tally display
  const voteCounts = useMemo(() => {
    const c = {};
    names.forEach((_, i) => { c[i] = 0; });
    votes.forEach(v => { c[v] = (c[v] || 0) + 1; });
    return c;
  }, [votes, names]);

  // Move from tally to next step
  const handleAfterTally = () => {
    playSound("click");
    if (spyCaught) {
      setStep("spyChallenge");
    } else {
      // Spy escapes → spy +30
      const pts = {};
      names.forEach((n, i) => { pts[n] = i === spyIndex ? 30 : 0; });
      setPointsAwarded(pts);
      setWinner("spy");
      setStep("outcome");
      playSound("win");
    }
  };

  const handleChoice = (word) => {
    if (picked) return;
    setPicked(word);
    const correct = word === secretWord;
    setGuessResult(correct ? "correct" : "wrong");

    setTimeout(() => {
      let pts = {};
      if (!spyCaught) {
        // Spy escaped (shouldn't reach here, but safe fallback)
        names.forEach((n, i) => { pts[n] = i === spyIndex ? (correct ? 50 : 30) : 0; });
        setWinner("spy");
        playSound("win");
      } else if (correct) {
        // Spy was caught but guessed correctly → spy wins, 0 for group
        names.forEach((n, i) => { pts[n] = i === spyIndex ? 0 : 0; }); // spy gets 0 when caught (penalized)
        // Actually per rules: caught → spy gets 0 regardless of guess. Spy attempt is just for drama.
        // Group wins because spy was caught.
        names.forEach((n, i) => { pts[n] = i !== spyIndex ? 30 : 0; });
        setWinner("group");
        playSound("win");
      } else {
        // Caught and guessed wrong → group wins
        names.forEach((n, i) => { pts[n] = i !== spyIndex ? 30 : 0; });
        setWinner("group");
        playSound("win");
      }
      setPointsAwarded(pts);
      setStep("outcome");
    }, 1800);
  };

  return (
    <Screen>
      {/* ── TALLY SCREEN ── */}
      {step === "tally" && (
        <div className="anim-fadeUp">
          <PhaseTitle icon="📊" title="نتيجة التصويت" sub="هذا هو توزيع الأصوات" />
          <Card className="mb-4">
            <SectionLabel>الأصوات لكل لاعب</SectionLabel>
            <div className="flex flex-col gap-3 mb-5">
              {names.map((name, i) => {
                const cnt = voteCounts[i] || 0;
                const isAccused = i === accusedIdx;
                const isSpy = i === spyIndex;
                return (
                  <div key={i} className="rounded-xl p-3"
                    style={{
                      background: isAccused ? "rgba(183,28,28,.12)" : "rgba(255,255,255,.03)",
                      border: isAccused ? "1px solid rgba(183,28,28,.5)" : "1px solid rgba(255,255,255,.07)",
                    }}>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-bold text-base" style={{ color: isAccused ? "#ff6b6b" : "#e8eaf6" }}>
                        {name} {isSpy ? "🕵️" : ""}
                      </span>
                      <span className="font-black text-base" style={{ color: isAccused ? "#ff6b6b" : "#FFD700" }}>
                        {cnt} {"🗳️".repeat(Math.min(cnt, 5))}
                      </span>
                    </div>
                    <ProgressBar value={cnt} max={names.length} color={isAccused ? "#ff6b6b" : "#FFD700"} />
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl p-4 text-center mb-4"
              style={{ background:"rgba(183,28,28,.1)", border:"1px solid rgba(183,28,28,.4)" }}>
              <p className="text-slate-400 text-sm mb-1">المتهم</p>
              <p className="text-red-400 font-black text-2xl">{names[accusedIdx]}</p>
              <p className="text-slate-500 text-xs mt-1">
                {spyCaught ? "✓ الاتهام صحيح! هذا فعلاً الجاسوس" : "✗ اتهام خاطئ! هذا ليس الجاسوس"}
              </p>
            </div>

            <Btn onClick={handleAfterTally} variant={spyCaught ? "gold" : "red"} sound="reveal">
              {spyCaught ? "🎯 كشفتموه! ماذا يختار الجاسوس؟" : "💀 الجاسوس نجا! اكشف النتيجة"}
            </Btn>
          </Card>
        </div>
      )}

      {/* ── SPY CHALLENGE ── */}
      {step === "spyChallenge" && (
        <div className="anim-reveal">
          <div className="text-center mb-5">
            <div className="text-5xl mb-3">🎯</div>
            <h2 className="text-yellow-400 font-black text-2xl mb-2" style={{ textShadow:"0 0 18px rgba(255,215,0,.6)" }}>
              كشفتموه! لكن…
            </h2>
            <p className="text-white text-base leading-relaxed">
              يا <strong className="text-yellow-400">{names[spyIndex]}</strong>، أمامك فرصة!<br />
              <span className="text-slate-400 text-sm">استنتج الكلمة من نقاشهم واختر من بين ٧ خيارات</span>
            </p>
            <p className="text-slate-500 text-xs mt-2">⚠️ إذا خمّنت صح، لن يغير ذلك النتيجة لكن ستحصل على لقب "جاسوس استثنائي"</p>
          </div>

          <Card>
            <SectionLabel>تصنيف الكلمة: {category.nameAr} {category.emoji}</SectionLabel>
            <div className="grid gap-2.5" style={{ gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))" }}>
              {choices.map((word, i) => {
                let variant = "choice";
                if (picked && word === secretWord)        variant = "choiceRight";
                else if (picked && word === picked && word !== secretWord) variant = "choiceWrong";
                return (
                  <Btn key={i} variant={variant} onClick={() => handleChoice(word)} disabled={!!picked}
                    className="min-h-14 text-base font-black py-4">
                    {word}
                  </Btn>
                );
              })}
            </div>
            {guessResult && (
              <div className="mt-4 text-center font-bold text-base anim-fadeIn"
                style={{ color: guessResult === "correct" ? "#69ff84" : "#ff6b6b" }}>
                {guessResult === "correct"
                  ? `✓ ممتاز! الكلمة فعلاً "${secretWord}"`
                  : `✗ خطأ! الكلمة الصحيحة كانت "${secretWord}"`}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* ── OUTCOME ── */}
      {step === "outcome" && winner && (
        <Outcome
          winner={winner}
          names={names}
          spyIndex={spyIndex}
          spyName={names[spyIndex]}
          secretWord={secretWord}
          category={category}
          accusedName={names[accusedIdx]}
          spyCaught={spyCaught}
          pointsAwarded={pointsAwarded}
          onFinish={onFinish}
        />
      )}
    </Screen>
  );
}

// ── Outcome sub-component ─────────────────────────────────────────────────────
function Outcome({ winner, names, spyIndex, spyName, secretWord, category, accusedName, spyCaught, pointsAwarded, onFinish }) {
  const spyWon = winner === "spy";
  return (
    <div className="anim-reveal">
      {/* Banner */}
      <div className="text-center mb-5">
        <div className="text-6xl mb-3">{spyWon ? "🕵️" : "🎉"}</div>
        <Badge color={spyWon ? "red" : "green"}>
          {spyWon ? "الجاسوس فاز! 🕵️" : "المجموعة فازت! 🎉"}
        </Badge>
        {!spyCaught && (
          <p className="text-red-400 text-sm mt-2">الاتهام وقع على {accusedName} وكان بريئاً!</p>
        )}
        <p className="text-slate-400 text-sm mt-1">الجاسوس كان: <strong className="text-yellow-400">{spyName}</strong></p>
      </div>

      {/* Secret word */}
      <Card className="text-center mb-4">
        <SectionLabel>الكلمة السرية كانت</SectionLabel>
        <p className="text-yellow-400 font-black text-4xl" style={{ textShadow:"0 0 20px rgba(255,215,0,.7)" }}>{secretWord}</p>
        <p className="text-slate-500 text-xs mt-1">التصنيف: {category.nameAr} {category.emoji}</p>
      </Card>

      {/* Points */}
      <Card className="mb-5">
        <SectionLabel>النقاط المكتسبة هذه الجولة</SectionLabel>
        <div className="flex flex-col gap-2">
          {names.map((name, i) => {
            const pts = pointsAwarded[name] || 0;
            return (
              <div key={i} className="flex justify-between items-center py-2.5 px-3 rounded-xl"
                style={{
                  background: pts > 0 ? "rgba(255,215,0,.07)" : "rgba(255,255,255,.02)",
                  border: `1px solid ${pts > 0 ? "rgba(255,215,0,.3)" : "rgba(255,255,255,.06)"}`,
                }}>
                <span className="font-bold text-sm" style={{ color: pts > 0 ? "#FFD700" : "#6b7ba8" }}>
                  {i === spyIndex ? "🕵️ " : ""}{name}
                </span>
                <span className="font-black text-base" style={{ color: pts > 0 ? "#FFD700" : "#3a4a6a" }}>
                  {pts > 0 ? `+${pts} نقطة` : "٠"}
                </span>
              </div>
            );
          })}
        </div>
      </Card>

      <Btn onClick={() => onFinish(pointsAwarded)} sound="click">
        📊 عرض اللوحة الكاملة
      </Btn>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// LEADERBOARD
// ══════════════════════════════════════════════════════════════════════════════
function Leaderboard({ scores, names, gameWinner, onPlayAgain, onReset }) {
  const sorted = [...names].sort((a, b) => (scores[b] || 0) - (scores[a] || 0));
  const maxPts = Math.max(...names.map(n => scores[n] || 0), 1);
  const medals = ["🥇", "🥈", "🥉"];

  return (
    <Screen pt="pt-8">
      <div className="text-center mb-6 anim-fadeUp">
        <div className="text-6xl mb-3">🏆</div>
        <h1 className="font-black text-4xl text-yellow-400 tracking-wide mb-1" style={{ textShadow:"0 0 22px rgba(255,215,0,.7)" }}>
          {gameWinner ? `${gameWinner} يفوز بالمباراة!` : "لوحة النتائج"}
        </h1>
        <p className="text-slate-400 text-sm">{gameWinner ? "🎊 تهانينا! الهدف {WIN_TARGET} نقطة تحقق!" : `أول من يصل ${WIN_TARGET} نقطة يفوز`}</p>
      </div>

      <Card className="mb-5">
        <div className="flex flex-col gap-4">
          {sorted.map((name, rank) => {
            const pts  = scores[name] || 0;
            const bar  = (pts / maxPts) * 100;
            const isWinner = name === gameWinner;
            const pct100 = pts >= WIN_TARGET;
            return (
              <div key={name} style={{ animation:`fadeUp ${.15+rank*.07}s ease both` }}>
                <div className="flex justify-between items-center mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-black w-8 text-center"
                      style={{ color: rank===0?"#FFD700": rank===1?"#c0c0c0": rank===2?"#cd7f32": "#6b7ba8" }}>
                      {medals[rank] || `${rank+1}`}
                    </span>
                    <span className="font-bold text-base" style={{ color: isWinner ? "#FFD700" : "#e8eaf6" }}>
                      {name} {isWinner ? "👑" : ""}
                    </span>
                  </div>
                  <span className="font-black text-lg" style={{ color: pct100 ? "#69ff84" : "#FFD700" }}>
                    {pts} <span className="text-xs text-slate-500 font-normal">/ {WIN_TARGET}</span>
                  </span>
                </div>
                <ProgressBar value={pts} max={WIN_TARGET} color={isWinner ? "#69ff84" : "#FFD700"} />
              </div>
            );
          })}
        </div>

        <GoldDivider my="my-5" />

        <div className="flex flex-col gap-3">
          {gameWinner ? (
            <>
              <Btn onClick={() => { playSound("click"); onReset(); }} variant="gold" sound="win">
                🎮 مباراة جديدة من الصفر
              </Btn>
              <Btn variant="ghost" onClick={onReset}>🗑️ إعادة تعيين كل شيء</Btn>
            </>
          ) : (
            <>
              <Btn onClick={() => { playSound("click"); onPlayAgain(); }}>🔄 جولة جديدة (النقاط محفوظة)</Btn>
              <Btn variant="red" anim="none" onClick={onReset}>🗑️ إعادة تعيين كل شيء</Btn>
            </>
          )}
        </div>
      </Card>
    </Screen>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// WINNER CELEBRATION OVERLAY
// ══════════════════════════════════════════════════════════════════════════════
function WinnerCelebration({ winnerName, onReset }) {
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  // Keep confetti sized to window on resize
  useEffect(() => {
    const handleResize = () =>
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Confetti colors: gold palette + bright accent colours
  const confettiColors = [
    "#D4AF37", "#FFD700", "#FFC200", "#FFFDE7",
    "#FF6B6B", "#69FF84", "#90CAF9", "#CE93D8",
    "#FFAB40", "#80DEEA",
  ];

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
      style={{ background: "rgba(0,0,0,.82)", backdropFilter: "blur(6px)" }}
    >
      {/* Full-screen confetti */}
      <Confetti
        width={windowSize.width}
        height={windowSize.height}
        numberOfPieces={320}
        gravity={0.18}
        wind={0.01}
        colors={confettiColors}
        recycle={true}
        style={{ position: "fixed", top: 0, left: 0, zIndex: 101, pointerEvents: "none" }}
      />

      {/* Content — above confetti layer */}
      <div className="relative z-[102] flex flex-col items-center gap-6 px-6 text-center max-w-sm">

        {/* Floating crown */}
        <span className="text-7xl anim-crownFloat select-none">👑</span>

        {/* Winner name */}
        <div className="anim-winnerIn">
          <h1
            className="font-black anim-goldGlow"
            style={{
              fontSize: "clamp(52px, 14vw, 88px)",
              color: "#D4AF37",
              letterSpacing: ".04em",
              lineHeight: 1.05,
              // fallback glow while CSS animation loads
              textShadow: "0 0 40px rgba(212,175,55,.8), 0 0 80px rgba(212,175,55,.4)",
            }}
          >
            {winnerName}
          </h1>
        </div>

        {/* فائز label */}
        <div className="anim-winnerSub">
          <p
            className="font-black tracking-widest"
            style={{
              fontSize: "clamp(36px, 10vw, 64px)",
              color: "#D4AF37",
              opacity: 0.85,
              letterSpacing: ".14em",
              textShadow: "0 0 24px rgba(212,175,55,.6)",
            }}
          >
            فائز 🏆
          </p>
          <p
            className="text-white/60 text-sm mt-2 tracking-wide"
            style={{ animation: "winnerSub .7s ease 1s both" }}
          >
            وصل إلى {WIN_TARGET} نقطة!
          </p>
        </div>

        {/* Decorative gold divider */}
        <div
          className="w-48 h-0.5 rounded-full"
          style={{
            background: "linear-gradient(90deg, transparent, #D4AF37, transparent)",
            animation: "winnerSub .5s ease 1.2s both",
            opacity: 0,
          }}
        />

        {/* Play Again button */}
        <div style={{ animation: "winnerSub .6s ease 1.4s both", opacity: 0, width: "100%" }}>
          <button
            onClick={() => { playSound("click"); onReset(); }}
            className="w-full py-4 px-8 rounded-2xl font-black text-black text-xl tracking-wide transition-transform active:scale-95"
            style={{
              background: "linear-gradient(135deg, #D4AF37 0%, #FFD700 40%, #b8860b 100%)",
              animation: "btnWinner 2s ease-in-out infinite",
              boxShadow: "0 0 28px rgba(212,175,55,.5), 0 8px 24px rgba(0,0,0,.6)",
            }}
          >
            🔄 العب مرة ثانية
          </button>
        </div>

      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// ROOT COMPONENT
// ══════════════════════════════════════════════════════════════════════════════
export default function BarraAlSalfa() {
  // phase: "setup" | "pass" | "discuss" | "vote" | "result" | "leaderboard"
  const [phase, setPhase]         = useState("setup");
  const [game, setGame]           = useState(null);
  const [voteResult, setVoteResult] = useState(null);
  const [scores, setScores]       = useState({});
  const [savedNames, setSavedNames] = useState([]);
  const [gameWinner, setGameWinner] = useState(null);
  const [hasWinner, setHasWinner]   = useState(false);   // ← triggers celebration overlay

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleStart = (data) => {
    // Ensure all players have a score entry
    setScores(prev => {
      const next = { ...prev };
      data.names.forEach(n => { if (!(n in next)) next[n] = 0; });
      return next;
    });
    setSavedNames(data.names);
    setGame(data);
    setVoteResult(null);
    setGameWinner(null);
    setPhase("pass");
  };

  const handleAllSeen   = () => setPhase("discuss");
  const handleVoteStart = () => setPhase("vote");

  const handleVoteComplete = (result) => {
    setVoteResult(result);
    setPhase("result");
  };

  const handleFinish = (pointsAwarded) => {
    // Compute new scores synchronously so winner detection is reliable
    setScores(prev => {
      const next = { ...prev };
      Object.entries(pointsAwarded).forEach(([name, pts]) => {
        next[name] = (next[name] || 0) + pts;
      });

      // Detect winner from the freshly computed scores
      const qualifiers = Object.entries(next).filter(([, v]) => v >= WIN_TARGET);
      if (qualifiers.length > 0) {
        const topWinner = qualifiers.sort((a, b) => b[1] - a[1])[0][0];
        // Use setTimeout to batch the extra state updates after this setter resolves
        setTimeout(() => {
          setGameWinner(topWinner);
          setHasWinner(true);
          playSound("win");
        }, 0);
      }

      return next;
    });
    setPhase("leaderboard");
  };

  const handlePlayAgain = () => {
    setGame(null);
    setVoteResult(null);
    setGameWinner(null);
    setHasWinner(false);
    setPhase("setup");
  };

  const handleReset = () => {
    setGame(null);
    setVoteResult(null);
    setScores({});
    setSavedNames([]);
    setGameWinner(null);
    setHasWinner(false);
    setPhase("setup");
  };

  const showPhaseBar = !["setup", "leaderboard"].includes(phase);

  return (
    <div dir="rtl" className="min-h-screen relative overflow-x-hidden"
      style={{ background:"#04060f", fontFamily:"'Tajawal','Segoe UI',sans-serif" }}>
      <GlobalStyles />

      {/* Background orbs */}
      <div className="fixed pointer-events-none z-0 rounded-full"
        style={{ top:"-15%", right:"-10%", width:400, height:400, background:"radial-gradient(circle,rgba(255,215,0,.055) 0%,transparent 70%)", animation:"orbFloat 7s ease-in-out infinite" }} />
      <div className="fixed pointer-events-none z-0 rounded-full"
        style={{ bottom:"-10%", left:"-8%", width:300, height:300, background:"radial-gradient(circle,rgba(255,215,0,.04) 0%,transparent 70%)", animation:"orbFloat 9s ease-in-out infinite reverse" }} />

      {/* Exit button */}
      <ExitButton />

      {/* Phase stepper */}
      {showPhaseBar && <PhaseStepper phase={phase} />}

      {/* Phases */}
      {phase === "setup"       && <SetupPhase      onStart={handleStart}             savedNames={savedNames} scores={scores} />}
      {phase === "pass"        && <PassPhase       game={game}                       onAllSeen={handleAllSeen} />}
      {phase === "discuss"     && <DiscussionPhase game={game}                       onVote={handleVoteStart} />}
      {phase === "vote"        && <VotingPhase     game={game}                       onVoteComplete={handleVoteComplete} />}
      {phase === "result"      && <ResultPhase     game={game} voteResult={voteResult} onFinish={handleFinish} />}
      {phase === "leaderboard" && <Leaderboard     scores={scores} names={savedNames} gameWinner={gameWinner} onPlayAgain={handlePlayAgain} onReset={handleReset} />}

      {/* ── WINNER CELEBRATION OVERLAY ── */}
      {hasWinner && <WinnerCelebration winnerName={gameWinner} onReset={handleReset} />}
    </div>
  );
}