import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MdLogout, MdLanguage } from 'react-icons/md'; 
import { GiChessPawn } from 'react-icons/gi';
import { useLanguage } from '../contexts/LanguageContext';

const Dashboard = () => {
  const navigate = useNavigate();
  // جلب المترجم (t) وزر التبديل وحالة اللغة الحالية
  const { t, toggleLanguage, language } = useLanguage(); 

  const handleLogout = () => {
    if (window.confirm(language === 'ar' ? 'هل أنت متأكد أنك تريد تسجيل الخروج؟' : 'Are you sure you want to log out?')) {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#0B0C10] via-[#0B0C10] to-[#1A1C23] flex flex-col">
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#D4AF37] opacity-5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#D4AF37] opacity-3 rounded-full blur-3xl"></div>
      </div>

      {/* Navigation Bar */}
      <nav className="relative z-10 bg-[#1A1C23]/50 backdrop-blur border-b border-[#2A2D35] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GiChessPawn className="text-[#D4AF37] text-2xl" />
            <h1 className="text-2xl font-bold text-white">
              {t.brand || "Premium"} <span className="text-[#D4AF37]">{t.brandSpan || "Games"}</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
            {/* 🔘 زر تغيير اللغة */}
            <button
              onClick={toggleLanguage}
              className="px-4 py-2 flex items-center gap-2 bg-[#2A2D35] hover:bg-[#3f434e] text-white font-medium rounded-lg transition-all duration-300 border border-gray-600"
            >
              <MdLanguage className="text-[#D4AF37] text-xl" />
              {t.btnLang || "Language"}
            </button>

            <button
              onClick={() => navigate('/meet-the-cast')}
              className="px-6 py-2 bg-[#D4AF37]/20 hover:bg-[#D4AF37]/30 text-[#D4AF37] font-medium rounded-lg transition-all duration-300 border border-[#D4AF37]/50 hover:border-[#D4AF37] hidden md:block"
            >
              {t.meetCastBtn || "Meet the Cast"}
            </button>
            <button
              onClick={handleLogout}
              className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-all duration-300 flex items-center gap-2"
            >
              <MdLogout />
              {t.logoutBtn || "Logout"}
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-4xl">
          {/* Welcome Message */}
          <div className="text-center mb-12">
            <h2 className="text-5xl font-bold text-white mb-4">
              {t.welcomeTitle || "Welcome to"} <span className="text-[#D4AF37]">{t.brandSpan || "Games"}</span>
            </h2>
            <p className="text-gray-400 text-lg">
              {t.welcomeDesc || "You have successfully logged in! Choose a game to get started."}
            </p>
          </div>

          {/* Game Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* AI Chess Card */}
            <div className="bg-[#1A1C23] rounded-2xl border border-[#2A2D35] overflow-hidden hover:border-[#D4AF37]/50 transition-all duration-300 group hover:shadow-lg hover:shadow-[#D4AF37]/20">
              <div className="h-1 bg-gradient-to-r from-[#D4AF37] via-[#D4AF37]/50 to-transparent"></div>
              <div className="p-8 flex flex-col h-full">
                <div className="text-5xl mb-4">♟️</div>
                <h3 className="text-2xl font-bold text-white mb-2">{t.chessTitle || "Chess vs AI"}</h3>
                <p className="text-gray-400 mb-6 flex-grow">
                  {t.chessDesc || "Challenge our premium AI personalities with unique playing styles and personalities."}
                </p>
                <button
                  onClick={() => navigate('/bot-selection')}
                  className="w-full px-6 py-3 bg-[#D4AF37] hover:bg-[#E5C158] text-black font-bold rounded-lg transition-all duration-300 group-hover:shadow-lg group-hover:shadow-[#D4AF37]/30 mt-auto"
                >
                  {t.playNow || "Play Now"}
                </button>
              </div>
            </div>

            {/* Globe Game Card */}
            <div className="bg-[#1A1C23] rounded-2xl border border-[#2A2D35] overflow-hidden hover:border-[#D4AF37]/50 transition-all duration-300 group hover:shadow-lg hover:shadow-[#D4AF37]/20">
              <div className="h-1 bg-gradient-to-r from-[#D4AF37] via-[#D4AF37]/50 to-transparent"></div>
              <div className="p-8 flex flex-col h-full text-center">
                <div className="text-5xl mb-4">🌍</div>
                <h3 className="text-2xl font-bold text-white mb-2">{t.globeTitle || "Globe Game"}</h3>
                <p className="text-gray-400 mb-6 flex-grow">
                  {t.globeDesc || "Test your geography knowledge and search for countries on a 3D interactive map!"}
                </p>
                <button
                  onClick={() => navigate('/globe')}
                  className="w-full px-6 py-3 bg-[#D4AF37] hover:bg-[#E5C158] text-black font-bold rounded-lg transition-all duration-300 group-hover:shadow-lg group-hover:shadow-[#D4AF37]/30 mt-auto"
                >
                  {t.playNow || "Play Now"}
                </button>
              </div>
            </div>

            {/* Meet the Cast Card */}
            <div className="bg-[#1A1C23] rounded-2xl border border-[#2A2D35] overflow-hidden hover:border-[#D4AF37]/50 transition-all duration-300 group hover:shadow-lg hover:shadow-[#D4AF37]/20">
              <div className="h-1 bg-gradient-to-r from-[#D4AF37] via-[#D4AF37]/50 to-transparent"></div>
              <div className="p-8 flex flex-col h-full">
                <div className="text-5xl mb-4">🎪</div>
                <h3 className="text-2xl font-bold text-white mb-2">{t.meetCastTitle || "Meet the Cast"}</h3>
                <p className="text-gray-400 mb-6 flex-grow">
                  {t.meetCastDesc || "Discover the characters from The Amazing Digital Circus and learn about the studio behind the magic."}
                </p>
                <button
                  onClick={() => navigate('/meet-the-cast')}
                  className="w-full px-6 py-3 bg-[#D4AF37] hover:bg-[#E5C158] text-black font-bold rounded-lg transition-all duration-300 group-hover:shadow-lg group-hover:shadow-[#D4AF37]/30 mt-auto"
                >
                  {t.exploreBtn || "Explore"}
                </button>
              </div>
            </div>

            {/* Barra Al Salfa Card */}
            <div className="bg-[#1A1C23] rounded-2xl border border-[#D4AF37]/30 overflow-hidden hover:border-[#D4AF37] transition-all duration-300 group md:col-span-2 lg:col-span-3 max-w-sm mx-auto w-full mt-4 shadow-[0_0_15px_rgba(212,175,55,0.1)] hover:shadow-[0_0_25px_rgba(212,175,55,0.2)]">
              <div className="h-1 bg-gradient-to-r from-[#D4AF37] via-[#D4AF37]/50 to-transparent"></div>
              <div className="p-8 text-center">
                <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">🎭</div>
                <h3 className="text-2xl font-bold text-white mb-2">{t.spyTitle || "Spy Game"}</h3>
                <p className="text-gray-400 mb-6 text-sm">
                  {t.spyDesc || "Find the hidden spy among you! A thrilling game of wits and suspicion."}
                </p>
                <button 
                  onClick={() => navigate('/barra')}
                  className="w-full px-6 py-3 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:from-[#FFD700] hover:to-[#D4AF37] text-black font-bold rounded-lg transition-all duration-300 transform active:scale-95 shadow-lg flex items-center justify-center gap-2"
                >
                  {t.playNow || "Play Now"} 🕵️‍♂️
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 border-t border-[#2A2D35] bg-[#0B0C10]/50 backdrop-blur px-6 py-6">
        <div className="max-w-7xl mx-auto text-center text-gray-600 text-sm">
          <p>{t.footerText || "© 2026 Premium Games Platform. All rights reserved."}</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;