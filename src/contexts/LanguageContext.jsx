import React, { createContext, useState, useEffect } from 'react';

const translations = {
  en: {
    // Dashboard & Global
    brand: "Premium",
    brandSpan: "Games",
    meetCastBtn: "Meet the Cast",
    logoutBtn: "Logout",
    btnLang: "العربية",
    welcomeTitle: "Welcome to",
    welcomeDesc: "You have successfully logged in! Choose a game to get started.",
    playNow: "Play Now",
    exploreBtn: "Explore",
    footerText: "© 2026 Premium Games Platform. All rights reserved.",

    // Games Titles
    chessTitle: "Chess vs AI",
    chessDesc: "Challenge our premium AI personalities with unique playing styles and personalities.",
    globeTitle: "Globe Game",
    globeDesc: "Test your geography knowledge and search for countries on a 3D interactive map!",
    spyTitle: "Spy Game",
    spyDesc: "Find the hidden spy among you! A thrilling game of wits and suspicion.",
    // 👇 تمت إضافة هذه الأسطر للبطاقة 👇
    meetCastTitle: "Meet the Cast",
    meetCastDesc: "Discover the characters from The Amazing Digital Circus and learn about the studio behind the magic.",

    // Meet The Cast Page
    backToDash: "Back to Dashboard",
    universeTitle: "Welcome to",
    universeSpan: "The Amazing Digital Circus",
    universeDesc1: "These unforgettable characters are from The Amazing Digital Circus, an original series created by Gooseworx and Glitch Productions.",
    universeDesc2: "This chess game is a fan-made tribute bringing these beloved characters to life in an interactive chess battle experience.",
    visitGlitch: "Visit Glitch Productions",
    castTitle: "Meet the",
    castSpan: "Cast",
    eloRating: "ELO Rating",

    // Developer Section
    devTitle: "Meet the",
    devSpan: "Developer",
    devDesc: "Built with passion and precision by a chess-loving developer. This project combines AI personalities, strategic gameplay, and the beloved characters.",
    devConnect: "If you love this project, connect with me and let's build amazing things together!",

    // Characters Data
    char_pomni: { name: "Pomni", role: "The Anxious Thinker", desc: "Confused and self-doubting, Pomni approaches chess with nervous energy." },
    char_jax: { name: "Jax", role: "The Strategist", desc: "Quick-witted and cunning, Jax plays with calculated precision." },
    char_caine: { name: "Caine", role: "The Ringmaster", desc: "Charismatic and unpredictable, Caine orchestrates every move theatrically." },
    char_kinger: { name: "Kinger", role: "The Veteran", desc: "Experienced and contemplative, Kinger plays with wisdom earned." },
    char_ragatha: { name: "Ragatha", role: "The Balanced Player", desc: "Patient and methodical, Ragatha balances offense and defense." },
  },
  ar: {
    // الداشبورد والعام
    brand: "ألعاب",
    brandSpan: "بريميوم",
    meetCastBtn: "طاقم العمل",
    logoutBtn: "خروج",
    btnLang: "English",
    welcomeTitle: "مرحباً بك في",
    welcomeDesc: "لقد سجلت الدخول بنجاح! اختر لعبة للبدء.",
    playNow: "العب الآن",
    exploreBtn: "استكشف",
    footerText: "© 2026 منصة الألعاب المميزة. جميع الحقوق محفوظة.",

    // أسماء الألعاب
    chessTitle: "الشطرنج ضد الذكاء",
    chessDesc: "تحدى شخصيات الذكاء الاصطناعي المميزة لدينا بأساليب لعب فريدة.",
    globeTitle: "لعبة الكرة الأرضية",
    globeDesc: "اختبر معلوماتك الجغرافية وابحث عن دول العالم على خريطة ثلاثية الأبعاد!",
    spyTitle: "برا السالفة",
    spyDesc: "اكتشف الجاسوس المختبئ بينكم! لعبة ذكاء، شك، وتحقيق حماسية جداً.",
    // 👇 تمت إضافة هذه الأسطر للبطاقة 👇
    meetCastTitle: "تعرف على الطاقم",
    meetCastDesc: "اكتشف شخصيات السيرك الرقمي المذهل وتعرف على الاستوديو الذي يقف خلف هذا السحر.",

    // صفحة طاقم العمل
    backToDash: "العودة للوحة التحكم",
    universeTitle: "مرحباً بكم في",
    universeSpan: "السيرك الرقمي المذهل",
    universeDesc1: "هذه الشخصيات التي لا تُنسى مأخوذة من السيرك الرقمي المذهل، وهي سلسلة أصلية من إنتاج Gooseworx و Glitch Productions.",
    universeDesc2: "هذه اللعبة هي تكريم من المعجبين لإحياء هذه الشخصيات في تجربة شطرنج تفاعلية حماسية.",
    visitGlitch: "زيارة Glitch Productions",
    castTitle: "تعرف على",
    castSpan: "الطاقم",
    eloRating: "تصنيف ELO",

    // قسم المطور
    devTitle: "تعرف على",
    devSpan: "المطور",
    devDesc: "تم بناء هذا المشروع بشغف ودقة بواسطة مبرمج محب للشطرنج. يجمع المشروع بين الذكاء الاصطناعي والشخصيات المحبوبة.",
    devConnect: "إذا أعجبك المشروع، تواصل معي لنبني أشياء مذهلة معاً!",

    // بيانات الشخصيات
    char_pomni: { name: "بومني", role: "المفكرة القلقة", desc: "مرتبكة وتشك في نفسها، تتعامل بومني مع الشطرنج بطاقة متوترة وتفكير زائد." },
    char_jax: { name: "جاكس", role: "المخطط الاستراتيجي", desc: "سريع البديهة وماكر، يلعب جاكس بدقة محسوبة وتكتيكات غير متوقعة." },
    char_caine: { name: "كاين", role: "مدير الحلبة", desc: "كاريزمي وغير متوقع، يدير كاين كل حركة بلمسة مسرحية فريدة." },
    char_kinger: { name: "كينجر", role: "المخضرم", desc: "خبير ومتأمل، يلعب كينجر بحكمة اكتسبها من خلال عدد لا يحصى من الألعاب." },
    char_ragatha: { name: "راغاثا", role: "اللاعبة المتوازنة", desc: "صبورة ومنظمة، توازن راغاثا بين الهجوم والدفاع بتصميم لبق." },
  }
};

export const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const toggleLanguage = () => {
    setLanguage((prevLang) => (prevLang === 'en' ? 'ar' : 'en'));
  };

  const t = translations[language];

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = React.useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};