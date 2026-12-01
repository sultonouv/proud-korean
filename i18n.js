/* App (interface) language, separate from the content translation language.
   Settings -> "App language": English or O'zbekcha. Stored as settings.uilang.
   The app's screens are written in English; when uilang is 'uz' this layer swaps the
   interface text (menus, buttons, labels, hints, messages) for Uzbek as it is drawn.
   Book content (sentences, words, examples, quiz and interview text) is not touched here:
   it follows the separate "Content translation" setting. */
(() => {
  let st = {};
  try { st = (JSON.parse(localStorage.getItem('proud-korean-state-v1') || '{}').settings) || {}; } catch (e) {}
  const UI = st.uilang === 'uz' ? 'uz' : 'en';
  const CT = st.tlang === 'uz' ? 'uz' : 'en';
  window.UILANG = UI;

  // ---------- content that lives in the app code rather than the book data (follows the content language) ----------
  const CONTENT_UZ = {
    "Until the East Sea's waters and Baekdu Mountain are dried and worn away, may God protect and preserve our country. Hurrah for our nation!":
      "Sharq dengizi suvlari qurib, Bekdu tog'i yemirilib ketgunga qadar Xudo yurtimizni asrasin va himoya qilsin. Yashasin vatanimiz!",
    "Mugunghwa (rose of Sharon) and three thousand ri of splendid rivers and mountains; Koreans, let us always stay true to Korea.":
      "Mugunghwa (Sharon atirguli) va uch ming ri go'zal tog'u daryolar; koreyslar, doimo Koreyaga sodiq qolaylik.",
    "Like the pine tree atop Namsan, standing firm as if clad in armour, unchanged through wind and frost, so is our resilient spirit.":
      "Namsan tepasidagi qarag'ay go'yo sovut kiygandek shamol va ayozda o'zgarmay turgani kabi, bu bizning mustahkam ruhimizdir.",
    "The autumn sky is vast and empty, high and cloudless; the bright moon is our heart, undivided and true.":
      "Kuz osmoni keng va musaffo, baland va bulutsiz; yorug' oy — bizning bo'linmas va sodiq qalbimiz.",
    "With this spirit and this mind, let us give all our loyalty, and in sorrow or in joy, let us love our country.":
      "Shu ruh va shu qalb bilan butun sadoqatimizni bag'ishlaylik, qayg'uda ham, quvonchda ham vatanimizni sevaylik."
  };

  // ---------- interface text ----------
  const T = {
    // navigation
    "Naturalization interview study": "Fuqarolik suhbatiga tayyorgarlik",
    "Learn": "O'rganish", "Home": "Bosh sahifa", "Lessons": "Darslar", "Whole book": "Butun kitob",
    "Practise": "Mashq", "Word list": "Lug'at", "Flashcards": "Kartochkalar", "Quizzes": "Testlar",
    "Interview": "Suhbat", "Interview practice": "Suhbat mashqi", "National anthem": "Davlat madhiyasi",
    "Search": "Qidiruv", "Settings": "Sozlamalar", "Anthem": "Madhiya", "후렴 · Chorus": "후렴 · Naqarot", "Cards": "Kartochka", "More": "Yana", "Book": "Kitob",
    "Light / dark mode": "Yorug' / qorong'i rejim", "Main": "Asosiy",
    "Home · 홈": "Bosh sahifa · 홈", "Lessons · 단원": "Darslar · 단원", "Whole book · 책 전체": "Butun kitob · 책 전체",
    "Word list · 단어장": "Lug'at · 단어장", "Flashcards · 플래시카드": "Kartochkalar · 플래시카드", "Quizzes · 퀴즈": "Testlar · 퀴즈",
    "Interview practice · 면접 연습": "Suhbat mashqi · 면접 연습", "National anthem · 애국가": "Davlat madhiyasi · 애국가",
    "Search · 검색": "Qidiruv · 검색", "Settings · 설정": "Sozlamalar · 설정",

    // home
    "Your study copy of the naturalization booklet. Read each page with English beside it, learn every word, and practise the interview out loud.":
      "Fuqarolik kitobchasining o'quv nusxasi. Har bir sahifani yonidagi tarjima bilan o'qing, har bir so'zni o'rganing va suhbatni ovoz chiqarib mashq qiling.",
    "Start the book": "Kitobni boshlash", "Continue": "Davom etish", "Mock interview": "Sinov suhbati",
    "Lessons completed": "Tugatilgan darslar", "Flashcards due today. Review now": "Bugungi takrorlash kartochkalari. Hozir takrorlang",
    "Interview answers you know": "Siz biladigan suhbat javoblari", "Next step": "Keyingi qadam",
    "Start with the introduction, then go through the 15 lessons in order. Each lesson takes about 20 minutes.":
      "Kirishdan boshlang, so'ng 15 ta darsni tartib bilan o'ting. Har bir dars taxminan 20 daqiqa oladi.",
    "You were reading": "Oxirgi o'qiganingiz:", "Interview date": "Suhbat sanasi",
    "The interview at a glance": "Suhbat haqida qisqacha", "Two interviewers test you in six areas.": "Ikki suhbatdosh sizni olti yo'nalish bo'yicha tekshiradi.",
    "Failing any one area means failing the interview": "Birorta yo'nalishdan o'ta olmaslik suhbatdan o'tmaslikni bildiradi",
    ", and you get 2 attempts in total.": ", jami 2 ta urinish beriladi.",
    "Korean ability": "Koreys tili bilimi", "Read a passage aloud and answer questions about it.": "Matnni ovoz chiqarib o'qing va u haqidagi savollarga javob bering.",
    "Attitude as a citizen": "Fuqarolik munosabati",
    "5 questions: holidays, manners, rights and duties, symbols, historic sites.": "5 ta savol: bayramlar, odob, huquq va burchlar, ramzlar, tarixiy joylar.",
    "Belief in liberal democracy": "Liberal demokratiyaga ishonch",
    "5 questions: sovereignty, participation, state agencies, duties.": "5 ta savol: suverenitet, ishtirok, davlat idoralari, burchlar.",
    "Basic knowledge": "Asosiy bilimlar",
    "5 questions: family titles, holiday food and games, independence activists, hospitals.": "5 ta savol: qarindoshlik atamalari, bayram taomlari va o'yinlari, mustaqillik faollari, kasalxonalar.",
    "Singing the anthem": "Madhiyani kuylash", "Stand and sing Aegukga with correct lyrics, pitch and rhythm.": "Turib, Egukga madhiyasini to'g'ri so'zlar, ohang va ritm bilan kuylang.",
    "Manners and attitude": "Odob va munosabat", "Neat clothes, a sincere and serious attitude.": "Ozoda kiyim, samimiy va jiddiy munosabat.",
    "Practise interview questions": "Suhbat savollarini mashq qilish", "Start a mock interview": "Sinov suhbatini boshlash",
    "Learn the anthem": "Madhiyani o'rganish", "Suggested daily routine": "Tavsiya etilgan kunlik reja",
    "Read": "O'qish", "Read one lesson: the real page on the left, Korean and English on the right. Tap ▶ to hear each sentence.":
      "Bitta darsni o'qing: chapda asl sahifa, o'ngda koreyscha matn va tarjima. Har bir gapni eshitish uchun ▶ ni bosing.",
    "Learn words": "So'zlarni o'rganish",
    "Open the lesson's Words tab and add them to your flashcards (20 new words a session).": "Darsning «So'zlar» bo'limini oching va ularni kartochkalaringizga qo'shing (har mashg'ulotda 20 ta yangi so'z).",
    "Review": "Takrorlash", "Do your due flashcards every day. Each word comes back just before you would forget it.":
      "Navbatdagi kartochkalarni har kuni takrorlang. Har bir so'z siz uni unutishingizdan sal oldin qaytib keladi.",
    "Speak": "Gapirish", "Answer 5 interview questions out loud and sing the anthem once.": "5 ta suhbat savoliga ovoz chiqarib javob bering va madhiyani bir marta kuylang.",
    "words studied": "o'rganilgan so'zlar",

    // lessons
    "The book has an introduction and 15 lessons. Click a lesson to open it with the real book pages beside the text.":
      "Kitob kirish qismi va 15 ta darsdan iborat. Darsni bosing — u matn yonida asl kitob sahifalari bilan ochiladi.",
    "Intro": "Kirish", "Marker": "Belgi", "Fit": "Moslash", "✕ Close": "✕ Yopish", "Close": "Yopish", "Tap to enlarge": "Kattalashtirish uchun bosing",
    "Mark complete": "Tugatildi deb belgilash", "Done?": "Tugatdingizmi?", "Completed": "Tugatildi", "Done": "Tayyor",
    "Page text": "Sahifa matni", "Words": "So'zlar", "Summary": "Qisqacha mazmun", "Quiz": "Test", "Read aloud": "Ovoz chiqarib o'qish",
    "English": "Inglizcha", "Romanization": "Lotin transkripsiyasi", "Rom.": "Trans.", "Translation": "Tarjima",
    "Flashcards for these words": "Bu so'zlar uchun kartochkalar", "important for the interview": "suhbat uchun muhim",
    "Korean": "Koreyscha", "Status": "Holat", "learning": "o'rganilmoqda", "new": "yangi", "due": "takrorlash vaqti",
    "Next": "Keyingi", "Enter": "Enter", "Interview questions linked to this lesson": "Shu darsga bog'liq suhbat savollari",
    "Model answer": "Namuna javob", "Open this page in the lesson view": "Bu sahifani dars ko'rinishida ochish",
    "Highlight the sentence on the page": "Gapni sahifada belgilash", "Zoom out": "Kichraytirish", "Fit page": "Sahifani moslash", "Zoom in": "Kattalashtirish",
    "Previous page (←)": "Oldingi sahifa (←)", "Next page (→)": "Keyingi sahifa (→)", "Drag to resize": "O'lchamini o'zgartirish uchun torting",
    "Resize the book and text panes": "Kitob va matn panellari o'lchamini o'zgartirish", "All lessons": "Barcha darslar", "Next lesson": "Keyingi dars",
    "Previous lesson": "Oldingi dars", "Mark this lesson complete": "Bu darsni tugatildi deb belgilash", "Previous page": "Oldingi sahifa", "Next page": "Keyingi sahifa",
    "Listen": "Tinglash", "Star this word": "Bu so'zni yulduzcha bilan belgilash", "key word": "muhim so'z",
    "Drag to resize. Double-click to reset.": "O'lchamini o'zgartirish uchun torting. Asl holatiga qaytarish uchun ikki marta bosing.",
    "Next: practise the words, take the quiz, then go on.": "Keyingi qadam: so'zlarni mashq qiling, testni topshiring, so'ng davom eting.",
    "Flashcards for this lesson": "Shu dars kartochkalari", "Take the quiz": "Testni topshirish",
    "This page has no text (picture or blank page).": "Bu sahifada matn yo'q (rasm yoki bo'sh sahifa).", "No text on this page.": "Bu sahifada matn yo'q.",

    // words
    "marks words important for the interview.": "suhbat uchun muhim so'zlarni bildiradi.", "All": "Hammasi", "● Key words": "● Muhim so'zlar",
    "★ Starred": "★ Belgilangan", "Not studied": "O'rganilmagan", "Learning": "O'rganilmoqda", "Mastered": "O'zlashtirilgan",
    "Study these as flashcards": "Bularni kartochka sifatida o'rganish", "Lesson": "Dars",
    "Showing the first 1500. Narrow the search to see more.": "Dastlabki 1500 tasi ko'rsatilmoqda. Ko'proq ko'rish uchun qidiruvni toraytiring.",
    "Search Korean or English…": "Koreyscha yoki tarjima bo'yicha qidiring…", "Show an example sentence": "Misol gapni ko'rsatish",
    "No words match.": "Mos so'z topilmadi.", "No example yet.": "Hozircha misol yo'q.",

    // flashcards
    "Korean on one side, English on the other. Rate how well you knew each word and the app brings it back at the right time (spaced repetition). New words per session: 20 (change in Settings).":
      "Bir tomonda koreyscha, boshqa tomonda tarjima. Har bir so'zni qanchalik bilganingizni baholang — ilova uni kerakli vaqtda qaytaradi (oraliqli takrorlash). Har mashg'ulotdagi yangi so'zlar: 20 ta (Sozlamalarda o'zgartiring).",
    "Review due cards every day to keep words in long-term memory.": "So'zlar uzoq muddatli xotirada qolishi uchun navbatdagi kartochkalarni har kuni takrorlang.",
    "Front side:": "Old tomoni:", "Mixed": "Aralash", "Review due cards": "Navbatdagi kartochkalarni takrorlash",
    "● Key interview words": "● Suhbat uchun muhim so'zlar", "The most important words from every lesson": "Har bir darsdagi eng muhim so'zlar",
    "★ My starred words": "★ Men belgilagan so'zlar", "Words you starred in the word list": "Lug'atda yulduzcha qo'ygan so'zlaringiz",
    "All words": "Barcha so'zlar", "The whole book, in lesson order": "Butun kitob, darslar tartibida", "By lesson": "Darslar bo'yicha",
    "‹ Decks": "‹ To'plamlar", "Key words": "Muhim so'zlar", "What does it mean?": "Bu nima degani?", "Say it in Korean": "Koreyscha ayting",
    "Key word": "Muhim so'z", "Click or press": "Bosing yoki", "Space": "Space", "to flip": "tugmasini bosib aylantiring", "Tap to flip": "Aylantirish uchun bosing",
    "☆ Star": "☆ Belgilash", "Again": "Qayta", "forgot": "unutdim", "Hard": "Qiyin", "Good": "Yaxshi", "Easy": "Oson",
    "Due cards": "Navbatdagi kartochkalar", "No words in this deck yet.": "Bu to'plamda hozircha so'z yo'q.", "Open the word list": "Lug'atni ochish",
    "Back to decks": "To'plamlarga qaytish", "Session complete!": "Mashg'ulot tugadi!", "Study more": "Yana o'rganish",
    "Nothing due or new here, so this is free practice. Ratings still update the schedule.": "Bu yerda navbatdagi yoki yangi kartochka yo'q, shuning uchun bu erkin mashq. Baholar baribir jadvalni yangilaydi.",
    "Come back tomorrow for your next reviews.": "Keyingi takrorlash uchun ertaga qayting.",

    // quizzes
    "Multiple-choice questions about the content of each lesson, and vocabulary quizzes. Use keys": "Har bir dars mazmuni bo'yicha variantli savollar va lug'at testlari. Javob berish uchun",
    "to answer and": "tugmalaridan, keyingisiga o'tish uchun", "for next.": "tugmasidan foydalaning.",
    "Mixed book quiz": "Kitob bo'yicha aralash test", "20 random questions from all lessons": "Barcha darslardan 20 ta tasodifiy savol",
    "Key-word quiz": "Muhim so'zlar testi", "20 important interview words": "Suhbat uchun 20 ta muhim so'z", "My studied words": "Men o'rgangan so'zlar",
    "20 words from your flashcard deck": "Kartochkalaringizdan 20 ta so'z", "Lesson quizzes": "Dars testlari", "Word quiz": "So'z testi",
    "Vocabulary quiz": "Lug'at testi", "Choose the Korean word": "Koreyscha so'zni tanlang", "Try again": "Qayta urinish",
    "Review your mistakes": "Xatolaringizni ko'rib chiqing", "✓ Correct": "✓ To'g'ri", "✗ Not quite. The answer is:": "✗ Unchalik emas. To'g'ri javob:",
    "Not enough words yet. Study some flashcards first.": "Hozircha so'zlar yetarli emas. Avval bir nechta kartochkani o'rganing.",
    "Good. Review the ones you missed.": "Yaxshi. Xato qilganlaringizni takrorlang.", "Keep practising. 화이팅!": "Mashq qilishda davom eting. 화이팅!",
    "훌륭해요! Excellent.": "훌륭해요! A'lo.", "best": "eng yaxshi natija",

    // interview
    "Based on the official interviewer training material. In the real interview you answer 5 questions in each of the three knowledge areas, read a passage aloud, and sing the anthem. Answer out loud in Korean, then check the model answer.":
      "Rasmiy suhbatdoshlar o'quv materialiga asoslangan. Haqiqiy suhbatda uchta bilim yo'nalishining har biridan 5 tadan savolga javob berasiz, matnni ovoz chiqarib o'qiysiz va madhiyani kuylaysiz. Koreyscha ovoz chiqarib javob bering, so'ng namuna javobni tekshiring.",
    "The full format: reading + 5 questions from each area + anthem, with a timer. The questions are read aloud in Korean like a real interviewer.":
      "To'liq format: o'qish + har bir yo'nalishdan 5 tadan savol + madhiya, vaqt hisobi bilan. Savollar haqiqiy suhbatdosh kabi koreyscha ovoz chiqarib o'qiladi.",
    "Reading aloud practice": "Ovoz chiqarib o'qish mashqi", "A random passage from the book to read aloud, as in the Korean-ability test.":
      "Koreys tili bilimi sinovidagidek, ovoz chiqarib o'qish uchun kitobdan tasodifiy parcha.",
    "All questions, shuffled": "Barcha savollar, aralashtirilgan", "Practise every question in random order.": "Har bir savolni tasodifiy tartibda mashq qiling.",
    "Practise this area": "Bu yo'nalishni mashq qilish", "Read more:": "Batafsil:", "Anthem lyrics": "Madhiya so'zlari",
    "Tips from the official material": "Rasmiy materialdan maslahatlar", "Failing": "Istalgan", "any one": "bitta",
    "area (Korean, the three knowledge areas, the anthem, or manners) means failing the interview. You get 2 attempts.":
      "yo'nalishdan (koreys tili, uchta bilim yo'nalishi, madhiya yoki odob) o'ta olmaslik suhbatdan o'tmaslikni bildiradi. Sizga 2 ta urinish beriladi.",
    "Dress neatly and answer sincerely and seriously. Manners and attitude are graded too.": "Ozoda kiyining va samimiy, jiddiy javob bering. Odob va munosabat ham baholanadi.",
    "The interview asks": "Suhbatda kitobdagi mavzular", "about": "haqida",
    "the topics in this book, but not every question comes from the book.": "savollar beriladi, lekin har bir savol ham kitobdan olinmaydi.",
    "If you cannot sing because of a disability or similar reason, tell the nationality officer before the interview.":
      "Agar nogironlik yoki shunga o'xshash sabab bilan kuylay olmasangiz, suhbatdan oldin fuqarolik bo'yicha xodimga ayting.",
    "‹ Back": "‹ Orqaga", "Back": "Orqaga", "Reading aloud": "Ovoz chiqarib o'qish", "New passage": "Yangi parcha",
    "Listen to model reading": "Namuna o'qishni tinglash", "Slowly": "Sekin", "Show translation": "Tarjimani ko'rsatish",
    "Hear the question": "Savolni eshitish", "Answer out loud in Korean first, then reveal.": "Avval koreyscha ovoz chiqarib javob bering, so'ng oching.",
    "Show model answer": "Namuna javobni ko'rsatish", "↻ Practise again": "↻ Yana mashq qilish", "✓ I knew it": "✓ Bilardim",
    "Questions marked \"practise again\" stay highlighted on the interview page.": "«Yana mashq qilish» deb belgilangan savollar suhbat sahifasida ajratilgan holda qoladi.",
    "🎤 Mock interview": "🎤 Sinov suhbati", "This follows the real format:": "Bu haqiqiy formatga mos:",
    "Read a passage aloud (Korean ability)": "Matnni ovoz chiqarib o'qish (koreys tili bilimi)", "5 questions:": "5 ta savol:",
    "Stand up and sing": "O'rningizdan turib kuylang:",
    "Each question is read aloud in Korean. Answer out loud before you reveal the model answer, then judge yourself honestly. Sit up straight and speak politely (":
      "Har bir savol koreyscha ovoz chiqarib o'qiladi. Namuna javobni ochishdan oldin ovoz chiqarib javob bering, so'ng o'zingizni halol baholang. Tik o'tiring va xushmuomala gapiring (",
    ") as in the real interview.": "), xuddi haqiqiy suhbatdagidek.", "Start ·": "Boshlash ·", "‹ Quit": "‹ Chiqish", "Mock interview ": "Sinov suhbati",
    "다음 글을 큰 소리로 읽어 보세요. · Read the following aloud.": "다음 글을 큰 소리로 읽어 보세요. · Quyidagini ovoz chiqarib o'qing.",
    "I've read it. Show the question": "O'qidim. Savolni ko'rsating", "Show English": "Tarjimani ko'rsatish", "Repeat question": "Savolni takrorlash",
    "\" = \"Could you say that again?\"": "» = «Yana bir bor aytib bera olasizmi?»",
    "Please stand up and sing the national anthem.": "Iltimos, o'rningizdan turib davlat madhiyasini kuylang.",
    "I've sung it. Show the lyrics": "Kuyladim. So'zlarni ko'rsating", "✗ Couldn't answer": "✗ Javob bera olmadim", "~ Partly": "~ Qisman", "✓ Answered well": "✓ Yaxshi javob berdim",
    "Questions to review": "Takrorlash kerak bo'lgan savollar", "New mock interview": "Yangi sinov suhbati", "pass": "o'tdi", "needs work": "ishlash kerak",
    "Not yet. Keep practising!": "Hali emas. Mashq qilishda davom eting!", "You would likely pass. 축하합니다!": "Ehtimol, o'tasiz. 축하합니다!",

    // anthem
    "In the interview you must": "Suhbatda siz", "stand up and sing the anthem": "o'rningizdan turib madhiyani",
    "with correct lyrics, pitch and rhythm. Usually the first verse and chorus are enough, but learn all four. The chorus (":
      "to'g'ri so'zlar, ohang va ritm bilan kuylashingiz kerak. Odatda birinchi band va naqarot yetarli, lekin to'rttala bandni ham o'rganing. Naqarot (",
    ") is sung after every verse. The lyrics also appear on page 35 of the book.": ") har bir banddan keyin kuylanadi. So'zlar kitobning 35-sahifasida ham bor.",
    "Official recording": "Rasmiy yozuv", "2018, public domain": "2018, jamoat mulki", "With singing": "Xor bilan", "Music only": "Faqat musiqa",
    "Listen with singing first to learn the melody, then choose music only and sing yourself. The verse being sung is highlighted below; press a verse's Sing button to jump to it.":
      "Ohangni o'rganish uchun avval xor bilan tinglang, so'ng «Faqat musiqa»ni tanlab, o'zingiz kuylang. Kuylanayotgan band pastda ajratib ko'rsatiladi; bandga o'tish uchun uning «Kuylash» tugmasini bosing.",
    "Read all verses": "Barcha bandlarni o'qish", "Test me: hide lyrics": "Meni sinab ko'ring: so'zlarni yashirish", "Open book page 35": "Kitobning 35-sahifasini ochish",
    "Sing": "Kuylash", "Tip.": "Maslahat.", "Recording": "Yozuv", "Play": "Ijro etish", "Position": "Joylashuv",
    "Listen and Slowly read the words so you learn the pronunciation. The official recording above has the melody and rhythm. Stand straight, face forward, and sing with energy (":
      "Talaffuzni o'rganish uchun so'zlarni tinglang va sekin o'qing. Yuqoridagi rasmiy yozuvda ohang va ritm bor. Tik turing, oldinga qarang va g'ayrat bilan kuylang (",

    // search
    "Search the whole book text, the word list and the interview questions, in Korean or English.": "Butun kitob matni, lug'at va suhbat savollari bo'yicha koreyscha yoki tarjima orqali qidiring.",
    "e.g. 독립, election, 태극기, Dokdo…": "masalan: 독립, saylov, 태극기, Dokdo…", "No matches in the book text.": "Kitob matnida mos keladigan joy topilmadi.",

    // settings
    "Theme": "Mavzu", "Light": "Yorug'", "Dark": "Qorong'i", "Text size": "Matn o'lchami",
    "Show romanization under Korean text": "Koreyscha matn ostida lotin transkripsiyasini ko'rsatish",
    "App language": "Ilova tili", "Ilova tili. Menus, buttons and instructions.": "Menyular, tugmalar va ko'rsatmalar tili.",
    "Translation language": "Mazmun tarjimasi tili", "Content translation language": "Mazmun tarjimasi tili",
    "Tarjima tili. Used for sentences, words, examples, quizzes and interview answers.": "Gaplar, so'zlar, misollar, testlar va suhbat javoblari uchun ishlatiladi.",
    "Show translations in lessons (turn off to test yourself; click a blurred line to reveal it)": "Darslarda tarjimani ko'rsatish (o'zingizni sinash uchun o'chiring; xira qatorni ochish uchun ustiga bosing)",
    "New flashcards per session": "Har mashg'ulotdagi yangi kartochkalar", "Auto-play Korean pronunciation on flashcards": "Kartochkalarda koreyscha talaffuzni avtomatik ijro etish",
    "Voice": "Ovoz", "Reads the lessons, words and examples. Interview questions are read by the other voice, as the interviewer.":
      "Darslar, so'zlar va misollarni o'qiydi. Suhbat savollarini suhbatdosh sifatida boshqa ovoz o'qiydi.",
    "Woman (CosyVoice3)": "Ayol (CosyVoice3)", "Man, teacher (Qwen3-TTS)": "Erkak, o'qituvchi (Qwen3-TTS)", "Test": "Sinash", "Voice speed": "Ovoz tezligi",
    "The new voices come in the next update": "Yangi ovozlar keyingi yangilanishda keladi",
    "Offline use": "Internetsiz foydalanish", "Save book and my voice": "Kitob va tanlangan ovozni saqlash", "Save book and both voices": "Kitob va ikkala ovozni saqlash",
    "Book pages and audio are saved on this device the first time you open them. To use the whole app without internet, save everything now (about 120 MB for one voice, 210 MB for both).":
      "Kitob sahifalari va audio birinchi marta ochilganda shu qurilmaga saqlanadi. Butun ilovadan internetsiz foydalanish uchun hammasini hozir saqlang (bitta ovoz uchun taxminan 120 MB, ikkalasi uchun 210 MB).",
    "Your progress data": "Natijalaringiz", "Progress is saved on this computer automatically. You can back it up or move it to another computer.":
      "Natijalar shu qurilmada avtomatik saqlanadi. Ularning zaxira nusxasini olishingiz yoki boshqa qurilmaga ko'chirishingiz mumkin.",
    "Export backup": "Zaxira nusxasini yuklab olish", "Import backup": "Zaxira nusxasini tiklash", "Reset all progress": "Barcha natijalarni o'chirish",
    "Backup restored": "Zaxira nusxasi tiklandi", "That file is not a valid backup": "Bu fayl yaroqli zaxira nusxasi emas",
    "Licenses": "Litsenziyalar", "This app is built with open-source software and fonts. Their license texts, and this notice, are in the": "Ilova ochiq kodli dasturlar va shriftlar asosida yaratilgan. Ularning litsenziya matnlari va ushbu bildirishnoma ilova o'rnatilgan joydagi",
    "licenses": "licenses", "folder where the app is installed.": "papkasida joylashgan.",
    "Electron and Chromium: MIT License and the Chromium licenses": "Electron va Chromium: MIT litsenziyasi va Chromium litsenziyalari",
    "Pretendard font: SIL Open Font License 1.1": "Pretendard shrifti: SIL Open Font License 1.1", "Gowun Batang font: SIL Open Font License 1.1": "Gowun Batang shrifti: SIL Open Font License 1.1",
    "CosyVoice3 (Fun-CosyVoice3-0.5B) text-to-speech, used to record the woman's voice: Apache License 2.0": "CosyVoice3 (Fun-CosyVoice3-0.5B) nutq sintezi, ayol ovozini yozish uchun ishlatilgan: Apache License 2.0",
    "Qwen3-TTS 1.7B text-to-speech, used to record the man's voice: Apache License 2.0": "Qwen3-TTS 1.7B nutq sintezi, erkak ovozini yozish uchun ishlatilgan: Apache License 2.0",
    "Lucide icons: ISC License": "Lucide ikonkalari: ISC License", "Keyboard shortcuts": "Klaviatura yorliqlari",
    "turn pages,": "sahifalarni varaqlash,", "flip card,": "kartochkani aylantirish,", "rate/answer,": "baholash/javob berish,", "full screen.": "to'liq ekran.",

    // notice
    "About this app and the book": "Ilova va kitob haqida", "This is an unofficial study aid.": "Bu norasmiy o'quv qo'llanma.", "The book": "Kitob",
    "(6th edition, September 2020) is published by the Nationality Division of the Ministry of Justice of the Republic of Korea (":
      "(6-nashr, 2020-yil sentabr) Koreya Respublikasi Adliya vazirligining Fuqarolik bo'limi tomonidan nashr etilgan (",
    "). All rights in the book, including its text, illustrations and page images, belong to the Ministry of Justice and the book's other rights holders. The same applies to the interviewer training material behind the interview questions.":
      "). Kitobga oid barcha huquqlar, jumladan matni, rasmlari va sahifa tasvirlari, Adliya vazirligi va kitobning boshqa huquq egalariga tegishli. Bu suhbat savollari asosidagi suhbatdoshlar o'quv materialiga ham taalluqli.",
    "The makers of this app claim no ownership of that content. The app is not made, approved or endorsed by the Ministry of Justice or any other government body.":
      "Ilova mualliflari bu kontentga egalik da'vo qilmaydi. Ilova Adliya vazirligi yoki boshqa davlat organi tomonidan yaratilmagan, tasdiqlanmagan va qo'llab-quvvatlanmagan.",
    "The app is free and for personal, non-commercial, educational use only, to help learners prepare for the naturalization interview. Please don't sell it or use it commercially.":
      "Ilova bepul va faqat shaxsiy, notijorat, o'quv maqsadlarida — o'quvchilarga fuqarolik suhbatiga tayyorlanishda yordam berish uchun. Iltimos, uni sotmang va tijorat maqsadida ishlatmang.",
    "The English translations, word list, example sentences, story summaries, quizzes, romanization and audio were made for this app and may contain mistakes. The official book is always the authoritative source. Rights holders who want content changed or removed can contact the person who shared the app, and it will be removed.":
      "Tarjimalar, lug'at, misol gaplar, hikoya mazmunlari, testlar, transkripsiya va audio shu ilova uchun tayyorlangan va xatolar bo'lishi mumkin. Rasmiy kitob har doim asosiy manba hisoblanadi. Kontentni o'zgartirish yoki olib tashlashni istagan huquq egalari ilovani ulashgan shaxsga murojaat qilishi mumkin va u olib tashlanadi.",
    "I understand": "Tushundim"
  };

  // "Intro", "Lesson 3", "Intro, Lesson 5, Lesson 7"
  const lessonTok = s => s.replace(/\bLesson (\d+)\b/g, '$1-dars').replace(/\bIntro\b/g, 'Kirish');
  const isLessonList = s => /^(Intro|Lesson \d+)(, (Intro|Lesson \d+))*$/.test(s);
  const tr = s => (T[s] !== undefined ? T[s] : rx(s));
  const P = [
    [/^(\d+) words?$/, "$1 ta so'z"], [/^(\d+) quiz Qs$/, '$1 ta test savoli'], [/^(\d+) new$/, '$1 ta yangi'],
    [/^(\d+) due$/, '$1 ta takrorlash'], [/^(\d+) mastered$/, "$1 ta o'zlashtirilgan"], [/^(\d+) known$/, '$1 ta bilaman'],
    [/^(\d+) \/ (\d+) known$/, '$1 / $2 ta bilaman'], [/^Page (\d+)$/, '$1-sahifa'], [/^, on page (\d+)\.$/, ', $1-sahifa.'],
    [/^Lesson (\d+) ·$/, '$1-dars ·'], [/^Intro ·$/, 'Kirish ·'], [/^Lesson (\d+) quiz$/, '$1-dars testi'],
    [/^Lesson (\d+): (.+)$/, '$1-dars: $2'], [/^Intro: (.+)$/, 'Kirish: $1'],
    [/^Words studied, (\d+) mastered$/, "O'rganilgan so'zlar, $1 tasi o'zlashtirilgan"],
    [/^(\d+)-day streak$/, '$1 kunlik ketma-ketlik'], [/^(\d+) study actions today$/, "Bugun $1 ta mashg'ulot"],
    [/^Question (\d+) of (\d+)$/, '$1-savol / $2'], [/^Score (\d+)$/, 'Ball: $1'],
    [/^Pages (\d+)[–-](\d+) · (\d+) sentences · (\d+) words \((\d+) key words\)$/, "$1–$2-sahifalar · $3 ta gap · $4 ta so'z ($5 ta muhim so'z)"],
    [/^Pages (\d+)[–-](\d+)$/, '$1–$2-sahifalar'],
    [/^＋ Add all (\d+) new words to my review deck$/, "＋ $1 ta yangi so'zning hammasini takrorlash to'plamimga qo'shish"],
    [/^Every word from the book \((\d+) words\) with English and romanization\. Tap ▶ to hear it, ☆ to star it, and tap a word for an example sentence\.$/,
      "Kitobdagi barcha so'zlar ($1 ta) tarjima va transkripsiya bilan. Eshitish uchun ▶ ni, belgilash uchun ☆ ni bosing, misol gap uchun so'zning ustiga bosing."],
    [/^(\d+) cards are due for review$/, '$1 ta kartochka takrorlashni kutmoqda'], [/^(\d+) done · (\d+) left$/, '$1 ta bajarildi · $2 ta qoldi'],
    [/^(\d+) days?$/, '$1 kun'], [/^(\d+) mo$/, '$1 oy'], [/^Content quiz \((\d+)\)$/, 'Mazmun testi ($1)'],
    [/^Show the (\d+) words in this sentence$/, "Bu gapdagi $1 ta so'zni ko'rsatish"],
    [/^(.+) · choose the meaning$/, "$1 · ma'nosini tanlang"], [/^All (\d+) questions practised$/, "Barcha $1 ta savol mashq qilindi"],
    [/^Step (\d+) \/ (\d+)$/, 'Qadam $1 / $2'], [/^End of (.+)\.$/, (m, a) => lessonTok(a) + ' tugadi.'],
    [/^Next unfinished: (.+)$/, (m, a) => 'Keyingi tugallanmagan: ' + lessonLabelUz(a)],
    [/^(\d+) of (\d+) correct\. ?(.*)$/, (m, a, b, c) => `${b} tadan ${a} tasi to'g'ri. ` + (c ? tr(c) : '')],
    [/^Time: (\d+) min (\d+) s\. Every area must be passed \(here: at least 60% of points\)\.$/, "Vaqt: $1 daq $2 s. Har bir yo'nalishdan o'tish kerak (bu yerda: kamida 60% ball)."],
    [/^(\d+) words added: (\d+) a day over the next (\d+) days\.$/, "$1 ta so'z qo'shildi: keyingi $3 kun davomida kuniga $2 tadan."],
    [/^(\d+) words added\. They are due now in Flashcards\.$/, "$1 ta so'z qo'shildi. Ular hozir Kartochkalarda takrorlashga tayyor."],
    [/^(\d+) cards reviewed(?:, (\d+) needed another try)?\. (.*)$/, (m, a, b, c) => `${a} ta kartochka takrorlandi${b ? `, ${b} tasini qayta ko'rish kerak bo'ldi` : ''}. ` +
      (/^(\d+) still due in other decks\.$/.test(c) ? c.replace(/^(\d+) still due in other decks\.$/, "Boshqa to'plamlarda yana $1 tasi navbatda.") : tr(c))],
    [/^Read the passage clearly and at a steady pace\. Then listen to the model reading and compare\. Source: (.+), page (\d+)\.$/,
      (m, a, p) => `Matnni aniq va bir maromda o'qing. So'ng namuna o'qishni tinglab, solishtiring. Manba: ${lessonTok(a)}, ${p}-sahifa.`],
    [/^What is this text about\? Answer in one or two sentences\. Translation of the passage: ([\s\S]*)$/, (m, a) => `Bu matn nima haqida? Bir-ikki gap bilan javob bering. Matn tarjimasi: ${a}`],
    [/^Source: (.+), page (\d+)\.?$/, (m, a, p) => `Manba: ${lessonTok(a)}, ${p}-sahifa.`],
    [/^(\d+)절 · Verse (\d+)$/, '$1절 · $2-band'],
    [/^Continue (.+), page (\d+)$/, (m, a, p) => `Davom etish: ${lessonTok(a)}, ${p}-sahifa`],
    [/^(←\s*)?((?:Intro|Lesson \d+))(\s*→)?$/, (m, a, b, c) => (a || '') + lessonTok(b) + (c || '')],
    [/^The interviewer may ask a question about the passage, for example "What is this text about\?" \($/, 'Suhbatdosh matn haqida savol berishi mumkin, masalan: «Bu matn nima haqida?» ('],
    [/^· (.+)$/, (m, a) => (T[a] ? '· ' + T[a] : null)]
  ];
  const lessonLabelUz = s => (isLessonList(s) ? lessonTok(s) : s);
  function rx(s) {
    if (isLessonList(s)) return lessonTok(s);
    for (const [re, to] of P) {
      if (!re.test(s)) continue;
      const out = typeof to === 'function' ? s.replace(re, to) : s.replace(re, to);
      if (out && out !== 'null') return out;
    }
    return null;
  }

  const ATTRS = ['title', 'placeholder', 'aria-label', 'data-short'];
  const done = new WeakMap(), doneA = new WeakMap();
  function fixText(n) {
    const v = n.nodeValue; if (!v || !/[A-Za-z]/.test(v)) return;
    if (done.get(n) === v) return;
    const s = v.trim(); let out = null;
    if (CT === 'uz' && CONTENT_UZ[s]) out = CONTENT_UZ[s];
    else if (UI === 'uz') out = tr(s);
    if (out != null && out !== s) { const lead = v.match(/^\s*/)[0], trail = v.match(/\s*$/)[0]; n.nodeValue = lead + out + trail; }
    done.set(n, n.nodeValue);
  }
  function fixAttrs(el) {
    if (UI !== 'uz') return;
    // remember what we wrote, so our own change (seen again by the observer) is not translated a second time
    let mine = doneA.get(el); if (!mine) { mine = {}; doneA.set(el, mine); }
    for (const a of ATTRS) {
      const v = el.getAttribute && el.getAttribute(a); if (!v || !/[A-Za-z]/.test(v) || mine[a] === v) continue;
      const o = tr(v.trim()); if (o != null && o !== v) { mine[a] = o; el.setAttribute(a, o); } else mine[a] = v;
    }
  }
  function walk(root) {
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(root.tagName)) return;
    fixAttrs(root);
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n; while ((n = tw.nextNode())) { if (n.nodeType === 3) { const p = n.parentElement; if (p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) continue; fixText(n); } else fixAttrs(n); }
  }
  if (UI !== 'uz' && CT !== 'uz') return;
  if (UI === 'uz') { document.documentElement.lang = 'uz'; }
  const start = () => {
    walk(document.body);
    new MutationObserver(ms => {
      for (const m of ms) {
        if (m.type === 'characterData') fixText(m.target);
        else if (m.type === 'attributes') fixAttrs(m.target);
        else m.addedNodes.forEach(walk);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: UI === 'uz', attributeFilter: UI === 'uz' ? ATTRS : undefined });
  };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
