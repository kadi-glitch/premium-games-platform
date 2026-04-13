import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdArrowBack } from 'react-icons/md';
import { GiChessPawn } from 'react-icons/gi';

import { AI_CHARACTERS, getRandomCatchphrase } from '../utils/aiCharacters';
import { useLanguage } from '../contexts/LanguageContext';
import { translations } from '../utils/translations';

const BotSelection = () => {
  const navigate = useNavigate();
  const { language, toggleLanguage } = useLanguage();
  const [selectedBot, setSelectedBot] = useState('pomni');
  const [currentCatchphrase, setCurrentCatchphrase] = useState('');
  const [currentTheme, setCurrentTheme] = useState(null);

  const t = (key) => translations[language]?.[key] || translations.en[key] || key;

  // Update catchphrase and theme whenever bot or language changes
  useEffect(() => {
    const newCatchphrase = getRandomCatchphrase(selectedBot, language);
    setCurrentCatchphrase(newCatchphrase);
    
    // Update theme
    if (AI_CHARACTERS[selectedBot]) {
      setCurrentTheme(AI_CHARACTERS[selectedBot].theme);
    }
  }, [selectedBot, language]);

  const handlePlayGame = () => {
    navigate(`/ai-game/${selectedBot}`, { 
      state: { 
        botTheme: currentTheme,
        botId: selectedBot 
      } 
    });
  };

  const handleBack = () => {
    navigate('/dashboard');
  };

  const currentBot = AI_CHARACTERS[selectedBot];
  const currentBotDesc = typeof currentBot.description === 'string' 
    ? currentBot.description 
    : currentBot.description[language] || currentBot.description['en'];

  // Fallback for missing images
  const getAvatarUrl = (bot) => {
    return bot.avatar || `https://via.placeholder.com/200?text=${bot.name}`;
  };

  // Map bot IDs to background gradients
  const dynamicBackground = {
    pomni: 'from-red-950 to-black',
    ragatha: 'from-fuchsia-600 to-black', // Vibrant pink/magenta
    jax: 'from-purple-950 to-black',
    kinger: 'from-gray-800 to-black',
    caine: 'from-[#B8860B] via-[#FFD700] to-black', // Luxurious gold gradient with Hex codes
  }[selectedBot] || 'from-gray-900 to-black';

  return (
    <div 
      className={`min-h-screen w-full flex flex-col transition-all duration-700 bg-gradient-to-b ${dynamicBackground}`}
    >
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#D4AF37] opacity-5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#D4AF37] opacity-3 rounded-full blur-3xl"></div>
      </div>

      {/* Navigation Bar */}
      <nav className="relative z-10 bg-[#1A1C23]/50 backdrop-blur border-b border-[#2A2D35] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-gray-400 hover:text-[#D4AF37] transition-colors font-medium"
          >
            <MdArrowBack className="text-xl" />
            {t('backToDashboard')}
          </button>
          <div className="flex items-center gap-2">
            <GiChessPawn className="text-[#D4AF37] text-2xl" />
            <h1 className="text-2xl font-bold text-white">
              {language === 'en' ? 'Choose Your' : 'اختر'} <span className="text-[#D4AF37]">{language === 'en' ? 'Opponent' : 'خصمك'}</span>
            </h1>
          </div>
          {/* Language Toggle Button */}
          <button
            onClick={toggleLanguage}
            className="px-4 py-2 bg-[#D4AF37]/20 hover:bg-[#D4AF37]/30 text-[#D4AF37] font-bold rounded-lg transition-all duration-300 border border-[#D4AF37]/50 hover:border-[#D4AF37]"
          >
            {language === 'en' ? 'العربية' : 'English'}
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col p-6 md:p-8">
        <div className="max-w-7xl mx-auto w-full">
          {/* TOP SECTION: Selected Bot Preview */}
          <div className="mb-12 bg-[#1A1C23] rounded-2xl border-2 border-[#D4AF37] overflow-hidden shadow-2xl">
            <div className="h-2 bg-gradient-to-r from-[#D4AF37] via-[#D4AF37]/50 to-transparent"></div>
            
            <div className="p-8 md:p-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                {/* Bot Image */}
                <div className="flex justify-center">
                  <div className="relative">
                    <img
                      src={getAvatarUrl(currentBot)}
                      alt={currentBot.name}
                      className="w-48 h-48 md:w-64 md:h-64 object-cover rounded-2xl border-4 border-[#D4AF37] shadow-lg shadow-[#D4AF37]/50"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        if (e.target.nextElementSibling) {
                          e.target.nextElementSibling.style.display = 'flex';
                        }
                      }}
                    />
                    {/* Fallback emoji if image fails */}
                    <div
                      className="hidden w-48 h-48 md:w-64 md:h-64 items-center justify-center text-9xl rounded-2xl border-4 border-[#D4AF37] shadow-lg shadow-[#D4AF37]/50"
                      style={{ backgroundColor: currentBot.color }}
                    >
                      ♟️
                    </div>
                  </div>
                </div>

                {/* Bot Info & Speech Bubble */}
                <div className="flex flex-col gap-6">
                  {/* Speech Bubble */}
                  <div className="relative">
                    <div className="bg-[#2A2D35] border-2 border-[#D4AF37] rounded-2xl p-6 md:p-8">
                      <p className="text-white text-base md:text-lg leading-relaxed">
                        "{currentCatchphrase}"
                      </p>
                      {/* Speech bubble tail */}
                      <div className="absolute -bottom-4 left-8 w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-[#D4AF37]"></div>
                    </div>
                  </div>

                  {/* Bot Stats */}
                  <div className="space-y-2">
                    <h2 className="text-4xl font-bold text-[#D4AF37]">{currentBot.name}</h2>
                    <p className="text-gray-400 text-lg">{currentBotDesc}</p>
                    <div className="flex gap-6 pt-2">
                      <div className="bg-[#2A2D35] px-4 py-2 rounded-lg border border-[#3A3D45]">
                        <p className="text-gray-400 text-sm">{t('eloRating')}</p>
                        <p className="text-[#D4AF37] font-bold text-xl">{currentBot.elo}</p>
                      </div>
                      <div className="bg-[#2A2D35] px-4 py-2 rounded-lg border border-[#3A3D45]">
                        <p className="text-gray-400 text-sm">{t('skillLevel')}</p>
                        <p className="text-[#D4AF37] font-bold text-xl">{currentBot.skillLevel}/20</p>
                      </div>
                    </div>
                  </div>

                  {/* Large Play Button */}
                  <button
                    onClick={handlePlayGame}
                    className="w-full mt-4 px-8 py-4 bg-gradient-to-r from-[#D4AF37] to-[#E5C158] hover:from-[#E5C158] hover:to-[#D4AF37] text-black font-bold rounded-xl transition-all duration-300 text-lg shadow-lg hover:shadow-[#D4AF37]/50 transform hover:scale-105"
                  >
                    ♟️ {t('playAgainst')} {currentBot.name}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* BOTTOM SECTION: Bot Roster Grid */}
          <div>
            <h3 className="text-2xl font-bold text-white mb-6">{t('availableOpponents')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
              {Object.entries(AI_CHARACTERS).map(([botId, bot]) => (
                <button
                  key={botId}
                  onClick={() => setSelectedBot(botId)}
                  className={`p-6 rounded-2xl border-2 transition-all duration-300 transform hover:scale-105 ${
                    selectedBot === botId
                      ? 'border-[#D4AF37] bg-[#D4AF37]/10 shadow-lg shadow-[#D4AF37]/50'
                      : 'border-[#2A2D35] bg-[#1A1C23] hover:border-[#D4AF37]/50'
                  }`}
                >
                  {/* Bot Avatar */}
                  <div className="mb-4 flex justify-center">
                    <img
                      src={getAvatarUrl(bot)}
                      alt={bot.name}
                      className="w-32 h-32 object-cover rounded-xl border-2 border-[#D4AF37]/50"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        if (e.target.nextElementSibling) {
                          e.target.nextElementSibling.style.display = 'flex';
                        }
                      }}
                    />
                    {/* Fallback emoji */}
                    <div
                      className="hidden w-32 h-32 items-center justify-center text-6xl rounded-xl border-2 border-[#D4AF37]/50"
                      style={{ backgroundColor: bot.color }}
                    >
                      ♟️
                    </div>
                  </div>

                  {/* Bot Name */}
                  <h4 className="text-white font-bold text-lg text-center mb-2">{bot.name}</h4>
                  <p className="text-gray-400 text-sm text-center">{bot.elo} ELO</p>

                  {/* Selected Indicator */}
                  {selectedBot === botId && (
                    <div className="mt-4 p-2 bg-[#D4AF37]/20 border border-[#D4AF37] rounded-lg text-center">
                      <p className="text-[#D4AF37] font-bold text-sm">{t('selected')}</p>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 border-t border-[#2A2D35] bg-[#0B0C10]/50 backdrop-blur px-6 py-6 mt-auto">
        <div className="max-w-7xl mx-auto text-center text-gray-600 text-sm">
          <p>{t('selectBotTestStrategy')}</p>
        </div>
      </div>
    </div>
  );
};

export default BotSelection;
