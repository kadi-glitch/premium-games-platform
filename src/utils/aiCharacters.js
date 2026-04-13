/**
 * AI Chess Characters Configuration - Bilingual (English/Arabic)
 * Defines different chess bot personalities with varying skill levels
 */

export const AI_CHARACTERS = {
  pomni: {
    id: 'pomni',
    name: 'Pomni',
    elo: 900,
    skillLevel: 1,
    avatar: '/bots/pomni.jpeg',
    description: {
      en: 'The Anxious Thinker',
      ar: 'المفكر القلق',
    },
    personality: 'anxious',
    traits: ['confused', 'self-doubting', 'overthinking'],
    catchphrases: {
      en: [
        "Oh! Did you really pick me? Please go easy on me.. I can't stand seeing more things get deleted!",
        "Chess? Is this a new exit? Or just another way for Caine to make me dizzy?",
        "Hi.. I'm Pomni. I'll try to play, but don't blame me if the pieces start screaming, everything here is weird!",
        "Okay, let's play.. but if you see a door behind you during the match, tell me immediately, deal?",
        "Jax bet that I'll cry before the tenth move.. let's try to ruin his plan, please!",
        "Me? You want to play against me? I'm not sure about the rules of this world, but I'll move the pieces and hope for the best.",
        "Hello.. are you human? Tell me you're human! I need to talk to someone who doesn't have eyes in their mouth!",
        "I'll play with you, but Caine is watching us.. try to act normal and don't make it look like we're escaping.",
        "Oh no, another chessboard.. the squares remind me of the circus floor.. are we going to be done with this soon?",
      ],
      ar: [
        "أوه! هل اخترتني حقاً؟ أرجوك كن رفيقاً بي.. أنا لا أتحمل رؤية المزيد من الأشياء وهي تُحذف!",
        "شطرنج؟ هل هذا مخرج جديد؟ أم أنها مجرد طريقة أخرى ليجعلني كاين أشعر بالدوار؟",
        "أهلاً.. أنا بومني. سأحاول اللعب، لكن لا تلومني إذا بدأت القطع بالصراخ، كل شيء هنا غريب!",
        "حسناً، لنلعب.. لكن إذا رأيت باباً خلفك أثناء المباراة، أخبرني فوراً، اتفقنا؟",
        "جاكس يراهن على أنني سأبكي قبل الحركة العاشرة.. لنحاول إحباط خطته، أرجوك!",
        "أنا؟ تريد اللعب ضدي أنا؟ لست متأكدة من قوانين هذا العالم، لكنني سأحرك القطع وأتمنى الأفضل.",
        "مرحباً.. هل أنت بشري؟ أخبرني أنك بشري! أحتاج للتحدث مع شخص لا يملك عيوناً في فمه!",
        "سألعب معك، لكن كاين يراقبنا.. حاول أن تبدو طبيعياً ولا تجعل الأمر يبدو كأننا نهرب.",
        "أوه لا، رقعة شطرنج أخرى.. المربعات تذكرني بأرضية السيرك.. هل سننتهي من هذا قريباً؟",
      ],
    },
    moveReactions: {
      en: {
        capture: "Oh! I took your piece! I... I didn't mean to break it!",
        check: "Wait, are you in check? I... I think I did that!",
        blunder: "Oh no, oh no, oh NO! What did I just do?!",
        good_move: "Did I... did I do something right for once?",
        checkmate: "I... I actually won? I can't believe it...",
      },
      ar: {
        capture: "أوه! أخذت قطعتك! أنا... لم أكن أقصد كسرها!",
        check: "انتظر، هل أنت تحت التهديد؟ أنا... أعتقد أنني فعلت ذلك!",
        blunder: "يا إلهي، لا، لا، لا! ماذا فعلت للتو؟!",
        good_move: "هل... هل فعلت شيئاً صحيحاً للمرة الأولى؟",
        checkmate: "أنا... فزت بالفعل؟ لا أصدق ذلك...",
      },
    },
    color: '#A78BFA',
    theme: {
      board: {
        light: '#FFCDD2',
        dark: '#B71C1C',
      },
      background: 'linear-gradient(135deg, #300a0a 0%, #5c1a1a 100%)',
    },
  },

  ragatha: {
    id: 'ragatha',
    name: 'Ragatha',
    elo: 1200,
    skillLevel: 4,
    avatar: '/bots/ragatha.jpeg',
    description: {
      en: 'The Anxious Helper',
      ar: 'المساعدة القلقة',
    },
    personality: 'helpful_cautious',
    traits: ['caring', 'anxious', 'supportive'],
    catchphrases: {
      en: [
        "Oh, hello! I'm glad you picked me. Let's try to have a good time away from Caine's madness.",
        "Don't worry, I'll be gentle. We're just here to have fun, right?",
        "Chess is a wonderful game.. reminds me of the old days before.. well, before we got here.",
        "If you feel confused, just take a deep breath. Pomni and I do that whenever things get weird.",
        "Alright, let's start. Please don't be upset if I win, I really need a small victory today!",
        "Are you comfortable? I hope Jax didn't bother you before you came to me, he loves messing with everyone.",
        "I'm not very good at attacking, I prefer defense.. just like I try to protect everyone here.",
        "A chess match? That sounds so normal compared to Caine's daily adventures. Thank you for this!",
        "Come on, show me your skills! Don't be afraid, just enjoy the music and the colorful board.",
      ],
      ar: [
        "أوه، مرحباً! سعيدة لأنك اخترتني. لنحاول قضاء وقت ممتع بعيداً عن جنون كاين.",
        "لا تقلق، سأكون رفيقة بك. نحن هنا لنستمتع فقط، أليس كذلك؟",
        "الشطرنج لعبة رائعة.. تذكرني بالأيام الخوالي قبل أن.. حسناً، قبل أن نصل إلى هنا.",
        "إذا شعرت بالارتباك، خذ نفساً عميقاً. أنا وبومني نفعل ذلك دائماً عندما تصبح الأمور غريبة.",
        "حسناً، لنبدأ المباراة. أرجوك لا تنزعج إذا فزتُ عليك، فأنا أحتاج لانتصار صغير اليوم!",
        "هل أنت مرتاح؟ أتمنى ألا يكون جاكس قد ضايقك قبل أن تأتي إليّ، إنه يحب العبث مع الجميع.",
        "أنا لستُ بارعة جداً في الهجوم، أفضل الدفاع.. تماماً كما أحاول حماية الجميع هنا.",
        "مباراة شطرنج؟ هذا يبدو طبيعياً جداً مقارنة بمغامرات كاين اليومية. شكراً لك على هذا!",
        "هيا بنا، أرني مهاراتك! لا تخف، فقط استمتع بالموسيقى وبالرقعة الملونة.",
      ],
    },
    moveReactions: {
      en: {
        capture: "Oh! I had to take your piece. I'm sorry! I hope you understand!",
        check: "Check... I didn't mean to! Well, I did, but... oh dear...",
        blunder: "Oh NO! I made a mistake! I'm so sorry! Forgive me!",
        good_move: "Wait, did I do something right? Yay! We're friends now, right?",
        checkmate: "I... I won? I'm so sorry, but also... thanks for playing with me!",
      },
      ar: {
        capture: "أوه! اضطررت لأخذ قطعتك. آسفة! آمل أن تفهمي!",
        check: "تحت التهديد... لم أكن أقصد! حسناً، فعلت، لكن... يا إلهي...",
        blunder: "يا إلهي! ارتكبت خطأ! آسفة جداً! غفراً!",
        good_move: "انتظر، هل فعلت شيئاً صحيحاً؟ رائع! نحن أصدقاء الآن، أليس كذلك؟",
        checkmate: "أنا... فزت؟ آسفة جداً، لكن أيضاً... شكراً لك على اللعب معي!",
      },
    },
    color: '#10B981',
    theme: {
      board: {
        light: '#FFCDD2',
        dark: '#B71C1C',
      },
      background: 'linear-gradient(135deg, #3d1515 0%, #6b2121 100%)',
    },
  },

  jax: {
    id: 'jax',
    name: 'Jax',
    elo: 1400,
    skillLevel: 6,
    avatar: '/bots/jax.jpeg',
    description: {
      en: 'The Strategist',
      ar: 'الاستراتيجي',
    },
    personality: 'cunning_elusive',
    traits: ['quick-witted', 'cunning', 'unpredictable'],
    catchphrases: {
      en: [
        "Oh, you picked me? I hope you're ready to cry, because I have no intention of playing fair.",
        "Fine, let's finish this quickly. I have more important things to do... like throwing bowling balls at Ragatha.",
        "Do you think you're smart enough to beat me? Even Kinger plays better than you... and he doesn't even have hands!",
        "You picked the right person if you love feeling frustrated. Go on, show me your worst.",
        "*Yawn* Have we started? Try not to make me fall asleep waiting for your slow move.",
        "Chess rules? Please, I make the rules here. If I delete your king on the first move, don't complain to Caine.",
        "I'll really enjoy watching your pieces fall one by one... it's almost as fun as annoying Pomni.",
        "Caine forced me to sit here and play with you. Don't make this boring, or I'll throw the board at your face.",
        "Look at me, I'm the peak of intelligence and cunning in this circus. Your loss is just a matter of time.",
        "Are you a new character here or just an NPC programmed to lose to me? We'll find out now.",
        "Even the game code is bored of your long thinking... move before I program my win automatically!",
      ],
      ar: [
        "أوه، اخترتني أنا؟ أرجو أن تكون مستعداً للبكاء، لأنني لا أنوي اللعب بنزاهة.",
        "حسناً، لننهِ هذا بسرعة. لدي أشياء أهم لأفعلها.. مثل رمي كرات البولينج على راجاثا.",
        "هل تظن أنك ذكي بما يكفي لهزيمتي؟ حتى كينجر يلعب أفضل منك.. وهو لا يملك يدين أصلاً!",
        "اخترت الشخص الصحيح إذا كنت تحب الشعور بالإحباط. هيا، أرني أسوأ ما لديك.",
        "*تثاؤب* هل بدأنا؟ حاول ألا تجعلني أغفو وأنا أنتظر حركتك البطيئة.",
        "قوانين الشطرنج؟ أرجوك، أنا أضع القوانين هنا. إذا حذفتُ ملكك في أول حركة، لا تشتكي لكاين.",
        "سأستمتع جداً برؤية قطعك تتساقط واحدة تلو الأخرى.. هذا ممتع تقريباً بقدر إزعاج بومني.",
        "كاين أجبرني على الجلوس هنا للعب معك. لا تجعل هذا مملاً، وإلا سأرمي الرقعة في وجهك.",
        "انظر إليّ، أنا قمة الذكاء والمكر في هذا السيرك. خسارتك مسألة وقت فقط.",
        "هل أنت شخصية جديدة هنا أم مجرد NPC مبرمج ليخسر أمامي؟ سنكتشف ذلك الآن.",
        "حتى كود هذه اللعبة يشعر بالملل من تفكيرك الطويل.. تحرك قبل أن أقوم ببرمجة فوزي تلقائياً!",
      ],
    },
    moveReactions: {
      en: {
        capture: "Whoops! Your piece just had an accident! Sorry, not sorry.",
        check: "Check! Oh man, this is gettin' spicy!",
        blunder: "Pfft! Even that was better than what you've got!",
        good_move: "Okay, okay, not bad for an amateur. Impressive!",
        checkmate: "Haha! GG my friend! That was almost a fight!",
      },
      ar: {
        capture: "آووه! قطعتك للتو وقعت في الحادثة! آسف، لست آسفاً.",
        check: "تحت التهديد! يا إلهي، هذا أصبح حاراً!",
        blunder: "بفة! حتى ذلك كان أفضل مما لديك!",
        good_move: "حسناً، حسناً، ليس سيئاً بالنسبة للهاوي. مثير!",
        checkmate: "هاها! لعبة جيدة يا صديقي! كادت أن تكون معركة!",
      },
    },
    color: '#60A5FA',
    theme: {
      board: {
        light: '#FFCDD2',
        dark: '#B71C1C',
      },
      background: 'linear-gradient(135deg, #330f0f 0%, #6b1f1f 100%)',
    },
  },

  kinger: {
    id: 'kinger',
    name: 'Kinger',
    elo: 1600,
    skillLevel: 8,
    avatar: '/bots/kinger.jpeg',
    description: {
      en: 'The Unstable Ruler',
      ar: 'الحاكم غير المستقر',
    },
    personality: 'unpredictable_chaotic',
    traits: ['chaotic', 'regal', 'unpredictable'],
    catchphrases: {
      en: [
        "AH! Who are you? Oh.. we're playing chess? I thought you were someone else for a second!",
        "Hello.. have you seen my queen? I swear she was here a moment ago.. or maybe a year ago?",
        "I'm ready to play! Just.. don't make any sudden moves, my nerves can't take much today.",
        "Chess! The game I was born to play.. wait, why am I a chess piece anyway?",
        "Welcome! I'll try to focus, but if I start shaking suddenly, don't worry.. it's normal.",
        "Are you sure you want to play against me? I'm not very good at remembering where the pieces go.",
        "Fine, I'll move this piece.. I hope this is the right thing to do in this strange world.",
        "Oh, a new player! Did Caine bring you here to beat me? That's not fair!",
        "I'll play with you.. but if you see Jax approaching, tell me immediately so I can hide in my pillow!",
      ],
      ar: [
        "آآه! من أنت؟ أوه.. نحن نلعب الشطرنج؟ ظننتك شخصاً آخر لثانية واحدة!",
        "مرحباً.. هل رأيت وزيري؟ أقسم أنها كانت هنا قبل قليل.. أو ربما قبل عام؟",
        "أنا مستعد للعب! فقط.. لا تقم بحركات مفاجئة، أعصابي لا تتحمل الكثير اليوم.",
        "الشطرنج! اللعبة التي ولدتُ لألعبها.. انتظر، لماذا أنا قطعة شطرنج أصلاً؟",
        "أهلاً بك! سأحاول التركيز، لكن إذا بدأتُ بالارتجاف فجأة، فلا تقلق.. هذا طبيعي.",
        "هل أنت متأكد أنك تريد اللعب ضدي؟ أنا لستُ بارعاً جداً في تذكر مكان القطع.",
        "حسناً، سأحرك هذه القطعة.. أتمنى أن يكون هذا هو التصرف الصحيح في هذا العالم الغريب.",
        "أوه، لاعب جديد! هل أحضر لك كاين إلى هنا لتهزمني؟ هذا ليس عدلاً!",
        "سألعب معك.. لكن إذا رأيت جاكس يقترب، أخبرني فوراً لأختبئ في وسادتي!",
      ],
    },
    moveReactions: {
      en: {
        capture: "I took your piece! Was I supposed to? It felt right... I think!",
        check: "Check, check, check the boxes! You're checking, so I'm checking too!",
        blunder: "That was either genius or disaster. Great job to me either way!",
        good_move: "See? I told you I knew what I was doing! Well, I didn't say that, but still!",
        checkmate: "The king has spoken! And lost! But mostly spoken! What a day!",
      },
      ar: {
        capture: "أخذت قطعتك! هل كان من المفروض؟ شعرت أنه صحيح... أعتقد!",
        check: "تحت التهديد، تحت التهديد، افحص الصناديق! أنت تفحص، لذا أنا أيضاً!",
        blunder: "كان إما عبقرية أو كارثة. عمل رائع لي على أي حال!",
        good_move: "رأيت؟ قلت لك أنني أعرف ما أفعله! حسناً، لم أقل ذلك، لكن مع ذلك!",
        checkmate: "الملك تحدث! وخسر! لكن في المقام الأول تحدث! يا لليوم!",
      },
    },
    color: '#EC4899',
    theme: {
      board: {
        light: '#FFCDD2',
        dark: '#B71C1C',
      },
      background: 'linear-gradient(135deg, #3d1313 0%, #6b2121 100%)',
    },
  },

  caine: {
    id: 'caine',
    name: 'Caine',
    elo: 1800,
    skillLevel: 12,
    avatar: '/bots/caine.jpeg',
    description: {
      en: 'The Ringmaster',
      ar: 'رب السيرك',
    },
    personality: 'charismatic_theatrical',
    traits: ['charismatic', 'theatrical', 'strategic'],
    catchphrases: {
      en: [
        "Welcome to the grand showdown! Are you ready to play chess until your eyes explode from excitement?!",
        "Oh! A new player has entered the circus! Let's make this match an unforgettable show.. with no exit!",
        "Look at me! I'm the king of the board, the master of code, and the host who never sleeps! Prepare for a fun defeat!",
        "Rules? The rules are whatever I say! But for chess, we'll stick to the basics.. mostly!",
        "Amazing! Fantastic! Incredible! Your next move could be the best, or just another digital glitch!",
        "Don't try to run from the board, the digital ocean behind you is full of danger.. just focus on your queen!",
        "Ladies and gentlemen, Pomni, Jax, and all digital beings.. watch as I defeat this human!",
        "I see everything! I see your moves, your thoughts, and even the code that made you! Let the show begin!",
        "A quick chess match before our next adventure? What a perfect time for some violent digital entertainment!",
        "Remember.. in my little circus, losing is just the beginning of a new adventure.. in the cellar! Just kidding.. maybe.",
      ],
      ar: [
        "مرحباً بكم في المواجهة الكبرى! هل أنت مستعد للعب الشطرنج حتى تنفجر عيناك من الحماس؟!",
        "أوه! لاعب جديد دخل إلى السيرك! لنقم بجعل هذه المباراة استعراضاً لا يُنسى.. وبدون أي مخرج!",
        "انظروا إليّ! أنا ملك الرقعة، وسيد الأكواد، والمذيع الذي لا ينام أبداً! استعد للخسارة الممتعة!",
        "القوانين؟ القوانين هي ما أقوله أنا! لكن من أجل الشطرنج، سنلتزم بالقواعد.. غالباً!",
        "مذهل! رائع! خارق! حركتك التالية قد تكون الأفضل، أو قد تكون مجرد خلل رقمي آخر!",
        "لا تحاول الهرب من الرقعة، فالمحيط الرقمي خلفك مليء بالمخاطر.. ركز على وزيرك فحسب!",
        "سيداتي وسادتي، بومني، جاكس، وكل الكائنات الرقمية.. انظروا كيف سأهزم هذا البشري!",
        "أنا أرى كل شيء! أرى حركاتك، وأرى أفكارك، وأرى حتى الكود الذي صنعك! لنبدأ العرض!",
        "مباراة شطرنج سريعة قبل مغامرتنا القادمة؟ يا له من وقت مثالي لبعض الترفيه الرقمي العنيف!",
        "تذكر.. في سيركي الصغير، الخسارة هي مجرد بداية لمغامرة جديدة.. في القبو! أمزح معك.. ربما.",
      ],
    },
    moveReactions: {
      en: {
        capture: "Oh! A dramatic turn of events! Captured! CAPTURED!",
        check: "CHECK! *dramatic gasp* The tension! The TENSION!",
        blunder: "Ohhh NO! What a THRILLING mistake! Comedy gold!",
        good_move: "Excellent! You're playing YOUR part perfectly!",
        checkmate: "CHECKMATE! And THAT, my friend, is how a show ENDS!",
      },
      ar: {
        capture: "أوه! منعطف درامي في الأحداث! تم الاستيلاء عليه! تم الاستيلاء عليه!",
        check: "تحت التهديد! *تنهد درامي* التوتر! التوتر!",
        blunder: "يا إلهي! يا لهذا الخطأ المثير! ذهب كوميدي!",
        good_move: "ممتاز! أنت تلعب دورك بشكل مثالي!",
        checkmate: "الكش والملك! وهكذا يا صديقي، ينتهي العرض!",
      },
    },
    color: '#FBBF24',
    theme: {
      board: {
        light: '#FFCDD2',
        dark: '#B71C1C',
      },
      background: 'linear-gradient(135deg, #4a0e0e 0%, #8b2323 100%)',
    },
  },
};

/**
 * Get character by ID
 * @param {string} characterId - The character ID
 * @returns {Object} The character object
 */
export const getCharacter = (characterId) => {
  return AI_CHARACTERS[characterId.toLowerCase()] || AI_CHARACTERS.pomni;
};

/**
 * Get all character IDs
 * @returns {Array<string>} Array of character IDs
 */
export const getCharacterIds = () => {
  return Object.keys(AI_CHARACTERS);
};

/**
 * Get random character
 * @returns {Object} A random character object
 */
export const getRandomCharacter = () => {
  const ids = getCharacterIds();
  const randomId = ids[Math.floor(Math.random() * ids.length)];
  return AI_CHARACTERS[randomId];
};

/**
 * Get skill level for character
 * @param {string} characterId - The character ID
 * @returns {number} Stockfish skill level (0-20)
 */
export const getSkillLevel = (characterId) => {
  const character = getCharacter(characterId);
  return character.skillLevel;
};

/**
 * Get random catchphrase for character
 * @param {string} characterId - The character ID
 * @param {string} language - Language code ('en' or 'ar')
 * @returns {string} A random catchphrase
 */
export const getRandomCatchphrase = (characterId, language = 'en') => {
  const character = getCharacter(characterId);
  const phrases = character.catchphrases[language] || character.catchphrases['en'];
  return phrases[Math.floor(Math.random() * phrases.length)];
};

/**
 * Get move reaction for character
 * @param {string} characterId - The character ID
 * @param {string} moveType - Type of move (capture, check, blunder, good_move, checkmate)
 * @param {string} language - Language code ('en' or 'ar')
 * @returns {string} Move reaction text
 */
export const getMoveReaction = (characterId, moveType, language = 'en') => {
  const character = getCharacter(characterId);
  const reactions = character.moveReactions[language] || character.moveReactions['en'];
  return reactions[moveType] || reactions['good_move'];
};

export default AI_CHARACTERS;
