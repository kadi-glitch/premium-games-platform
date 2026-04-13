import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaGithub, FaEnvelope, FaInstagram, FaLinkedin } from 'react-icons/fa';
import { MdArrowBack } from 'react-icons/md';
import { useLanguage } from '../contexts/LanguageContext'; // استيراد نظام الترجمة

const MeetTheCast = () => {
  const navigate = useNavigate();
  const { t } = useLanguage(); // جلب المترجم

  // Character roster data (مربوطة بالترجمة)
  const characters = [
    {
      id: 'pomni',
      name: t.char_pomni?.name || 'Pomni',
      role: t.char_pomni?.role || 'The Anxious Thinker',
      image: '/bots/pomni.jpeg',
      description: t.char_pomni?.desc || 'Confused and self-doubting, Pomni approaches chess with nervous energy and second-guessing.',
      color: '#A78BFA',
      elo: '900',
    },
    {
      id: 'jax',
      name: t.char_jax?.name || 'Jax',
      role: t.char_jax?.role || 'The Strategist',
      image: '/bots/jax.jpeg',
      description: t.char_jax?.desc || 'Quick-witted and cunning, Jax plays with calculated precision and unpredictable tactics.',
      color: '#60A5FA',
      elo: '1400',
    },
    {
      id: 'caine',
      name: t.char_caine?.name || 'Caine',
      role: t.char_caine?.role || 'The Ringmaster',
      image: '/bots/caine.jpeg',
      description: t.char_caine?.desc || 'Charismatic and unpredictable, Caine orchestrates every move with theatrical flair.',
      color: '#FBBF24',
      elo: '1800',
    },
    {
      id: 'kinger',
      name: t.char_kinger?.name || 'Kinger',
      role: t.char_kinger?.role || 'The Veteran',
      image: '/bots/kinger.jpeg',
      description: t.char_kinger?.desc || 'Experienced and contemplative, Kinger plays with wisdom earned through countless games.',
      color: '#EC4899',
      elo: '1600',
    },
    {
      id: 'ragatha',
      name: t.char_ragatha?.name || 'Ragatha',
      role: t.char_ragatha?.role || 'The Balanced Player',
      image: '/bots/ragatha.jpeg',
      description: t.char_ragatha?.desc || 'Patient and methodical, Ragatha balances offense and defense with graceful determination.',
      color: '#10B981',
      elo: '1300',
    },
  ];

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#0B0C10] via-[#0B0C10] to-[#1A1C23]">
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#D4AF37] opacity-5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#D4AF37] opacity-3 rounded-full blur-3xl"></div>
      </div>

      {/* Back Button */}
      <div className="relative z-10">
        <button
          onClick={() => navigate('/dashboard')}
          className="m-6 flex items-center gap-2 px-6 py-3 bg-[#1A1C23] hover:bg-[#2A2D35] text-gray-300 hover:text-[#D4AF37] font-medium rounded-lg border border-[#2A2D35] hover:border-[#D4AF37]/50 transition-all duration-300"
        >
          <MdArrowBack className="text-lg" />
          {t.backToDash || "Back to Dashboard"}
        </button>
      </div>

      {/* SECTION 1: The Universe */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 py-16">
        <div className="bg-[#1A1C23] rounded-2xl border-2 border-[#D4AF37] overflow-hidden shadow-2xl">
          <div className="h-2 bg-gradient-to-r from-[#D4AF37] via-[#D4AF37]/50 to-transparent"></div>
          
          <div className="p-8 md:p-12 text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
              {t.universeTitle || "Welcome to"} <span className="text-[#D4AF37]">{t.universeSpan || "The Amazing Digital Circus"}</span>
            </h1>
            
            <div className="space-y-6 text-lg text-gray-300 max-w-3xl mx-auto">
              <p>
                {t.universeDesc1 || "These unforgettable characters are from The Amazing Digital Circus, an original series created by Gooseworx and Glitch Productions."}
              </p>
              
              <p>
                {t.universeDesc2 || "This chess game is a fan-made tribute bringing these beloved characters to life in an interactive chess battle experience. Dive into the Circus, meet the cast, and challenge them to strategic duels!"}
              </p>
              
              <div className="flex gap-4 justify-center pt-4">
                <a
                  href="https://www.youtube.com/@GLITCH"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-2 bg-[#D4AF37] hover:bg-[#E5C158] text-black font-bold rounded-lg transition-all duration-300"
                >
                  {t.visitGlitch || "Visit Glitch Productions"}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Meet the Cast */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 py-16">
        <h2 className="text-4xl md:text-5xl font-bold text-white mb-12 text-center">
          {t.castTitle || "Meet the"} <span className="text-[#D4AF37]">{t.castSpan || "Cast"}</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {characters.map((character, index) => (
            <div
              key={character.id}
              className="group bg-[#1A1C23] rounded-2xl border-2 border-[#2A2D35] overflow-hidden hover:border-[#D4AF37]/50 transition-all duration-300 hover:shadow-lg hover:shadow-[#D4AF37]/20 transform hover:scale-105"
              style={{
                animation: `fadeInUp 0.6s ease-out ${index * 0.1}s both`,
              }}
            >
              {/* Color Accent Top */}
              <div className="h-1" style={{ backgroundColor: character.color }}></div>

              {/* Character Image */}
              <div className="relative overflow-hidden bg-[#0B0C10] aspect-square">
                <img
                  src={character.image}
                  alt={character.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    if (e.target.nextElementSibling) {
                      e.target.nextElementSibling.style.display = 'flex';
                    }
                  }}
                />
                {/* Fallback placeholder */}
                <div
                  className="hidden absolute inset-0 items-center justify-center text-6xl"
                  style={{ backgroundColor: character.color }}
                >
                  ♟️
                </div>
              </div>

              {/* Character Info */}
              <div className="p-6 space-y-3">
                <h3 className="text-2xl font-bold text-white">{character.name}</h3>
                <p className="text-sm font-semibold text-[#D4AF37]">{character.role}</p>
                <p className="text-gray-400 text-sm leading-relaxed">{character.description}</p>

                {/* ELO Badge */}
                <div className="pt-4 border-t border-[#2A2D35]">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 text-sm">{t.eloRating || "ELO Rating"}</span>
                    <span className="text-[#D4AF37] font-bold text-lg">{character.elo}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: Meet the Developer */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 py-16">
        <div className="bg-gradient-to-r from-[#1A1C23] to-[#2A2D35] rounded-2xl border-2 border-[#D4AF37] overflow-hidden shadow-2xl">
          <div className="h-2 bg-gradient-to-r from-[#D4AF37] via-[#D4AF37]/50 to-transparent"></div>

          <div className="p-8 md:p-12 text-center">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              {t.devTitle || "Meet the"} <span className="text-[#D4AF37]">{t.devSpan || "Developer"}</span>
            </h2>

            <p className="text-lg text-gray-300 max-w-2xl mx-auto mb-8">
              {t.devDesc || "Built with passion and precision by a chess-loving developer. This project combines AI personalities, strategic gameplay, and the beloved characters from The Amazing Digital Circus into one premium gaming experience."}
            </p>

            <p className="text-gray-400 text-base mb-12">
              {t.devConnect || "If you love this project, connect with me and let's build amazing things together!"}
            </p>

            {/* Social Links */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center flex-wrap">
              <a href="https://github.com/ahadjadjinf-bit" target="_blank" rel="noopener noreferrer" className="group relative px-8 py-3 bg-gradient-to-r from-[#D4AF37] to-[#E5C158] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-bold rounded-lg transition-all duration-300 shadow-lg hover:shadow-[#D4AF37]/50 transform hover:scale-105 flex items-center gap-2">
                <FaGithub className="text-lg" />
                <span>GitHub</span>
                <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-20 bg-white transition-opacity duration-300"></div>
              </a>
              <a href="mailto:a.hadjadj.inf@lagh-univ.dz" className="group relative px-8 py-3 bg-gradient-to-r from-[#D4AF37] to-[#E5C158] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-bold rounded-lg transition-all duration-300 shadow-lg hover:shadow-[#D4AF37]/50 transform hover:scale-105 flex items-center gap-2">
                <FaEnvelope className="text-lg" />
                <span>Email</span>
                <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-20 bg-white transition-opacity duration-300"></div>
              </a>
              <a href="https://www.instagram.com/kadi4reall/" target="_blank" rel="noopener noreferrer" className="group relative px-8 py-3 bg-gradient-to-r from-[#D4AF37] to-[#E5C158] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-bold rounded-lg transition-all duration-300 shadow-lg hover:shadow-[#D4AF37]/50 transform hover:scale-105 flex items-center gap-2">
                <FaInstagram className="text-lg" />
                <span>Instagram</span>
                <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-20 bg-white transition-opacity duration-300"></div>
              </a>
              <a href="https://www.linkedin.com/in/abdelkaderyacine-hadjadj-11509b3aa/" target="_blank" rel="noopener noreferrer" className="group relative px-8 py-3 bg-gradient-to-r from-[#D4AF37] to-[#E5C158] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-bold rounded-lg transition-all duration-300 shadow-lg hover:shadow-[#D4AF37]/50 transform hover:scale-105 flex items-center gap-2">
                <FaLinkedin className="text-lg" />
                <span>LinkedIn</span>
                <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-20 bg-white transition-opacity duration-300"></div>
              </a>
            </div>

            {/* Additional Info */}
            <div className="mt-12 pt-12 border-t border-[#2A2D35]">
              <p className="text-gray-500 text-sm mb-4">
                Powered by React, Chess.js, React Chessboard, and powered by creativity
              </p>
              <p className="text-gray-600 text-xs">
                © 2026 Premium Chess Platform. The Amazing Digital Circus is © Gooseworx & Glitch Productions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Spacing */}
      <div className="h-12"></div>

      {/* Animations */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default MeetTheCast;