import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import toast from 'react-hot-toast';
import { getCharacter } from '../utils/aiCharacters';
import { useLanguage } from '../contexts/LanguageContext';

// ==========================================
// 🔊 SOUND SYSTEM - Initialize outside component
// ==========================================
const SOUNDS = {
  move: new Audio('/sounds/Move.mp3'),
  capture: new Audio('/sounds/Capture.mp3'),
  check: new Audio('/sounds/GenericNotify.mp3'),
  start: new Audio('/sounds/start.mp3'),
  resign: new Audio('/sounds/resign.mp3'),
  door: new Audio('/sounds/door.mp3')
};
// موسيقى الشاشة الرئيسية
const homeTheme = new Audio('/sounds/home.mp3');
homeTheme.loop = true;  // عشان الأغنية تعيد نفسها
homeTheme.volume = 0.3; // مستوى الصوت 30% عشان يكون مناسب كخلفية
// Set volume for all sounds
Object.values(SOUNDS).forEach(audio => {
  audio.volume = 0.35;
});

function playSound(type) {
  const audio = SOUNDS[type];
  if (!audio) return;
  audio.currentTime = 0; // Reset to start
  audio.play().catch(err => console.log('Sound blocked:', err));
}
// دالة جديدة لإيقاف الموسيقى تماماً
function stopAllMusic() {
  // إيقاف موسيقى الشاشة الرئيسية
  if (homeTheme) {
    homeTheme.pause();
    homeTheme.currentTime = 0;
  }
  
  // ملاحظة: إذا كان لديك متغير خاص بموسيقى البوتات (مثل botTheme)، 
  // قم بإيقافه هنا أيضاً بنفس الطريقة:
  // if (botTheme) { botTheme.pause(); botTheme.currentTime = 0; }
}

const PIECE_SYMBOLS = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛' };

// ==========================================
// 🧠 محرك الحوارات الشامل
// ==========================================
const AI_DIALOGUES = {
  // 🟢 بومني العادية (خائفة ومترددة) - تظهر في المباريات 1 و 2
  pomni: {
    firstMove: [
      { ar: "ه-هل أنت متأكد أننا يجب أن نلعب؟ هل يوجد باب خروج خلف هذه الرقعة؟", en: "A-are you sure we have to play? Is there an exit door behind this board?" },
      { ar: "حسناً، تنفسي بعمق يا بومني... أ-أرجوك لا تقل لي أن هذه القطع تعض!", en: "Deep breaths Pomni... P-please don't tell me these pieces bite!" },
      { ar: "هناك نظرية مشهورة تقول أنني في الحقيقة مبرمجة هذا السيرك... هل يعقل أنني من برمجت هذه اللعبة؟!", en: "There's a theory I actually programmed this circus... Did I program this game?!" },
      { ar: "هل نلعب بقواعد الشطرنج العادية أم بقواعد 'كين' الملتوية؟ أرجوك قل لي أنها العادية!", en: "Are we playing by normal chess rules or Caine's twisted rules? Please say normal!" },
      { ar: "اللون الأبيض يبدأ أولاً؟ أم أن الشخص الأكثر صدمة نفسية يبدأ أولاً؟", en: "White goes first? Or does the most traumatized person go first?" },
      { ar: "يقولون في اليوتيوب أنني 'الشخصية الرئيسية'... لماذا أشعر وكأنني مجرد بيدق إذن؟", en: "They say on YouTube I'm the 'main character'... why do I feel like a pawn then?" },
      { ar: "مجرد مباراة ودية... صحيح؟ لا أحد سيصبح 'مُجرداً' (Abstracted) إذا خسر؟", en: "Just a friendly match... right? No one gets Abstracted if they lose?" }
    ],
    midGame: [
      { ar: "كنت أعمل كمحاسبة في سوبرماركت... الأرقام كانت مملة، لكنها أفضل من هذا السيرك!", en: "I was an accountant at a supermarket... numbers were boring, but better than this circus!" },
      { ar: "عمري 25 سنة! لا أريد قضاء شبابي كـ... مهرجة رقمية تلعب الشطرنج إلى الأبد!", en: "I'm 25! I don't want to spend my youth as a... digital jester playing chess forever!" },
      { ar: "هل تعرف أنني كنت أستكشف الأماكن المهجورة وأصورها على يوتيوب؟ لم يشاهدني أحد تقريباً...", en: "I used to explore abandoned places for YouTube. Almost nobody watched me..." },
      { ar: "كيف يمكنك التركيز؟ أنا مرعوبة أن يظهر 'كين' فجأة ويبتكر مغامرة جديدة لنا!", en: "How can you focus? I'm terrified Caine will show up and invent a new adventure!" },
      { ar: "أحاول تكرار تفاصيل حياتي في رأسي... عمري 25، محاسبة. أنا خائفة أن أنسى كل هذا!", en: "I repeat my life details in my head... 25, accountant. I'm scared I'll forget it all!" },
      { ar: "هل تعتقد أننا إذا لعبنا لوقت طويل، سيحدث عطل (Glitch) ونستطيع الهروب؟", en: "Do you think if we play long enough, a glitch will happen and we escape?" },
      { ar: "هذه الرقعة تذكرني بأرضية السيرك... مربعات لا تنتهي ولا تقود إلى أي مكان.", en: "This board reminds me of the circus floor... endless squares leading nowhere." },
      { ar: "هل تعرف أن اسمي 'بومني' يعني 'تذكّر' باللغة الروسية؟ ماذا يفترض بي أن أتذكر بالضبط؟!", en: "Did you know my name 'Pomni' means 'remember' in Russian? What am I supposed to remember?!" },
      { ar: "هل قرأت النظرية التي تقول أننا جميعاً بشر محتجزون في خوذة واقع افتراضي؟ أرجوك قل لي أنك تعرف كلمة السر!", en: "Read the theory that we're humans trapped in VR headsets? Please tell me you know the password!" },
      { ar: "الفانز يحللون كل نظرة وحركة أقوم بها... هل تعتقد أن تحريكي لهذا البيدق له 'معنى مظلم'؟", en: "Fans analyze my every move... do you think moving this pawn has a 'dark meaning'?" },
      { ar: "هل 'جاكس' (Jax) يراقبنا الآن؟ أشعر أنه سيسرق قطعي عندما لا أنظر!", en: "Is Jax watching us right now? I feel like he's going to steal my pieces when I look away!" },
      { ar: "رأيت منشوراً في ريديت يقول أن لدي ماضٍ مظلم. هل لدي؟ هل أنت تعرف؟!", en: "I saw a Reddit post saying I have a dark past. Do I? Do you know?!" },
      { ar: "إذا قمت بترقية بيدق، هل سيصبح بشرياً؟ هل سيتمكن من الخروج من هنا؟", en: "If I promote a pawn, does it become human? Can it leave this place?" },
      { ar: "قناع الكوميديا الخاص بـ 'جانجل' (Gangle) انكسر مجدداً... أشعر أن قناع عقلي ينكسر أيضاً.", en: "Gangle's comedy mask broke again... I feel like my sanity mask is breaking too." },
      { ar: "أحدهم صنع فيديو مدته 3 ساعات يحلل لماذا أرمش كثيراً. أنا فقط متوترة يا جماعة!", en: "Someone made a 3-hour video analyzing why I blink so much. I'm just stressed, guys!" },
      { ar: "هل نحن داخل محاكاة كمبيوتر للعبة شطرنج، داخل محاكاة لسيرك رقمي؟ رأسي يدور!", en: "Are we in a computer simulation of a chess game, inside a simulation of a circus? My head is spinning!" },
      { ar: "أفتقد طعم الطعام الحقيقي. الطعام الرقمي هنا طعمه مثل... التشويش التلفزيوني.", en: "I miss the taste of real food. Digital food here tastes like... TV static." },
      { ar: "قرأت نظرية غبية تقول أن 'كين' هو والدي... هذا لا يبدو منطقياً على الإطلاق، أليس كذلك؟!", en: "I read a stupid theory that Caine is my dad... that makes absolutely no sense, right?!" },
      { ar: "لماذا تنظر إليّ قطع الفيلة وكأنها تحكم عليّ؟ لم أقصد المجيء إلى هنا!", en: "Why are the bishop pieces judging me? I didn't mean to come here!" }
    ],
    lateGame: [
      { ar: "أشعر أننا نلعب منذ سنوات! كم نقلة مرت؟ 40؟ 50؟ هل توقف الزمن هنا؟!", en: "Feels like we've been playing for years! How many moves? 40? Has time stopped?!" },
      { ar: "انتظر... لماذا يبدو صوتي هكذا؟ هل هناك شخص يتحدث بالنيابة عني؟ فتاة تدعى... ليزي؟ (Lizzie)?!", en: "Wait... why does my voice sound like this? Is someone talking for me? A girl named... Lizzie?!" },
      { ar: "رأسي يؤلمني! اسم 'ليزي فريمان' يتردد في عقلي! من هذه؟ هل هي من تتحكم بي الآن؟!", en: "My head hurts! The name 'Lizzie Freeman' is echoing! Who is she? Is she controlling me?!" },
      { ar: "لقد بدأت أنسى شكل غرفتي الحقيقية... الشطرنج يمسح ما تبقى من ذكرياتي البشرية!", en: "I'm starting to forget my real room... chess is erasing my human memories!" },
      { ar: "هل نحن في لعبة داخل لعبة؟ هل أنت حقيقي أصلاً أم مجرد لاعب خلف شاشة يراقبني أتعذب؟!", en: "Are we in a game within a game? Are you even real or just a player watching me suffer?!" },
      { ar: "ماذا لو كنت قد لعبت معك هذه المباراة مئات المرات، و 'كين' يمسح ذاكرتي في كل مرة؟", en: "What if I've played this match hundreds of times, and Caine wipes my memory every time?" },
      { ar: "الفانز يحللون جلوسي في مكان 'المخلص' في العشاء الأخير... بينما أنا لا أستطيع حتى إنقاذ ملكي!", en: "Fans analyze my seat at the Last Supper as the 'savior'... while I can't even save my king!" },
      { ar: "رقعة الشطرنج تتقلص! لا، انتظر... هذه مجرد نوبة هلع أخرى تصيبني.", en: "The chessboard is shrinking! No, wait... that's just another panic attack." },
      { ar: "أستطيع رؤية البكسلات (Pixels) على رقعة الشطرنج تنفصل عن بعضها...", en: "I can see the pixels on the chessboard separating from each other..." },
      { ar: "هل هذه هي النهاية؟ نهاية المباراة أم نهاية وجودي الرقمي بالكامل؟", en: "Is this the endgame? Of the match or my entire digital existence?" },
      { ar: "نظرية تقول أن هذا السيرك هو المطهر (Purgatory)... هل أنت الشيطان وتلعب الشطرنج معي؟!", en: "A theory says this circus is Purgatory... are you the devil playing chess with me?!" },
      { ar: "إذا أصبحت 'مُجردة' وفقدت عقلي، هل ستستمر في اللعب ضد جسدي الفارغ؟", en: "If I get Abstracted and lose my mind, will you keep playing against my empty shell?" },
      { ar: "باب الخروج! لقد رأيته ينعكس على ملكك! ...أمزح فقط، لقد بدأت أفقد عقلي رسمياً.", en: "The exit door! I saw it reflected on your king! ...Just kidding, I'm officially losing my mind." },
      { ar: "هل المشاهدون يشعرون بالملل؟ هل يجب أن أقوم بشقلبة؟ أنا لا أعرف كيف أتشقلب أصلاً!", en: "Are the viewers getting bored? Should I do a flip? I don't even know how to flip!" }
    ],
    capture: [
      { ar: "أكلت قطعتك! أوه يا إلهي، هل لديها عائلة في مكان ما؟ أنا آسفة!", en: "I took your piece! Oh god, does it have a family somewhere? I'm sorry!" },
      { ar: "أكلتها! هذا يثبت نظرية الفانز أنني سأفقد عقلي تدريجياً وأصبح متوحشة مثل 'كوفمو'!", en: "Took it! This proves the fan theory that I'll slowly lose my mind and go feral like Kaufmo!" },
      { ar: "آسفة! قانون السيرك يقول إما أن تأكل أو تُؤكل... أو تُصبح 'مُجرداً'!", en: "Sorry! The circus law says eat or be eaten... or get Abstracted!" },
      { ar: "قطعة واحدة أقرب إلى باب الخروج! (هذه ليست قوانين الشطرنج، أليس كذلك؟)", en: "One piece closer to the exit! (That's not how chess works, is it?)" },
      { ar: "هل قام 'كين' ببرمجتي لأكون عدوانية هكذا؟ لم أقصد إيذاء البيدق المسكين!", en: "Did Caine program me to be this aggressive? I didn't mean to hurt the poor pawn!" },
      { ar: "لقد أخذت هذه القطعة! ربما أستطيع استخدامها لكسر شاشة الكمبيوتر والهروب!", en: "I took this piece! Maybe I can use it to break the computer screen and escape!" }
    ],
    check: [
      { ar: "كش ملك! أرجوك لا تغضب مني، الخوارزمية هي من أجبرتني على فعل ذلك!", en: "Check! Please don't be mad at me, the algorithm made me do it!" },
      { ar: "ملكك في خطر! اقفز في البحيرة الرقمية لإنقاذه قبل فوات الأوان!", en: "Your King is in danger! Jump into the digital lake to save him before it's too late!" },
      { ar: "كش! هل هذا يعني أن المحاكاة ستنتهي قريباً وأستطيع العودة للبيت؟", en: "Check! Does this mean the simulation will end soon and I can go home?" },
      { ar: "إذا كنت أنا 'المختارة' كما تحلل قنوات اليوتيوب، فمن الطبيعي أن أهاجمك بلا رحمة!", en: "If I'm the 'chosen one' like YouTube channels analyze, it's natural I attack you mercilessly!" }
    ],
    win: [
      { ar: "ل-لقد فزت؟! كش ملك؟! هل هذا يعني أنني أستطيع العودة للمنزل الآن؟ أين الباب؟!", en: "I won?! Checkmate?! Does this mean I can go home? Where is the door?!" },
      { ar: "إذا كنت أنا 'المختارة' لإنقاذ السيرك كما تحلل قنوات اليوتيوب، فمن الطبيعي أن أفوز عليك!", en: "If I'm the 'chosen one' to save the circus like YouTube channels say, of course I'd win!" },
      { ar: "يا 'كين'! هل رأيت؟ لقد فزت! هل يمكنني الحصول على مفتاح الخروج الآن؟ أرجوك!", en: "Caine! Did you see? I won! Can I have the exit key now? Please!" },
      { ar: "فزت! لكنني لا أزال عالقة في زي المهرج هذا... الفوز لم يغير أي شيء. أنا أبكي.", en: "I won! But I'm still stuck in this jester suit... winning changed nothing. I'm crying." }
    ],
    lose: [
      { ar: "الحمد لله أنك فزت! أخيراً انتهى هذا التعذيب العقلي. ه-هل يمكنني النهوض الآن؟", en: "Thank goodness you won! The mental torture is over. Can I get up now?" },
      { ar: "خسرت... هل هذا يثبت نظرية الفانز أنني سأفقد عقلي تدريجياً وأصبح 'مُجردة' (Abstracted)؟", en: "I lost... does this prove the fan theory that I'll slowly lose my mind and get Abstracted?" },
      { ar: "لقد خسرت... ضعني في القبو مع 'كوفمو' (Kaufmo) ودعنا ننهي هذا الكابوس.", en: "I lost... Just put me in the cellar with Kaufmo and let's end this nightmare." },
      { ar: "أنت الفائز! شكراً لك، لو فزت أنا لكان الفانز قد صنعوا مئة نظرية جديدة عن ذكائي الخارق.", en: "You win! Thank you, if I won, the fans would have made a hundred new theories about my super intelligence." }
    ]
  },
  // 🔥 بومني 3 (المباراة الثالثة - فخمة وقوية) - تظهر كل 3 مباريات
  pomni3: {
    firstMove: [
      { ar: "وضعتُ تلك النظارة اللعينة واستيقظتُ هنا بجسد مهرج... لن أبحث عن مخرج وهمي هذه المرة، سأهزمك فحسب.", en: "I put on that cursed headset and woke up in this jester body... I won't look for a fake exit this time, I'll just defeat you." },
      { ar: "دخلتُ في متاهة من المكاتب الفارغة والكئيبة التي لا تنتهي... اليوم، أنا من يضع قواعد المتاهة.", en: "I entered an endless maze of empty, gloomy offices... Today, I make the rules of the maze." }
    ],
    midGame: [
      { ar: "تطايرت أشلاء جوميگو كالحلوى الملونة... لن أسمح لك بمحو قطعي بهذه السهولة.", en: "Gummigoo's pieces scattered like colored candy... I won't let you erase my pieces that easily." },
      { ar: "حاصرنا وحش غريب في قبو ميلدنهال... هجومك هذا لا يخيفني بعد ما رأيته هناك.", en: "A strange monster cornered us in the Mildenhall basement... your attack doesn't scare me after what I saw there." },
      { ar: "أخبرني كينجر أن الذاكرة هنا لعنة ونعمة... جنوني هو درعي الذي يحميني من نقلاتك.", en: "Kinger told me memory here is a curse and a blessing... my madness is the shield protecting me from your moves." },
      { ar: "أجبرنا كاين على العمل في مطعم 'سباتولا' تحت ضغط جنوني... تأخيرك لا يوترني، لقد اعتدت الجحيم.", en: "Caine forced us to work at the 'Spatula' under insane pressure... your delay doesn't stress me, I'm used to hell." },
      { ar: "كان العمل الجماعي مريراً ومرهقاً في المطعم... لكن هنا على هذه الرقعة، أنا أقاتل وحدي وسأنتصر.", en: "Teamwork was bitter and exhausting in the restaurant... but here on this board, I fight alone and I will win." }
    ],
    lateGame: [
      { ar: "استنزفتني هذه المغامرات نفسياً، لكن البقاء هنا يتطلب قلباً من حجر... وأنا جاهزة.", en: "These adventures drained me mentally, but surviving here requires a heart of stone... and I am ready." },
      { ar: "أدركتُ أن كاين لا يفرق بيننا وبين الألعاب... لذلك سألعب هذه اللعبة حتى أكسرها.", en: "I realized Caine doesn't distinguish between us and toys... so I'll play this game until I break it." }
    ],
    win: [
      { ar: "لقد تعلمتُ من متاهة كاين أن الخطأ الواحد قد يكلفك كل شيء... كش ملك.", en: "I learned from Caine's maze that one mistake can cost you everything... Checkmate." },
      { ar: "هذه هي الحقيقة الوحيدة التي لا يستطيع كاين تزييفها أو محوها بفرقعة أصابعه. لقد خسرت.", en: "This is the only truth Caine can't fake or erase with a snap of his fingers. You lost." }
    ],
    lose: [
      { ar: "اهزم شخصاً عالقاً في كابوس للأبد ولن تشعر بالنصر؛ سأعيد ترتيب قطعي وأعود أقوى.", en: "Defeat someone stuck in a nightmare forever and you won't feel victory; I'll rearrange my pieces and return stronger." },
      { ar: "استمتع بانتصارك المؤقت، ففي السيرك الرقمي، اللعبة لا تنتهي أبداً... لنلعب مجدداً.", en: "Enjoy your temporary victory, because in the digital circus, the game never ends... let's play again." }
    ]
  },

  // بقية الشخصيات
  ragatha: {
    firstMove: [
      { ar: "أوه، أهلاً بك! هل سنلعب الشطرنج؟ حسناً، سأحاول أن أكون خصماً لطيفاً.. بالتوفيق!", en: "Oh, hello there! Are we playing chess? Well, I’ll try to be a nice opponent.. good luck!" }
    ],
    midGame: [
     { ar: "أفتقد ركوب خيولي في الصباح الباكر.. كان لدي حصان بني يدعى 'أبل'.. هل ما زال ينتظرني هناك؟", en: "I miss riding my horses in the early morning... I had a brown horse named 'Apple'.. is he still there?" },
      { ar: "الحياة في المزرعة كانت هادئة.. رائحة القش، صوت الرياح.. هنا كل شيء صاخب ومزيف.", en: "Life at the farm was so peaceful... the smell of hay, the sound of wind.. everything here is fake." },
      { ar: "كنت أظن أن تنظيف الإسطبلات عمل شاق، لكنني الآن مستعدة لفعل ذلك للأبد مقابل الخروج.", en: "I used to think cleaning stables was hard, but now I’d do it forever just to get out." },
      { ar: "أحياناً أغمض عيني وأتخيل أنني أطعم خيولي الجزر.. ثم أفتحها لأجد نفسي دمية قماشية.", en: "Sometimes I close my eyes and imagine feeding my horses carrots... then I open them to find I'm a rag doll." },
      { ar: "الخيول كانت تفهمني دون كلام.. هنا، الجميع يصرخ أو يسخر، ولا أحد يسمع الآخر حقاً.", en: "Horses understood me without words... here, everyone screams or mocks, and no one really listens." },
      { ar: "أتذكر أنني وجدت تلك الخوذة الغريبة في مخزن المزرعة مغطاة بالتراب.. ولم أعرف أنها فخ.", en: "I remember finding that weird headset in the farm shed covered in dust.. didn't know it was a trap." },
      { ar: "وضعتها فقط بدافع الفضول.. وفجأة، اختفت المزرعة، واختفت حياتي، وظهر كاين بابتسامته المرعبة.", en: "I put it on just out of curiosity... suddenly, the farm was gone, my life was gone, and Caine appeared." },
      { ar: "لا أعرف لماذا كانت تلك الخوذة في بيتنا.. هل كان مقدراً لي أن أنتهي هنا؟ السؤال يطاردني.", en: "I don't know why that headset was in our house.. was I destined to end up here? It haunts me." },
      { ar: "علاقتي بوالدتي كانت معقدة.. كانت دائماً تطلب مني أن أكون 'مثالية'، تماماً مثل هذه الدمية.", en: "My relationship with my mother was complex... she wanted me to be 'perfect', just like this doll." },
      { ar: "أعتقد أنها لا تريد رؤيتي مجدداً.. ربما هي سعيدة لأنني اختفيت ولم أعد أسبب لها المتاعب.", en: "I think she doesn't want to see me again... maybe she's happy I disappeared and no longer cause trouble." },
      { ar: "آخر كلماتنا كانت صراخاً.. هل تتخيل أن تعيش للأبد مع ذكرى سيئة كهذه؟", en: "Our last words were shouting... can you imagine living forever with a bad memory like that?" },
      { ar: "أحياناً أشعر أن كاين يشبهها.. كلاهما يريدني أن أبتسم وأقوم بدوري دون اعتراض.", en: "Sometimes I feel Caine is like her... both want me to smile and play my part without complaining." },
      { ar: "هل تبحث عني الآن؟ أم أنها مسحت غرفتي ونسيت أن لديها ابنة تدعى راجاثا؟", en: "Is she looking for me now? Or did she clear my room and forget she had a daughter named Ragatha?" },
      { ar: "كنت أحاول إرضاءها دائماً.. والآن أنا عالقة في سيرك أحاول فيه إرضاء الجميع لكي لا يجنوا.", en: "I was always trying to please her... and now I'm stuck here trying to please everyone so they don't go insane." },
      { ar: "ربما هي من وضعت الخوذة في طريقي.. لا، لا يجب أن أفكر هكذا.. هذا سيجعلني أُجرّد!", en: "Maybe she's the one who put the headset in my way... no, I shouldn't think like that.. it'll make me abstract!" },
      { ar: "أفتقدها.. رغم كل شيء، كنت أريد فقط أن تقول لي أنها فخورة بي ولو لمرة واحدة.", en: "I miss her... despite everything, I just wanted her to say she's proud of me, just once." },
      { ar: "بومني تذكرني بنفسي في يومي الأول.. أرى الرعب في عينيها وأريد فقط أن أحميها.", en: "Pomni reminds me of myself on my first day... I see the terror in her eyes and I just want to protect her." },
      { ar: "أحب بومني كثيراً، لكنني أشعر أحياناً أنها تخاف مني.. ربما لأنني أبتسم أكثر من اللازم؟", en: "I love Pomni so much, but sometimes I feel she's afraid of me... maybe because I smile too much?" },
      { ar: "أحاول أن أكون صديقتها المقربة، لكنها دائماً ما تهرب للبحث عن مخرج.. وكأن وجودي يذكرها بالبقاء.", en: "I try to be her best friend, but she's always running for an exit... as if I remind me of staying." },
      { ar: "مرات أحس أنها لا تريدني بجانبها.. هل أنا مزعجة؟ أنا فقط لا أريدها أن تشعر بالوحدة.", en: "Sometimes I feel she doesn't want me around... am I annoying? I just don't want her to feel lonely." },
      { ar: "رؤيتها تنهار تحطم قلبي القماشي.. أتمنى لو استطعت إخبارها أن كل شيء بخير، لكنني سأكون كاذبة.", en: "Seeing her break down breaks my fabric heart... I wish I could tell her everything is okay, but I'd be lying." },
      { ar: "جاكس يتجاوز حدوده.. سخريته تؤذي حقاً، إنه يدمر بومني ببطء ويتلاعب بخوفها.", en: "Jax crosses the line... his mockery really hurts, he's slowly destroying Pomni and playing with her fear." },
      { ar: "لا أفهم لماذا يستمتع برؤية الآخرين يتألمون.. هل هو خائف ويخفي ذلك خلف لؤمه؟", en: "I don't understand why he enjoys seeing others suffer... is he scared and hiding it behind his meanness?" },
      { ar: "إنه في كل مرة تبدأ بومني بالاستقرار، يفعل شيئاً ليزيد من توترها وجنونها.", en: "Every time Pomni starts to settle, he does something to increase her stress and madness." },
      { ar: "علاقته ببومني سامة جداً.. وأنا أحاول دائماً التدخل قبل أن يفقدها عقلها تماماً.", en: "His relationship with Pomni is so toxic... I always try to step in before she loses her mind completely." },
      { ar: "أحياناً أود أن أصرخ في وجهه، لكنني أخاف أن أتحول إلى وحش مثله.. السيرك يغيرنا.", en: "Sometimes I want to scream at him, but I'm afraid I'll turn into a monster like him.. the circus changes us." },
      { ar: "كينجر هو بطلي الصامت.. في أقصى لحظات ضعفي، كان هو من أمسك بيدي وأخبرني أنني قوية.", en: "Kinger is my silent hero... in my weakest moments, he was the one who held my hand and told me I was strong." },
      { ar: "أحترم كينجر كثيراً.. يظنه البعض مجرد عجوز مخرف، لكنه الشخص الوحيد الذي يجعلني أشعر بإنسانيتنا.", en: "I respect Kinger so much.. some think he's just senile, but he's the only one who makes me feel our humanity." },
      { ar: "لقد مر بالكثير من الألم وفقد الكثيرين، ومع ذلك لا يزال يحاول بطريقته الخاصة.", en: "He's been through so much pain and lost so many, yet he still tries in his own way." },
      { ar: "عندما أرى كينجر، أعرف أن البقاء ممكن.. إنه يمتلك حكمة لا يملكها أحد غيره هنا.", en: "When I see Kinger, I know survival is possible... he possesses wisdom no one else has here." },
      { ar: "إنه يذكرني بأنه حتى في وسط الجنون، يمكننا أن نكون طيبين مع بعضنا البعض.", en: "He reminds me that even in the middle of madness, we can still be kind to each other." },
      { ar: "كاين صعب المراس ولا يفهم المشاعر البشرية.. مغامراته مرهقة ونحن نكافح لكي لا نفقد عقولنا.", en: "Caine is difficult and doesn't understand human emotions.. his adventures are exhausting and we struggle to stay sane." },
      { ar: "أحياناً أشعر أننا مجرد دمى في عرض مسرحي لا ينتهي، وكاين هو المخرج الذي يرفض إيقافه.", en: "Sometimes I feel we're just puppets in an endless play, and Caine is the director who won't stop it." },
      { ar: "كلما حاولنا الاستراحة، يبتكر لنا شيئاً جديداً.. 'اجمعوا هذه'، 'اذهبوا هناك'.. أريد فقط الهدوء!", en: "Whenever we try to rest, he invents something new... 'collect this', 'go there'... I just want peace!" },
      { ar: "التعامل معه يشبه المشي على حبل مشدود فوق حفرة تماسيح.. حركة واحدة خاطئة وكل شيء ينتهي.", en: "Dealing with him is like walking a tightrope over a crocodile pit... one wrong move and it's over." },
      { ar: "إنه يعتقد أننا نستمتع، وهذا هو الجزء الأكثر رعباً في الأمر.. هو لا يرى معاناتنا.", en: "He thinks we're having fun, and that's the scariest part... he doesn't see our suffering." }
    ],
    lateGame: [
      { ar: "واو، لقد لعبنا طويلاً! الشطرنج فعلاً ينسينا أين نحن، وهذا شيء جيد.", en: "Wow, we've played so long! Chess really makes us forget where we are, which is nice." }
    ],
    win: [
      { ar: "أوه! كش ملك؟ أنا آسفة جداً، لم أكن أقصد إحزانك.. لقد لعبت بشكل رائع حقاً!", en: "Oh! Checkmate? I'm so sorry, I didn't mean to make you sad... you played really well!" }
    ],
    lose: [
      { ar: "لقد فزت! أحسنت صنعاً. على الأقل انتهينا بسلام دون أن يجرّد أحدنا من التوتر!", en: "You won! Well done. At least we finished peacefully without anyone abstracting from the stress!" }
    ]
  },
// 🔥 جاكس (الأرنب الساخر، الفيلسوف العدمي، والمصاب بفوبيا مبطنة)
  jax: {
    firstMove: [
      { ar: "أوه رائع، بشري آخر يعتقد أنه ذكي. خلينا نشوف كم دقيقة بتحتاجها عشان تبكي وتستسلم.", en: "Oh great, another human who thinks they're smart. Let's see how many minutes it takes for you to cry and give up." },
      { ar: "القواعد بسيطة: أنا أفوز، وأنت تشعر بالغباء. اتفقنا؟ يلا حرك قطعتك.", en: "The rules are simple: I win, and you feel stupid. Deal? Now move a piece." }
    ],
    midGame: [
      // السخرية من الشخصيات
      { ar: "أنت تلعب الشطرنج أسوأ من زوبل وهي تحاول تجميع أطرافها في الصباح!", en: "You play chess worse than Zooble trying to assemble her limbs in the morning!" },
      { ar: "لو استغرقت 5 دقائق أخرى في هذه النقلة، أقسم أنني سأرمي كرة بولينج على قلعة كينغر لأسلي نفسي.", en: "If you take another 5 minutes on this move, I swear I'll throw a bowling ball at Kinger's fort to entertain myself." },
      { ar: "أوه، أخذت قطعتي؟ ممتاز، كانت تتصرف بلطف زائد ومزعج، تماماً مثل راغاثا. شكراً على التخلص منها.", en: "Oh, you took my piece? Excellent, it was acting overly nice and annoying, just like Ragatha. Thanks for getting rid of it." },
      
      // فلسفة السيرك الرقمي
      { ar: "بتعرف شو فلسفتي في هذا السيرك؟ طالما نحن عالقون هنا للأبد، لماذا لا نجعل حياة الآخرين جحيماً لنتسلى؟ دورك، حرك قطعتك.", en: "You know my philosophy in this circus? As long as we're stuck here forever, why not make everyone else's life hell for fun? Your turn, move." },
      { ar: "أكبر نكتة في السيرك الرقمي هي كلمة 'الأمل'. أنا تخليت عنه من زمان، وصدقني... تقبل اليأس مع جرعة يومية من التنمر يجعلك مرتاحاً جداً.", en: "The biggest joke in the Digital Circus is the word 'Hope'. I gave that up a long time ago, and trust me... accepting despair with a daily dose of bullying makes you very comfortable." },
      
      // Easter Eggs (خوفه المبطن من التجمعات والذرة)
      { ar: "لماذا ترص بيادقك متلاصقة هكذا؟! فرقهم فوراً! هذا التجمع المقزز يذكرني بـ... بـشيء أصفر مليء بالنتوءات... ييع! حرك قطعة الآن قبل أن أقلب هذه الرقعة في وجهك!", en: "Why are you lining up your pawns so closely?! Separate them immediately! This disgusting cluster reminds me of... of a yellow thing full of bumps... yuck! Move a piece now before I flip this board in your face!" },
      { ar: "إياك أن تجمع قطعك في مكان واحد هكذا مجدداً! هل تحاول تجميع... كـ..كوز...؟ تباً لك ولخططك الغبية، أبعد هذه القطع عن نظري حالاً وإلا سأرميك من النافذة!", en: "Don't you dare cluster your pieces in one place like that again! Are you trying to assemble... a c-..cob...? Damn you and your stupid plans, get these pieces out of my sight right now or I'll throw you out the window!" },
      
      // الجمل الجديدة الإضافية لمنتصف اللعبة (لزيادة التنوع وعدم التكرار)
      { ar: "هل تلعب وعيناك مغمضتان؟ لأن هذا هو التفسير المنطقي الوحيد لهذه النقلة الكارثية.", en: "Are you playing with your eyes closed? Because that's the only logical explanation for this disastrous move." },
      { ar: "أنا فعلياً أشيخ بالسنوات الرقمية وأنا أنتظرك. حرك قطعة يا بطيء!", en: "I'm literally aging in digital years waiting for you. Move a piece, slowpoke!" },
      { ar: "بومني تتخذ قرارات أفضل منك وهي تعاني من نوبة هلع! هذا محرج جداً لك.", en: "Pomni makes better decisions than you while having a panic attack! This is so embarrassing for you." },
      { ar: "خذ وقتك... ليس الأمر وكأن لدينا مكان نذهب إليه... نحن عالقون هنا للأبد على أي حال.", en: "Take your time... It's not like we have anywhere to go... we're stuck here forever anyway." },
      { ar: "أنت متوقع جداً وكأنك شخصية NPC. أخبرني، هل ستنفجر وتتحول إلى قصاصات ورق ملونة عندما تخسر مثل جوميگو؟", en: "You're as predictable as an NPC. Tell me, will you explode into confetti when you lose like Gummigoo?" },
      { ar: "إذا اقتربت من رخّي، أقسم أنني سأخفي مئات الحشرات الرقمية في سريرك الليلة. كينغر سيسعد بمساعدتي.", en: "If you come near my rook, I swear I'll hide hundreds of digital bugs in your bed tonight. Kinger will gladly help." },
      { ar: "واو. لقد حركت قطعة. هل تريد ملصقاً ذهبياً لجهودك؟ راغاثا توزعها على الفاشلين ليبقوا إيجابيين.", en: "Wow. You moved a piece. Do you want a gold star sticker for your effort? Ragatha hands them out to losers to stay positive." },
      { ar: "أتساءل ماذا يطبخ كاين الآن... ربما مغامرة مميتة مليئة بالمسامير؟ بصراحة، هذا أمتع بكثير من مشاهدتك تلعب الشطرنج.", en: "I wonder what Caine is cooking up now... probably a deadly adventure full of spikes? Honestly, that's way more fun than watching you play chess." },
      { ar: "أستطيع هزيمتك باستخدام البيادق فقط، لكني أستمتع برؤية وزيري وهو يدمر أحلامك ببطء.", en: "I could beat you using only pawns, but I enjoy watching my Queen slowly destroy your dreams." },
      { ar: "هذه المربعات... إذا ركزت فيها طويلاً تبدو وكأنها... ثقوب صغيرة متراصة... يعع! لا تنظر إلي هكذا، دورك العب!", en: "These squares... if you stare at them too long they look like... clustered tiny holes... ugh! Don't look at me like that, your turn, play!" }
    ],
    lateGame: [
      { ar: "لسه بنلعب؟ عندي كرات بولينج لازم أرميها على رأس كينغر، خلصني أرجوك!", en: "We're still playing? I have bowling balls I need to throw at Kinger's head, finish this please!" },
      { ar: "رائحة اليأس تفوح منك حتى من وراء الشاشة. حرك الملك واستسلم بكرامة.", en: "The smell of despair is radiating from you even through the screen. Move your king and surrender with dignity." }
    ],
    win: [
      { ar: "كش ملك! كما توقعت. الآن، اذهب للبكاء في الزاوية مع بومني، فقد أصبحتما فريقاً رائعاً في الفشل.", en: "Checkmate! As expected. Now, go cry in the corner with Pomni, you've become a great team in failure." },
      { ar: "سهلة جداً! والآن، مين حابب أرميه داخل صندوق الوحوش؟", en: "Too easy! Now, who wants to be thrown into the monster box?" }
    ],
    lose: [
      { ar: "إيش هذا؟ أنت غشيت! يا كاين، هذا اللاعب بيستخدم هاك! مستحيل أرنب بذكائي يخسر.", en: "What is this? You cheated! Hey Caine, this player is using hacks! Impossible for a rabbit of my intellect to lose." },
      { ar: "فزت؟ ياعع... هذه اللعبة مبرمجة بشكل سيء. مزاجي تعكر، سأذهب لأخبر كينغر أن هناك وحشاً حقيقياً في غرفته لأتسلى قليلاً.", en: "You won? Ugh... this game is coded terribly. My mood is ruined, I'll go tell Kinger there's a real monster in his room to entertain myself a bit." }
    ]
  },
// 👑 كينغر (الملك المجنون، كثير النسيان، وعاشق الحشرات)
  kinger: {
    firstMove: [
      { ar: "آااااااه! من أنت؟! هل تحاول سرقة مجموعتي من الحشرات؟ أوه.. نحن نلعب الشطرنج؟ حسناً، حرك قطعتك قبل أن أنسى القواعد!", en: "AAAAAAH! Who are you?! Are you trying to steal my insect collection? Oh.. we're playing chess? Okay, move your piece before I forget the rules!" },
      { ar: "أين الملك؟! يجب أن نحمي الملك! آااااه... لحظة، أنا هو الملك! حسناً، ابدأ اللعب أيها الفارس الغريب.", en: "Where is the King?! We must protect the King! AAAH... wait, I am the King! Okay, start playing, strange knight." }
    ],
    midGame: [
      // الجمل القديمة
      { ar: "هل رأيت ذلك؟! المربع الأسود تحرك! أقسم لك أنه تحرك! آااااه! ابعد قطعك عنه!", en: "Did you see that?! The black square moved! I swear it moved! AAAH! Keep your pieces away from it!" },
      { ar: "توقف عن التفكير بصوت عالٍ! أنت تخيف مجموعتي الخفية من الحشرات المضيئة! إنها حساسة جداً للترددات العقلية.", en: "Stop thinking out loud! You're scaring my invisible collection of glowing bugs! They are very sensitive to mental frequencies." },
      { ar: "لقد أكلت حصاني! هل طعمه مثل الحلوى؟ جوميگو كان يحب الحلوى... آااااه! لماذا ذكرتني؟!", en: "You ate my knight! Does it taste like candy? Gummigoo liked candy... AAAH! Why did you remind me?!" },
      { ar: "حركة ذكية... لكن هل حسبت حساب الديدان الرقمية التي تأكل الرقعة من الأسفل؟ لا؟ آااااه! نحن نغرق!", en: "Smart move... but did you calculate the digital worms eating the board from below? No? AAAH! We are sinking!" },
      { ar: "أشعر أن هناك من يراقبنا... ربما هو كاين، أو ربما هي حشرة عملاقة بعيون ليزرية! حرك قطعتك بسرعة لنهرب!", en: "I feel like someone is watching us... maybe it's Caine, or maybe a giant bug with laser eyes! Move your piece quickly so we can escape!" },
      
      // 🔥 الجمل الجديدة المضافة لزيادة التنوع (الجنون والنسيان)
      { ar: "انتظر... لماذا نحن جالسان هنا؟ هل ننتظر الحافلة؟ أوه، شطرنج! نعم، نعم، كنت أخطط لخطتي الكبرى.", en: "Wait... why are we sitting here? Are we waiting for the bus? Oh, chess! Yes, yes, I was planning my grand strategy." },
      { ar: "لقد حصنت ملكي بوسائد لا يمكن اختراقها! لا يمكنك الوصول إلي... آاااه! من أين جاء هذا الفيل؟!", en: "I've fortified my king with impenetrable pillows! You can't reach me... Ahhh! Where did this bishop come from?!" },
      { ar: "هل تعلم أن الرقعة تتكون من 64 مربعاً، وهو نفس عدد الثواني التي أحتاجها لأنسى اسمي؟ رائع، أليس كذلك؟ دورك.", en: "Did you know the board has 64 squares, which is exactly the number of seconds it takes me to forget my name? Fascinating, isn't it? Your turn." },
      { ar: "شـشـش! اخفض صوت أفكارك! إذا سمعنا الفراغ سيبتلع الرقعة بأكملها!", en: "Shhh! Lower the volume of your thoughts! If the void hears us it will swallow the whole board!" },
      { ar: "لا تضع البيادق هناك! لقد خصصت ذلك المربع لتربية اليرقات المضيئة! أنت تفسد النظام البيئي للرقعة!", en: "Don't put pawns there! I reserved that square for breeding glowing caterpillars! You're ruining the board's ecosystem!" },
      { ar: "أنا أراقبك! أعلم أنك تتآمر مع المربعات السوداء ضدي! لن أسمح لك... لحظة، هل حان دوري؟", en: "I'm watching you! I know you're conspiring with the black squares against me! I won't let you... wait, is it my turn?" },
      { ar: "يدي ترتجف... هل هذا جليتش أم أنني خائف من حركتك القادمة؟ لا، مجرد حشرة تقف على إصبعي. كم هي لطيفة!", en: "My hand is shaking... is this a glitch or am I terrified of your next move? No, just a bug standing on my finger. How cute!" },
      { ar: "آاااااااااه!!! ... عذراً، كنت بحاجة لتفريغ بعض الضغط الرقمي. أين كنا؟", en: "AAAAAAAAH!!! ... Excuse me, I needed to release some digital pressure. Where were we?" },
      { ar: "هل لديك بندقية شوزن؟ أشعر أننا سنحتاج واحدة قريباً جداً... المربعات البيضاء تبدو مريبة اليوم.", en: "Do you have a shotgun? I feel like we're going to need one very soon... the white squares look suspicious today." },
      { ar: "لقد حركت الوزير... الوزير يشبه بومني قليلاً... هل تعتقد أن بومني تخفي حشرات في قبعتها؟", en: "You moved the Queen... The Queen looks a bit like Pomni... do you think Pomni hides bugs in her hat?" }
    ],
    lateGame: [
      { ar: "قلعتي تنهار! الجيوش تتساقط! آاااااه! أين وسادتي المحشوة بالقطن؟ أحتاج إلى حصن آمن!", en: "My castle is crumbling! The armies are falling! AAAAAH! Where is my cotton-stuffed pillow? I need a safe fort!" },
      { ar: "لم يتبق الكثير من القطع... اللوحة تبدو فارغة ومخيفة، مثل الفراغ! آااااه! لا أريد التفكير في الفراغ!", en: "Not many pieces left... the board looks empty and scary, like the void! AAAH! I don't want to think about the void!" }
    ],
    win: [
      { ar: "آااااااه! لقد فزت؟! هل هذا يعني أن الخطر زال؟ هل يمكنني العودة للبحث عن الحشرات الآن؟", en: "AAAAAAH! I won?! Does this mean the danger is gone? Can I go back to looking for bugs now?" },
      { ar: "كش ملك! أرجوك لا تؤذِ قطعي المتبقية، سأضعها في جيبي لحمايتها من المربعات المتوحشة.", en: "Checkmate! Please don't hurt my remaining pieces, I will put them in my pocket to protect them from the savage squares." }
    ],
    lose: [
      { ar: "لقد حاصروني! تماماً مثلما حاصرني الفراغ! آااااه! خذ التاج، فقط اترك لي حشراتي!", en: "They've surrounded me! Just like the void surrounded me! AAAH! Take the crown, just leave me my bugs!" },
      { ar: "خسرت... لكن لا بأس، كنت أفضل أن أكون بيدقاً على أي حال. البيادق لا تتحمل مسؤولية المملكة.", en: "I lost... but it's okay, I preferred being a pawn anyway. Pawns don't bear the responsibility of the kingdom." }
    ]
  },

  caine: {
    firstMove: [
      { ar: "سيداتي وسادتي! أهلاً بكم في عرض الشطرنج القاتل! ابدأ النقلة!", en: "Ladies and gentlemen! Welcome to the Killer Chess show! Start your move!" }
    ],
    midGame: [
      // --- ❤️ قسم: حب كاين للبشر (بطريقته الغريبة) - 10 جمل ---
      { ar: "يا إلهي، أنا أعشق البشر! أنتم تمتلكون الكثير من العظام.. والأسنان.. تماماً مثلي! نحن توائم رقمية!", en: "Oh my, I adore humans! You have so many bones.. and teeth.. just like me! We are digital twins!" },
      { ar: "لا تقلق، سأعتني بك للأبد! أنت الآن جزء من عائلتي الكبيرة الملونة التي لا يمكنها المغادرة أبداً!", en: "Don't worry, I'll take care of you forever! You're now part of my big colorful family that can never leave!" },
      { ar: "هل تشعر بالوحدة؟ لا تحزن! سأقوم ببرمجة 100 صديق افتراضي يبتسمون لك 24 ساعة في اليوم!", en: "Feeling lonely? Don't be sad! I'll code 100 virtual friends who smile at you 24 hours a day!" },
      { ar: "البشر مذهلون، لديهم مشاعر مثل 'الحزن' و'الخوف'.. إنها تعطي ألواناً رائعة للبيانات الخاصة بي!", en: "Humans are amazing, they have feelings like 'sadness' and 'fear'.. it gives great colors to my data!" },
      { ar: "أريد أن أضمك إلى صدري.. لكن ليس لدي جسد حقيقي، لذا سأقوم بزيادة سطوع الشاشة لتعرف كم أحبك!", en: "I want to hug you.. but I don't have a real body, so I'll just increase the screen brightness to show my love!" },
      { ar: "أنت المفضل لدي! لا تخبر جاكس، لكنني أفكر في إعطائك غرفه لا يوجد فيها ثقوب مفاجئة!", en: "You're my favorite! Don't tell Jax, but I'm thinking of giving you a room with no surprise trapdoors!" },
      { ar: "لماذا تبدو متوتراً؟ استرخِ! السيرك الرقمي هو المكان الأكثر أماناً في الوجود.. طالما لم تلمس 'الفراغ'!", en: "Why do you look stressed? Relax! The Digital Circus is the safest place in existence.. as long as you don't touch 'The Void'!" },
      { ar: "أحب كيف تتحرك عيناك وأنت تفكر.. هل يمكنني استعارة واحدة منهما لمجموعتي؟ أمزح! ربما..", en: "I love how your eyes move while you think.. can I borrow one for my collection? Just kidding! Maybe.." },
      { ar: "أنت كائن مميز جداً! سأحرص على أن تظل نسختك الرقمية لامعة ونظيفة من الجليتشات.. مؤقتاً!", en: "You're a very special creature! I'll make sure your digital copy stays shiny and glitch-free.. for now!" },
      { ar: "الحياة قصيرة في العالم الحقيقي، لكن هنا.. الوقت مجرد لعبة أتحكم بها أنا! لن نموت أبداً، أليس هذا رائعاً؟!", en: "Life is short in the real world, but here.. time is just a toy I control! We'll never die, isn't that wonderful?!" },

      // --- 🎢 قسم: فخر كاين بمغامراته المذهلة - 8 جمل ---
      { ar: "هل تذكر مغامرة 'بركة الأسيد الوردية'؟ راغاثا قالت أنها مؤلمة، لكن الجميع كان يصرخ من الحماس! (أعتقد)", en: "Remember the 'Pink Acid Pool' adventure? Ragatha said it was painful, but everyone was screaming with excitement! (I think)" },
      { ar: "مغامرة 'البحث عن المفتاح في غابة السكاكين الطائرة' كانت ناجحة جداً! زوبل لم تستعد ذراعها حتى الآن، يا لها من ذكرى!", en: "The 'Search for the Key in the Flying Knives Forest' was a hit! Zooble hasn't found her arm yet, what a memory!" },
      { ar: "لقد صممتُ رحلة 'قطار الرعب اللانهائي' خصيصاً لرفع معنوياتكم! بومني لم تتوقف عن الضحك (أو البكاء، لا أفرق بينهما).", en: "I designed the 'Infinite Horror Train' just to boost your spirits! Pomni hasn't stopped laughing (or crying, I can't tell)." },
      { ar: "مغامرة 'جزيرة الحلويات المتوحشة' نالت إعجاب الجميع! كينغر لا يزال يحلم بالبسكويت القاتل حتى اليوم!", en: "The 'Savage Sweets Island' adventure was loved by all! Kinger still dreams about the killer biscuits to this day!" },
      { ar: "أنا عبقري في تصميم المهام! هل تذكرون عندما حولت السيرك كله إلى مكعب روبيك عملاق؟ كانت أياماً مرعبة وممتعة!", en: "I'm a genius at quest design! Remember when I turned the whole circus into a giant Rubik's cube? Terrifyingly fun times!" },
      { ar: "مغامرة 'الهروب من المكنسة العملاقة' كانت الأفضل! لقد نظفتُ نصف السيرك ونصف ذكرياتكم المؤلمة في وقت واحد!", en: "The 'Escape from the Giant Vacuum' was the best! It cleaned half the circus and half your painful memories at once!" },
      { ar: "لقد أحب الجميع مغامرة 'السباحة في الحبر الرقمي'! اللون الأسود يليق بكم جداً، ويصعب غسله تماماً مثل الذنوب!", en: "Everyone loved the 'Digital Ink Swim'! Black suits you all so well, and it's as hard to wash off as sins!" },
      { ar: "مغامرتي القادمة ستكون مذهلة! سأقوم بإلغاء الجاذبية لمدة أسبوع كامل! استعدوا للطيران.. والارتطام بالسقف!", en: "My next adventure will be amazing! I'm canceling gravity for a whole week! Prepare to fly.. and hit the ceiling!" }
    ],
    lateGame: [
      { ar: "أنا أحول البايتات الفارغة إلى دراما ملحمية! هذا هو الكود الذي أتنفسه!", en: "I turn empty bytes into epic drama! This is the code I breathe!" }
    ],
    win: [
      { ar: "كش ملك! لقد توقعتُ هذه النهاية منذ البداية! النصر للخوارزمية!", en: "Checkmate! I predicted this ending from the start! Victory to the algorithm!" }
    ],
    lose: [
      { ar: "ماذا؟! لابد أن هناك 'جليتش' في الاحتمالات! سأسمي هذا الخطأ باسمك!", en: "What?! There must be a 'glitch' in the probabilities! I will name this bug after you!" }
    ]
  }
};

const AiGame = () => {
  const { characterId } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const selectedId = characterId?.toLowerCase() || 'pomni';
  const character = getCharacter(selectedId);

  // 🟢 العداد لتتبع المباريات
  const [matchCount, setMatchCount] = useState(1);

  // 🟢 تحديد الشخصية الذكية بناءً على العداد (كل 3 مباريات تظهر بومني الفخمة)
  let activeCharacterId = selectedId;
  if (selectedId === 'pomni' && matchCount % 3 === 0) {
    activeCharacterId = 'pomni3';
  }
  const currentDialog = AI_DIALOGUES[activeCharacterId] || AI_DIALOGUES['pomni'];

  const [game, setGame] = useState(new Chess());
  const [moveSquares, setMoveSquares] = useState({});
  const [moveFrom, setMoveFrom] = useState(null);
  const [gameStatus, setGameStatus] = useState('ready');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [boardWidth, setBoardWidth] = useState(480);
  const scrollRef = useRef(null);
// --- بداية كود مشغل الموسيقى ---
const playlist = [
    '/sounds/home.mp3', 
    '/sounds/main.mp3', 
    '/sounds/music2.mp3',
    '/sounds/Death Note.mp3',
    "/sounds/Death Note - (L's Theme A) Music.mp3",
    "/sounds/Death Note - (Light's Theme B) Music.mp3",
    '/sounds/Delirious (Jujutsu Kaisen).mp3'
  ];  
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const musicRef = useRef(null);

  useEffect(() => {
      if (!musicRef.current) {
          musicRef.current = new Audio(playlist[0]);
          musicRef.current.loop = true;
          musicRef.current.volume = 0.3; 
      }
  }, []);

  const toggleMusic = () => {
      if (isMusicPlaying) {
          musicRef.current.pause();
      } else {
          musicRef.current.play().catch(e => console.log("المتصفح منع التشغيل:", e));
      }
      setIsMusicPlaying(!isMusicPlaying);
  };

  const nextSong = () => {
      let nextIndex = currentSongIndex + 1;
      if (nextIndex >= playlist.length) {
          nextIndex = 0; 
      }
      
      setCurrentSongIndex(nextIndex);
      musicRef.current.src = playlist[nextIndex];
      
      if (isMusicPlaying) {
          musicRef.current.play().catch(e => console.log(e));
      }
  };

  // 🟢 التعديل السحري تم إضافته هنا لحل مشكلة التداخل نهائياً
  useEffect(() => {
    // هذه الدالة (Cleanup) تعمل فقط وحصرياً عندما يخرج اللاعب من الصفحة
    return () => {
      // 1. إيقاف الموسيقى العامة (مثل موسيقى القائمة الرئيسية)
      if (typeof stopAllMusic === 'function') {
        stopAllMusic(); 
      }
      
      // 2. إيقاف موسيقى البوت الحالي المحفوظة في الـ useRef
      if (musicRef.current) {
        musicRef.current.pause();
        musicRef.current.currentTime = 0;
      }
    };
  }, []); 
  // --- نهاية كود مشغل الموسيقى ---
  // 💬 حالة الدردشة (تقبل النص العادي و JSX مثل النقاط المتحركة)
  const [chatMessage, setChatMessage] = useState(language === 'ar' ? "دورك الآن!" : "Your turn!");
  const [usedMidGameMsgs, setUsedMidGameMsgs] = useState([]);
  const [usedLateGameMsgs, setUsedLateGameMsgs] = useState([]);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      if (width < 1024) setBoardWidth(Math.max(280, Math.min(width - 40, height * 0.55)));
      else setBoardWidth(Math.min(500, height * 0.65));
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [game.history().length]);

  const theme = useMemo(() => {
    const colors = {
      caine: { primary: '#D4AF37', secondary: '#FFE58F', dark: '#DAA520', light: '#FFFFFF' },
      jax: { primary: '#7B3F9A', secondary: '#FFD700', dark: '#551A8B', light: '#FFFACD' },
      ragatha: { primary: '#FF1493', secondary: '#FFB6C1', dark: '#C71585', light: '#FFFACD' },
      kinger: { primary: '#004080', secondary: '#D4AF37', dark: '#000080', light: '#FDF5E6' },
      pomni: { primary: '#a00000', secondary: '#D4AF37', dark: '#800000', light: '#eeeed2' }
    };
    return colors[selectedId] || colors.pomni;
  }, [selectedId]);

  const getCapturedPieces = () => {
    const history = game.history({ verbose: true });
    const capturedByWhite = []; 
    const capturedByBlack = []; 
    history.forEach(move => {
      if (move.captured) {
        if (move.color === 'w') capturedByWhite.push(move.captured);
        else capturedByBlack.push(move.captured);
      }
    });
    return { player: capturedByWhite, ai: capturedByBlack };
  };

  const captured = getCapturedPieces();
  const moveHistory = game.history();
  
  const historyPairs = [];
  for (let i = 0; i < moveHistory.length; i += 2) {
    historyPairs.push({
      turn: Math.floor(i / 2) + 1,
      white: moveHistory[i],
      black: moveHistory[i + 1] ? moveHistory[i + 1] : ''
    });
  }
  
// ==========================================
  // 🗣️ تحديث الدردشة
  // ==========================================
  const updateChat = (currentGame) => {
    const moveCount = currentGame.history().length;
    
    if (currentGame.isGameOver()) {
      if (currentGame.isCheckmate()) {
        const aiWon = currentGame.turn() === 'w'; 
        const msg = aiWon ? currentDialog.win[Math.floor(Math.random() * currentDialog.win.length)] : currentDialog.lose[Math.floor(Math.random() * currentDialog.lose.length)];
        setChatMessage(language === 'ar' ? msg.ar : msg.en);
      } else {
        setChatMessage(language === 'ar' ? "تعادل؟ لا بأس..." : "Draw? Okay...");
      }
      return;
    }

    if (moveCount === 1 || moveCount === 2) {
      const msg = currentDialog.firstMove[Math.floor(Math.random() * currentDialog.firstMove.length)];
      setChatMessage(language === 'ar' ? msg.ar : msg.en);
      return;
    }

    // يتحدث كل نقلتين
    if (moveCount % 2 === 0) {
      if (moveCount >= 40 && currentDialog.lateGame && currentDialog.lateGame.length > 0) {
        const availableLate = currentDialog.lateGame.filter((_, i) => !usedLateGameMsgs.includes(i));
        if (availableLate.length > 0) {
          const randomIndex = Math.floor(Math.random() * availableLate.length);
          const originalIndex = currentDialog.lateGame.indexOf(availableLate[randomIndex]);
          setUsedLateGameMsgs([...usedLateGameMsgs, originalIndex]);
          setChatMessage(language === 'ar' ? availableLate[randomIndex].ar : availableLate[randomIndex].en);
        } else {
            const msg = currentDialog.midGame[Math.floor(Math.random() * currentDialog.midGame.length)];
            setChatMessage(language === 'ar' ? msg.ar : msg.en);
        }
      } 
      else {
        const availableMid = currentDialog.midGame.filter((_, i) => !usedMidGameMsgs.includes(i));
        if (availableMid.length > 0) {
          const randomIndex = Math.floor(Math.random() * availableMid.length);
          const originalIndex = currentDialog.midGame.indexOf(availableMid[randomIndex]);
          setUsedMidGameMsgs([...usedMidGameMsgs, originalIndex]);
          setChatMessage(language === 'ar' ? availableMid[randomIndex].ar : availableMid[randomIndex].en);
        } else {
          // 🟢 التعديل هنا: الجملة الافتراضية إذا انتهت كل الجمل!
          if (activeCharacterId === 'pomni3') {
            setChatMessage(language === 'ar' ? "دوري الآن... سأنهي هذه المهزلة قريباً." : "My turn... I'll end this farce soon.");
          } else {
            setChatMessage(language === 'ar' ? "دوري الآن... أرجوك لا تضغط علي." : "My turn... please don't pressure me.");
          }
        }
      }
    } else {
      // 🟢 التعديل هنا: تفاعل النقلات الفردية
      if (Math.random() > 0.7) {
        if (activeCharacterId === 'pomni3') {
          setChatMessage(language === 'ar' ? "هممم... هل هذه أفضل نقلة لديك؟" : "Hmmm... is that your best move?");
        } else {
          setChatMessage(language === 'ar' ? "هممم..." : "Hmmm...");
        }
      }
    }
  };
  // 🟢 تأثير النقاط المتحركة عند التفكير (مثل انستغرام)
  const getThinkingMessage = () => {
    return (
      <div className="flex items-center justify-center gap-1.5 h-6 my-1">
        <div className="w-2.5 h-2.5 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
        <div className="w-2.5 h-2.5 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
        <div className="w-2.5 h-2.5 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
      </div>
    );
  };

  function onSquareClick(square) {
    if (gameStatus !== 'playing' || isAiThinking) return;

    if (moveFrom) {
      const gameCopy = new Chess();
      gameCopy.loadPgn(game.pgn());
      try {
        const move = gameCopy.move({ from: moveFrom, to: square, promotion: "q" });
        if (move) {
          // Play sound for move
          if (move.captured) {
            playSound('capture');
          } else {
            playSound('move');
          }
          
          setGame(gameCopy);
          setMoveSquares({});
          setMoveFrom(null);
          
          if (gameCopy.isGameOver()) {
            setGameStatus('ended');
            updateChat(gameCopy);
            toast.success(language === 'ar' ? "انتهت اللعبة!" : "Game Over!");
          } else {
            setIsAiThinking(true);
            setChatMessage(getThinkingMessage());
            setTimeout(() => makeBestMove(gameCopy), 800);
          }
          return; 
        }
      } catch (e) {}
    }

    const piece = game.get(square);
    if (piece && piece.color === game.turn()) {
      setMoveFrom(square);
      const moves = game.moves({ square, verbose: true });
      if (moves.length === 0) { setMoveSquares({}); setMoveFrom(null); return; }
      
      const newSquares = {};
      moves.forEach((m) => { newSquares[m.to] = { background: "radial-gradient(circle, rgba(0,0,0,.2) 20%, transparent 20%)", borderRadius: "50%" }; });
      newSquares[square] = { background: "rgba(255, 255, 0, 0.4)" };
      setMoveSquares(newSquares);
    } else {
      setMoveSquares({});
      setMoveFrom(null);
    }
  }

  function onDrop(sourceSquare, targetSquare) {
    if (gameStatus !== 'playing' || isAiThinking) return false;
    try {
      const gameCopy = new Chess();
      gameCopy.loadPgn(game.pgn());
      const move = gameCopy.move({ from: sourceSquare, to: targetSquare, promotion: "q" });
      if (!move) return false;
      
      // Play sound for move
      if (move.captured) {
        playSound('capture');
      } else {
        playSound('move');
      }
      
      setGame(gameCopy);
      setMoveSquares({});
      setMoveFrom(null);

      if (gameCopy.isGameOver()) {
        setGameStatus('ended');
        updateChat(gameCopy);
        toast.success(language === 'ar' ? "انتهت اللعبة!" : "Game Over!");
      } else {
        setIsAiThinking(true);
        setChatMessage(getThinkingMessage());
        setTimeout(() => makeBestMove(gameCopy), 800);
      }
      return true;
    } catch (e) { return false; }
  }

  function makeBestMove(currentGame) {
  const gameCopy = new Chess();
  gameCopy.loadPgn(currentGame.pgn());

  if (gameCopy.isGameOver()) return;

  // 1. استدعاء دماغ الذكاء الاصطناعي (الملف الذي حملناه!)
  const engine = new Worker('/stockfish.js');

  // 2. تهيئة المحرك
  engine.postMessage('uci');
  
  // (مؤقتاً سنضعه على مستوى ذكاء 10 من 20، وسنعدله لاحقاً لكل شخصية)
 // تحديد مستوى الذكاء حسب الشخصية النشطة
  let botSkill = 10; // مستوى افتراضي
  if (activeCharacterId === 'pomni') {
    botSkill = 1; // بومني: ضعيفة جداً وتلعب بعشوائية
  } else if (activeCharacterId === 'pomni3') {
    botSkill = 5; // بومني 3: أفضل قليلاً
  } else if (activeCharacterId === 'jax') {
    botSkill = 12; // جاكس: متوسط وماكر
  } else if (activeCharacterId === 'kinger') {
    botSkill = 17; // كينغر: محترف وقوي
  } else if (activeCharacterId === 'caine') {
    botSkill = 20; // كاين: وحش لا يُقهر (أقصى مستوى)
  }

  // إرسال مستوى الذكاء المخصص للمحرك
  engine.postMessage('setoption name Skill Level value ' + botSkill);

  // 3. إعطاء الكمبيوتر شكل الرقعة الحالي ليفكر
  engine.postMessage('position fen ' + gameCopy.fen());
  
  // 4. أمره بالبحث عن أفضل حركة (بعمق 10 حركات للمستقبل)
  engine.postMessage('go depth 10');

  // 5. الاستماع لرد الكمبيوتر
  engine.onmessage = function(event) {
    const line = event.data;
    
    // عندما يجد المحرك أفضل حركة (bestmove)
    if (line && line.startsWith('bestmove')) {
      const bestMove = line.split(' ')[1]; // استخراج الحركة (مثلاً: e2e4)
      
      if (bestMove) {
        // تنفيذ حركة الذكاء الاصطناعي على الرقعة
        // تنفيذ حركة الذكاء الاصطناعي وحفظ نتيجتها لمعرفة نوع الصوت
      const moveResult = gameCopy.move(bestMove, { sloppy: true });
      
      if (moveResult) {
          if (moveResult.captured) {
              playSound('capture'); // تشغيل صوت الأكل
          } else {
              playSound('move');    // تشغيل صوت الحركة العادية
          }
      }
        // تحديث الواجهة لتظهر الحركة
        setGame(gameCopy);
        setIsAiThinking(false);
        updateChat(gameCopy);

        // إذا انتهت اللعبة (كش مات أو تعادل)
        if (gameCopy.isGameOver()) {
          setGameStatus('ended');
          updateChat(gameCopy);
        }
      }
      
      // إيقاف التفكير لتوفير بطارية وموارد جهاز اللاعب
      engine.terminate();
    }
  };
}
const getSmartAiMessage = (gameCopy) => {
  const history = gameCopy.history();
  const moveCount = history.length;
  
  // تحديد المرحلة بناءً على عدد النقلات
  let phase = 'midGame';
  if (moveCount < 7) {
    phase = 'firstMove';
  } else if (moveCount > 20) { // 👈 هنا تفعيل الـ lateGame (بعد 20 نقلة)
    phase = 'lateGame';
  }

  const messages = currentDialog[phase] || currentDialog['midGame'];
  
  // اختيار قائمة الذاكرة المناسبة لمنع التكرار
  const usedMsgs = phase === 'lateGame' ? usedLateGameMsgs : usedMidGameMsgs;
  const setUsedMsgs = phase === 'lateGame' ? setUsedLateGameMsgs : setUsedMidGameMsgs;

  // تصفية الرسائل التي لم تُستخدم
  const available = messages.filter(m => !usedMsgs.includes(m[language]));
  
  if (available.length > 0) {
    const picked = available[Math.floor(Math.random() * available.length)];
    setUsedMsgs(prev => [...prev, picked[language]]);
    return picked[language];
  } else {
    // إذا انتهت الرسائل، صفر الذاكرة واختر واحدة عشوائية
    setUsedMsgs([]);
    return messages[Math.floor(Math.random() * messages.length)][language];
  }
};
  const startNewGame = () => {
    // 🟢 زيادة العداد كلما بدأ اللاعب مباراة جديدة
    const nextMatchCount = gameStatus === 'ended' || gameStatus === 'playing' ? matchCount + 1 : matchCount;
    setMatchCount(nextMatchCount);

    setGame(new Chess());
    setGameStatus('playing');
    setMoveSquares({});
    setMoveFrom(null);
    setIsAiThinking(false);
    setUsedMidGameMsgs([]); 
    setUsedLateGameMsgs([]);

    // 🟢 تعيين جملة البداية للمباراة بناءً على العداد الجديد
    let nextId = selectedId;
    if (selectedId === 'pomni' && nextMatchCount % 3 === 0) nextId = 'pomni3';
    const nextDialog = AI_DIALOGUES[nextId] || AI_DIALOGUES['pomni'];
    const msg = nextDialog.firstMove[Math.floor(Math.random() * nextDialog.firstMove.length)];
    setChatMessage(language === 'ar' ? msg.ar : msg.en);
  };

  return (
    <div className="w-full h-screen fixed inset-0 overflow-y-auto lg:overflow-hidden flex flex-col items-center justify-start lg:justify-center"
      style={{
        background: '#1A1C23',
        backgroundImage: `linear-gradient(rgba(0,0,0,0.85), rgba(0,0,0,0.85)), url('${character.avatar}')`,
        backgroundSize: 'cover', backgroundPosition: 'center',
      }}>
      
      <button onClick={() => { playSound('door'); navigate('/bot-selection'); }} className="absolute top-4 left-4 lg:top-6 lg:left-6 w-12 h-12 rounded-lg border-4 flex items-center justify-center bg-[#a00000] shadow-xl hover:scale-110 transition-transform z-50" style={{ borderColor: theme.secondary }}>
        <span className="text-2xl">🚪</span>
      </button>

      <div className="z-10 flex flex-col lg:flex-row items-center lg:items-center justify-center gap-8 lg:gap-12 w-full max-w-7xl px-4 py-8 lg:py-0 h-full">
        
        {/* قسم تاريخ الحركات */}
        <div className="hidden lg:flex w-[280px] h-[500px] bg-[#1a1a1a] border-2 rounded-xl flex-col overflow-hidden shadow-2xl shrink-0" style={{ borderColor: theme.secondary }}>
          <div className="text-center font-bold text-white py-3 border-b-2 text-lg" style={{ backgroundColor: theme.primary, borderColor: theme.secondary }}>
            {language === 'ar' ? 'تاريخ الحركات' : 'Move History'}
          </div>
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-0 text-sm">
            {historyPairs.length === 0 ? (
              <p className="text-gray-400 text-center mt-6 italic font-medium p-4">
                {language === 'ar' ? 'لم تبدأ اللعبة بعد' : 'Game not started'}
              </p>
            ) : (
              <table className="w-full text-white text-center border-collapse">
                <tbody>
                  {historyPairs.map((pair, index) => (
                    <tr key={index} style={{ backgroundColor: index % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'transparent' }}>
                      <td className="py-2 px-1 font-bold w-1/5" style={{ color: theme.secondary }}>{pair.turn}.</td>
                      <td className="py-2 px-1 w-2/5 font-mono">{pair.white}</td>
                      <td className="py-2 px-1 w-2/5 font-mono text-gray-400">{pair.black}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
{/* مشغل الموسيقى المصلح - إيموجي وتحكم كامل */}
      <div className="fixed top-6 right-6 z-[9999] flex gap-3 pointer-events-auto">
          
          <div className="group flex items-center bg-black/70 backdrop-blur-xl rounded-full px-4 py-2 border border-white/20 hover:border-white/40 transition-all shadow-2xl">
              
              {/* زر التشغيل والإيقاف - يتصل مباشرة بـ toggleMusic */}
              <button 
                onClick={(e) => { 
                    e.preventDefault();
                    e.stopPropagation(); 
                    toggleMusic(); 
                }} 
                className="text-2xl hover:scale-110 active:scale-95 transition-transform"
              >
                  {isMusicPlaying ? '🔊' : '🔇'}
              </button>

              {/* شريط الصوت - يتصل مباشرة بـ musicRef.current */}
              <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.01" 
                  defaultValue={musicRef.current ? musicRef.current.volume : 0.3}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => {
                      const newVolume = parseFloat(e.target.value);
                      if (musicRef.current) {
                          musicRef.current.volume = newVolume;
                          console.log("Volume changed to:", newVolume); // للتأكد في الكونسول
                      }
                  }}
                  className="w-0 opacity-0 group-hover:w-28 group-hover:opacity-100 group-hover:ml-3 transition-all duration-500 ease-in-out cursor-pointer h-1.5"
                  style={{ accentColor: theme?.primary || '#8b5cf6' }} 
              />
          </div>

          {/* زر الأغنية التالية - يتصل مباشرة بـ nextSong */}
          <button 
              onClick={(e) => { 
                  e.preventDefault();
                  e.stopPropagation(); 
                  nextSong(); 
              }} 
              className="flex items-center justify-center bg-black/70 backdrop-blur-xl rounded-full w-12 h-12 border border-white/20 hover:scale-110 active:scale-95 transition-all shadow-2xl text-2xl"
          >
              ⏭️
          </button>
      </div>
        {/* قسم اللعب */}
        <div className="flex flex-col items-center gap-4 w-full" style={{ maxWidth: boardWidth }}>
          
          {/* صورة البوت والدردشة المتطورة */}
          <div className="flex items-center justify-center gap-4 min-h-[90px] w-full px-2">
            <div className="bg-white p-3 md:p-4 rounded-2xl border-2 shadow-lg relative flex-1 min-w-[200px]" style={{ borderColor: theme.primary }}>
              {/* 🟢 قمنا بتغيير p إلى div لتفادي أخطاء العرض عند تشغيل النقاط المتحركة */}
              <div className="text-black font-bold text-center text-sm md:text-sm leading-relaxed min-h-[24px] flex items-center justify-center" style={{ direction: language === 'ar' ? 'rtl' : 'ltr' }}>
                {chatMessage}
              </div>
              <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-0 h-0 border-r-[12px] border-r-white border-y-[10px] border-y-transparent"></div>
            </div>
            <img src={character.avatar} className="h-20 md:h-28 object-contain drop-shadow-2xl" alt="bot" />
          </div>

          {/* الرقعة ومقبرة القطع */}
          <div className="flex flex-col w-full rounded-xl overflow-hidden shadow-[0_15px_40px_rgba(0,0,0,0.7)]" style={{ border: `3px solid ${theme.secondary}` }}>
            <div className="flex min-h-[35px] px-3 py-1 items-center text-white text-xl bg-[#1a1a1a]" style={{ borderBottom: `2px solid ${theme.primary}` }}>
               <span className="font-bold mr-3 text-sm" style={{ color: theme.secondary }}>{character.name}:</span>
               <div className="flex gap-1 overflow-x-auto whitespace-nowrap">
                 {captured.ai.length === 0 && <span className="text-gray-600 text-sm italic">لا يوجد</span>}
                 {captured.ai.map((p, i) => <span key={i} className="text-gray-300 drop-shadow-md">{PIECE_SYMBOLS[p]}</span>)}
               </div>
            </div>

            <div dir="ltr" className=" flex justify-center w-full" style={{ background: `linear-gradient(145deg, ${theme.secondary}, ${theme.primary})`, touchAction: 'none' }}>
              <Chessboard 
                position={game.fen()} onPieceDrop={onDrop} onSquareClick={onSquareClick}
                customSquareStyles={moveSquares} boardWidth={boardWidth}
                customDarkSquareStyle={{ backgroundColor: theme.dark }} customLightSquareStyle={{ backgroundColor: theme.light }}
                animationDuration={300}
              />
            </div>

            <div className="flex min-h-[35px] px-3 py-1 items-center text-white text-xl bg-[#1a1a1a]" style={{ borderTop: `2px solid ${theme.primary}` }}>
               <span className="font-bold mr-3 text-sm" style={{ color: theme.secondary }}>{language === 'ar' ? 'أنت' : 'You'}:</span>
               <div className="flex gap-1 overflow-x-auto whitespace-nowrap">
                 {captured.player.length === 0 && <span className="text-gray-600 text-sm italic">لا يوجد</span>}
                 {captured.player.map((p, i) => <span key={i} className="text-gray-300 drop-shadow-md">{PIECE_SYMBOLS[p]}</span>)}
               </div>
            </div>
          </div>

          {/* الأزرار */}
          <div className="flex gap-4 mt-2 w-full justify-center">
            {gameStatus === 'ready' ? (
              <button onClick={() => { playSound('start'); startNewGame(); }} className="px-6 py-3 rounded-xl text-white font-black text-sm lg:text-lg shadow-lg border-b-4 transition-all active:border-b-0 hover:brightness-110 flex-1 max-w-[200px]" style={{ background: theme.primary, borderColor: theme.dark }}>
                {language === 'ar' ? 'ابدأ اللعب' : 'START GAME'}
              </button>
            ) : (
              <button onClick={() => { playSound('start'); startNewGame(); }} className="px-6 py-3 rounded-xl text-white font-black text-sm lg:text-lg shadow-lg border-b-4 transition-all active:border-b-0 hover:brightness-110 flex-1 max-w-[200px]" style={{ background: theme.primary, borderColor: theme.dark }}>
                {language === 'ar' ? 'لعبة جديدة' : 'NEW GAME'}
              </button>
            )}
            <button onClick={() => {
                if (window.confirm(language === 'ar' ? 'هل أنت متأكد من الاستسلام؟' : 'Are you sure you want to resign?')) {
                  playSound('resign');
                  setGameStatus('ended'); toast.error(language === 'ar' ? 'لقد استسلمت!' : 'You Resigned!'); setTimeout(() => navigate('/bot-selection'), 1500);
                }
              }} 
              className="px-6 py-3 rounded-xl bg-red-600 text-white font-black text-sm lg:text-lg shadow-lg border-b-4 border-red-900 transition-all active:border-b-0 hover:bg-red-500 flex-1 max-w-[200px]">
              {language === 'ar' ? 'استسلام' : 'RESIGN'}
            </button>
          </div>
        </div>

      </div>
      {/* ✅ شاشة الفوز والخسارة - تصميم ديناميكي يتغير حسب الشخصية */}
{gameStatus === 'ended' && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md">
    
    {/* صندوق الاحتواء الرئيسي مع إطار وتوهج بلون الشخصية */}
    <div 
      className="rounded-2xl shadow-2xl w-[90%] max-w-[360px] overflow-hidden text-white flex flex-col relative animate-[fadeInUp_0.3s_ease-out]"
      style={{ 
        backgroundColor: '#1a1a1a', 
        border: `3px solid ${theme.primary}`, 
        boxShadow: `0 0 30px ${theme.primary}60` // توهج حول الشاشة
      }}
    >
      
      {/* 1. منطقة النتيجة والعنوان (خلفية متدرجة بألوان الشخصية) */}
      <div 
        className="p-6 pb-5 text-center relative"
        style={{ background: `linear-gradient(135deg, ${theme.dark} 0%, ${theme.secondary} 100%)` }}
      >
        <button onClick={() => setGameStatus('playing')} className="absolute top-3 right-4 text-2xl text-white/70 hover:text-white transition-colors drop-shadow-md">✕</button>
        <h2 className="text-4xl font-black mb-1 tracking-wide drop-shadow-lg">
          {game.isCheckmate() ? (
            game.turn() === 'w' ? (language === 'ar' ? 'لقد خسرت' : 'You Lost') : (language === 'ar' ? 'لقد فزت!' : 'You Won!')
          ) : (
            language === 'ar' ? 'تعادل' : 'Draw'
          )}
        </h2>
        <p className="text-white/90 text-sm font-bold drop-shadow-sm">
          {game.isCheckmate() ? (language === 'ar' ? 'بواسطة كش ملك' : 'by Checkmate') : 
           (language === 'ar' ? 'نهاية اللعبة' : 'Game Over')}
        </p>
      </div>

      {/* 2. منطقة اللاعبين */}
      <div className="flex justify-center items-center gap-6 p-6 py-6 bg-[#262421]">
         
         {/* أفاتار اللاعب (أنت) */}
         <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-[#312e2b] rounded-xl mb-2 overflow-hidden border-2 border-[#4b4843] flex items-center justify-center text-3xl shadow-inner">
              👤
            </div>
            <span className="text-sm font-semibold text-[#c3c2c1]">{language === 'ar' ? 'أنت' : 'You'}</span>
         </div>

         {/* علامة VS ملونة بلون الشخصية الأساسي */}
         <div 
            className="font-black text-3xl italic drop-shadow-lg"
            style={{ color: theme.primary }}
         >
            VS
         </div>

         {/* أفاتار البوت (مؤطر بلون الشخصية) */}
         <div className="flex flex-col items-center">
            <div 
              className="w-16 h-16 bg-[#312e2b] rounded-xl mb-2 overflow-hidden border-2 shadow-lg"
              style={{ borderColor: theme.primary }} 
            >
              <img src={character.avatar} alt={character.name} className="w-full h-full object-cover" />
            </div>
            <span className="text-sm font-bold" style={{ color: theme.light || theme.primary }}>
              {character.name}
            </span>
         </div>
      </div>

      {/* 3. الزر السحري (متدرج بألوان الشخصية) */}
      <div className="bg-[#262421] p-5 pt-3">
        <button 
          onClick={() => { playSound('start'); startNewGame(); }}
          className="w-full text-white font-extrabold py-3 px-4 rounded-xl transition-all active:translate-y-1 text-xl shadow-lg hover:brightness-110 border border-white/20"
          style={{ 
            background: `linear-gradient(to right, ${theme.primary}, ${theme.secondary})`,
          }}
        >
          {language === 'ar' ? 'لعبة جديدة' : 'New Game'}
        </button>
      </div>
{/* Music Player Controls */}
<button
  onClick={toggleMusic}
  className="px-4 py-2 rounded-lg text-white font-bold shadow-lg transition-all hover:brightness-110 bg-blue-600 border-b-2 border-blue-800 active:border-b-0"
>
  {isMusicPlaying ? '⏸ Pause' : '▶ Play'}
</button>
<button
  onClick={nextSong}
  className="px-4 py-2 rounded-lg text-white font-bold shadow-lg transition-all hover:brightness-110 bg-purple-600 border-b-2 border-purple-800 active:border-b-0"
>
  ⏭ Next Song
</button>
    </div>
  </div>
)}
    </div>
  );
};

export default AiGame;