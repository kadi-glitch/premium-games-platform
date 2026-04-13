import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Arcade = () => {
  const navigate = useNavigate();

  const games = [
    { id: 'memory', name: '🧠 Memory Match', desc: 'Find the matching Digital Circus characters!', path: '/arcade/memory' },
    { id: 'xo', name: '❌⭕ Glitch XO', desc: 'Pomni vs Jax in a glitchy battle!', path: '/arcade/xo' },
    { id: 'wordle', name: '🔤 Circus Wordle', desc: 'Guess the secret digital word!', path: '/arcade/wordle' },
  ];

  return (
    <div className="min-h-screen bg-[#0B0C10] flex flex-col items-center p-8 relative overflow-hidden">
      
      {/* 🌟 البقعة الذهبية المتوهجة في الخلفية (Gold Glow/Spotlight) */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-[#D4AF37]/10 rounded-full blur-[120px] pointer-events-none z-0"></div>

      {/* زر العودة */}
      <button 
        onClick={() => navigate('/dashboard')} 
        className="self-start mb-10 text-[#D4AF37]/70 hover:text-[#FFDF00] transition-colors flex items-center gap-2 font-semibold relative z-10"
      >
        ⬅️ Back to Dashboard
      </button>

      {/* العنوان بتدرج ذهبي حقيقي (لا يميل للبرتقالي) */}
      <h1 className="text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#FFDF00] via-[#D4AF37] to-[#996515] mb-16 tracking-widest drop-shadow-[0_0_15px_rgba(212,175,55,0.3)] relative z-10">
        🎪 DIGITAL ARCADE
      </h1>

      {/* شبكة الألعاب */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 w-full max-w-6xl relative z-10">
        {games.map((game) => (
          <div 
            key={game.id} 
            // 🌟 الإطار الذهبي حول البطاقة مع خلفية سوداء شفافة
            className="p-10 rounded-3xl bg-[#1A1C23]/90 border border-[#D4AF37]/40 shadow-[0_0_20px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all duration-300 hover:border-[#FFDF00] hover:shadow-[0_0_30px_rgba(255,223,0,0.15)] group overflow-hidden relative"
          >
            {/* لمعان داخلي خفيف عند تمرير الماوس */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#D4AF37]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

            {/* اسم اللعبة باللون الذهبي الساطع */}
            <h2 className="text-3xl font-bold text-[#FFDF00] mb-4 group-hover:scale-105 transition-transform relative z-10">
              {game.name}
            </h2>
            
            <p className="text-gray-300 mb-12 text-xl relative z-10">{game.desc}</p>
            
            <Link to={game.path} className="relative z-10 block">
              {/* زر ذهبي معدني */}
              <button className="w-full py-4 bg-gradient-to-r from-[#D4AF37] to-[#AA7C11] hover:from-[#FFDF00] hover:to-[#D4AF37] text-black rounded-xl transition-all font-bold text-xl shadow-[0_4px_15px_rgba(212,175,55,0.2)] group-hover:shadow-[0_0_20px_rgba(255,223,0,0.4)] group-hover:-translate-y-1">
                Play Now 🎮
              </button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Arcade;