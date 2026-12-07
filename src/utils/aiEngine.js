import { aiKnowledge } from '../data/aiKnowledge.js';

/**
 * Normalizes user input:
 * - Converts curly apostrophes to straight apostrophes
 * - Expands contractions
 * - Normalizes punctuation and excessive whitespace
 * - Replaces common typos / abbreviations with canonical forms
 */
export function normalizeText(text) {
  if (!text) return '';

  // 1. Unify apostrophes and quotes
  let normalized = text
    .toLowerCase()
    .replace(/[’‘`]/g, "'");

  // 2. Expand common contractions before punctuation stripping
  const contractions = [
    [/\bwhat's\b/g, 'what is'],
    [/\bwho's\b/g, 'who is'],
    [/\bhe's\b/g, 'he is'],
    [/\bhow's\b/g, 'how is'],
    [/\bwhere's\b/g, 'where is'],
    [/\bthat's\b/g, 'that is'],
    [/\bthere's\b/g, 'there is'],
    [/\bcan't\b/g, 'cannot'],
    [/\bi'm\b/g, 'i am'],
    [/\bi've\b/g, 'i have'],
    [/\bi'll\b/g, 'i will'],
    [/\bwe're\b/g, 'we are'],
    [/\bdon't\b/g, 'do not'],
    [/\bdoesn't\b/g, 'does not'],
    [/\bisn't\b/g, 'is not']
  ];
  for (const [pattern, replacement] of contractions) {
    normalized = normalized.replace(pattern, replacement);
  }

  // 3. Strip ASCII & Unicode punctuation and decorative emojis
  normalized = normalized
    .replace(/[.,/#!$%^&*;:{}=\-_~()?"'¡¿।、。！？،؟]/g, ' ')
    .replace(/\p{Extended_Pictographic}/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // 4. Normalize common typos and abbreviations
  const spellingFixes = [
    [/\btechs?\b/g, 'technologies'],
    [/\bskils?\b/g, 'skills'],
    [/\bprojcts?\b/g, 'projects'],
    [/\bexprnc\b/g, 'experience'],
    [/\bcertifs?\b/g, 'certifications'],
    [/\bdatabse\b/g, 'database'],
    [/\bfront end\b/g, 'frontend'],
    [/\bback end\b/g, 'backend'],
    [/\bfull stack\b/g, 'fullstack'],
    [/\bui ux\b/g, 'ui']
  ];
  for (const [pattern, replacement] of spellingFixes) {
    normalized = normalized.replace(pattern, replacement);
  }

  return normalized.trim();
}

/**
 * Tests if normalized text contains the word with word boundaries.
 */
function hasWord(text, word) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${escaped}\\b`, 'i').test(text);
}

/**
 * Tests if normalized text contains a full multi-word phrase.
 */
function hasPhrase(text, phrase) {
  return text.includes(phrase);
}

/**
 * Matches user query against specific portfolio projects.
 */
function findMatchingProject(normalized) {
  const projects = aiKnowledge.projects;

  for (const project of projects) {
    const titleNorm = normalizeText(project.title);
    const idWords = project.id.split('-');

    // Exact title or full ID match
    if (hasPhrase(normalized, titleNorm) || hasPhrase(normalized, idWords.join(' '))) {
      return project;
    }

    // High-confidence distinctive project aliases
    if (project.id === 'smart-salary-tracker') {
      if (
        hasPhrase(normalized, 'salary tracker') ||
        hasPhrase(normalized, 'smart salary') ||
        hasPhrase(normalized, 'finance tracker') ||
        (hasWord(normalized, 'salary') && (hasWord(normalized, 'app') || hasWord(normalized, 'project') || hasWord(normalized, 'tracker')))
      ) {
        return project;
      }
    }

    if (project.id === 'snaphunt') {
      if (
        hasWord(normalized, 'snaphunt') ||
        hasPhrase(normalized, 'snap hunt') ||
        hasPhrase(normalized, 'photo discovery') ||
        (hasPhrase(normalized, 'face recognition') && (hasWord(normalized, 'app') || hasWord(normalized, 'project') || hasWord(normalized, 'system')))
      ) {
        return project;
      }
    }

    if (project.id === 'guardian-eye') {
      if (
        hasWord(normalized, 'guardian') ||
        hasPhrase(normalized, 'guardian eye') ||
        hasPhrase(normalized, 'surveillance system') ||
        (hasWord(normalized, 'surveillance') && (hasWord(normalized, 'camera') || hasWord(normalized, 'project') || hasWord(normalized, 'anomaly')))
      ) {
        return project;
      }
    }

    if (project.id === 'skillly-platform') {
      if (
        hasWord(normalized, 'skillly') ||
        hasWord(normalized, 'skilly') ||
        hasPhrase(normalized, 'skillly platform') ||
        hasPhrase(normalized, 'learning portal') ||
        hasPhrase(normalized, 'collaborative learning')
      ) {
        return project;
      }
    }

    if (project.id === 'salem-marthoma-church') {
      if (
        hasWord(normalized, 'salem') ||
        hasWord(normalized, 'marthoma') ||
        hasPhrase(normalized, 'salem church') ||
        hasPhrase(normalized, 'church portal') ||
        hasPhrase(normalized, 'church website')
      ) {
        return project;
      }
    }

    if (project.id === 'life-drop') {
      if (
        hasWord(normalized, 'lifedrop') ||
        hasPhrase(normalized, 'life drop') ||
        hasPhrase(normalized, 'blood donor') ||
        hasPhrase(normalized, 'blood donation') ||
        hasPhrase(normalized, 'donor platform')
      ) {
        return project;
      }
    }

    if (project.id === 'book-store') {
      if (
        hasWord(normalized, 'bookstore') ||
        hasPhrase(normalized, 'book store') ||
        hasPhrase(normalized, 'book app') ||
        hasPhrase(normalized, 'buy and sell books')
      ) {
        return project;
      }
    }

    if (project.id === 'aura-handmade') {
      if (
        hasWord(normalized, 'hasthkala') ||
        hasPhrase(normalized, 'aura handmade') ||
        hasPhrase(normalized, 'handmade ecommerce') ||
        hasPhrase(normalized, 'handmade crafts')
      ) {
        return project;
      }
    }

    if (project.id === 'resume-builder') {
      if (
        hasWord(normalized, 'rbuild') ||
        hasPhrase(normalized, 'resume builder') ||
        hasPhrase(normalized, 'resume app') ||
        hasPhrase(normalized, 'cv builder')
      ) {
        return project;
      }
    }

    if (project.id === 'tic-tac-toe-game') {
      if (
        hasWord(normalized, 'tictactoe') ||
        hasPhrase(normalized, 'tic tac toe') ||
        hasPhrase(normalized, 'game zone') ||
        hasWord(normalized, 'game')
      ) {
        return project;
      }
    }

    if (project.id === 'cinematic-portfolio') {
      if (
        hasPhrase(normalized, 'cinematic portfolio') ||
        hasPhrase(normalized, 'cinematic developer portfolio') ||
        hasPhrase(normalized, 'portfolio website') ||
        hasPhrase(normalized, 'this portfolio') ||
        hasPhrase(normalized, 'this website')
      ) {
        return project;
      }
    }
  }

  return null;
}

/**
 * Checks if query is referencing the contextual project via pronouns or follow-up phrasing
 * (supports English and multilingual follow-ups).
 */
function isProjectFollowupQuery(normalized) {
  const asciiNorm = stripDiacritics(normalized);
  const followupPatterns = [
    /\b(it|its|that|this|the project|the app|that project|that app|this project|this app)\b/i,
    /\b(tell me more|what else|more details|tell more|elaborate)\b/i,
    /\b(other projects?|another project|what else has he built|what else has he done)\b/i,
    /\b(este proyecto|ese proyecto|esa app|base de datos|mas detalles|otros proyectos|ce projet|cet outil|base de donnees|autres projets|dieses projekt|datenbank|andere projekte|esse projeto|banco de dados|outros projetos|is project|iske bare|athinte|itu)\b/i,
    /(डेटाबेस|अधिक जानकारी|अन्य प्रोजेक्ट|ഡാറ്റാബേസ്|കൂടുതൽ വിവരങ്ങൾ|മറ്റ് പ്രോജക്ടുകൾ|قواعد البيانات|مشاريع أخرى|数据库|其他项目|データベース|他のプロジェクト|데이터베이스|다른 프로젝트)/
  ];
  return followupPatterns.some((pattern) => pattern.test(asciiNorm) || pattern.test(normalized));
}

/**
 * Strips Latin combining diacritics (e.g. "educación" -> "educacion").
 */
function stripDiacritics(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Normalizes a Latin-script string for greeting matching by stripping
 * diacritics and collapsing consecutive duplicate letters (e.g. "hiii" -> "hi").
 */
function normalizeGreetingLatin(text) {
  return stripDiacritics(text).replace(/([a-z])\1+/g, '$1');
}

const LATIN_GREETINGS = [
  // English & casual greetings
  { phrase: 'good morning', reply: 'Good morning', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'good afternoon', reply: 'Good afternoon', timePeriod: 'afternoon', emoji: '🌤️' },
  { phrase: 'good evening', reply: 'Good evening', timePeriod: 'evening', emoji: '🌆' },
  { phrase: 'good night', reply: 'Good night', timePeriod: 'night', emoji: '🌙' },
  { phrase: 'good day', reply: 'Good day' },
  { phrase: 'nice to meet you', reply: 'Nice to meet you' },
  { phrase: 'pleased to meet you', reply: 'Pleased to meet you' },
  { phrase: 'long time no see', reply: 'Hello' },
  { phrase: 'how are you doing', reply: 'Hello' },
  { phrase: 'how you doing', reply: 'Hello' },
  { phrase: 'how is it going', reply: 'Hello' },
  { phrase: 'hows it going', reply: 'Hello' },
  { phrase: 'how do you do', reply: 'Hello' },
  { phrase: 'how are you', reply: 'Hello' },
  { phrase: 'how are u', reply: 'Hello' },
  { phrase: 'how r u', reply: 'Hello' },
  { phrase: 'what is up', reply: 'Hey' },
  { phrase: 'whats up', reply: 'Hey' },
  { phrase: 'whatsup', reply: 'Hey' },
  { phrase: 'wassup', reply: 'Hey' },
  { phrase: 'greetings', reply: 'Greetings' },
  { phrase: 'welcome', reply: 'Welcome' },
  { phrase: 'hello', reply: 'Hello' },
  { phrase: 'howdy', reply: 'Howdy' },
  { phrase: 'hiya', reply: 'Hi' },
  { phrase: 'heya', reply: 'Hey' },
  { phrase: 'hey', reply: 'Hey' },
  { phrase: 'hi', reply: 'Hello' },
  { phrase: 'sup', reply: 'Hey' },
  { phrase: 'yo', reply: 'Hey' },
  { phrase: 'gm', reply: 'Good morning', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'gn', reply: 'Good night', timePeriod: 'night', emoji: '🌙' },

  // Indian languages (romanized)
  { phrase: 'namaskaram', reply: 'Namaskaram' },
  { phrase: 'namaskara', reply: 'Namaskara' },
  { phrase: 'namaskar', reply: 'Namaskar' },
  { phrase: 'namaste', reply: 'Namaste' },
  { phrase: 'pranam', reply: 'Pranam' },
  { phrase: 'sughamano', reply: 'Sughamano! Everything is great here' },
  { phrase: 'sugamano', reply: 'Sughamano! Everything is great here' },
  { phrase: 'sukhamano', reply: 'Sukhamano! Everything is great here' },
  { phrase: 'vanakkam', reply: 'Vanakkam' },
  { phrase: 'nomoshkar', reply: 'Nomoshkar' },
  { phrase: 'sat sri akal', reply: 'Sat Sri Akal' },
  { phrase: 'satsriakal', reply: 'Sat Sri Akal' },
  { phrase: 'kem cho', reply: 'Kem Cho' },
  { phrase: 'kaise ho', reply: 'Namaste' },
  { phrase: 'kya haal hai', reply: 'Namaste' },
  { phrase: 'kya hal hai', reply: 'Salam' },

  // Arabic / Urdu / Persian / Turkish
  { phrase: 'assalamu alaikum', reply: 'Wa alaikum assalam' },
  { phrase: 'assalamualaikum', reply: 'Wa alaikum assalam' },
  { phrase: 'as salamu alaykum', reply: 'Wa alaikum assalam' },
  { phrase: 'salam alaikum', reply: 'Wa alaikum assalam' },
  { phrase: 'ahlan wa sahlan', reply: 'Ahlan' },
  { phrase: 'sabah al khair', reply: 'Sabah al-khair', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'masa al khair', reply: 'Masa al-khair', timePeriod: 'evening', emoji: '🌆' },
  { phrase: 'assalam', reply: 'Salam' },
  { phrase: 'asalam', reply: 'Salam' },
  { phrase: 'salaam', reply: 'Salaam' },
  { phrase: 'salam', reply: 'Salam' },
  { phrase: 'marhaba', reply: 'Marhaba' },
  { phrase: 'ahlan', reply: 'Ahlan' },
  { phrase: 'merhaba', reply: 'Merhaba' },
  { phrase: 'selam', reply: 'Selam' },
  { phrase: 'gunaydin', reply: 'Günaydın', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'iyi aksamlar', reply: 'İyi akşamlar', timePeriod: 'evening', emoji: '🌆' },

  // European languages
  { phrase: 'buenos dias', reply: 'Buenos días', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'buenas tardes', reply: 'Buenas tardes', timePeriod: 'afternoon', emoji: '🌤️' },
  { phrase: 'buenas noches', reply: 'Buenas noches', timePeriod: 'night', emoji: '🌙' },
  { phrase: 'como estas', reply: 'Hola' },
  { phrase: 'que tal', reply: 'Hola' },
  { phrase: 'saludos', reply: 'Saludos' },
  { phrase: 'hola', reply: 'Hola' },
  { phrase: 'bonjour', reply: 'Bonjour' },
  { phrase: 'bonsoir', reply: 'Bonsoir', timePeriod: 'evening', emoji: '🌆' },
  { phrase: 'bonne nuit', reply: 'Bonne nuit', timePeriod: 'night', emoji: '🌙' },
  { phrase: 'salut', reply: 'Salut' },
  { phrase: 'coucou', reply: 'Coucou' },
  { phrase: 'ca va', reply: 'Bonjour' },
  { phrase: 'guten morgen', reply: 'Guten Morgen', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'guten tag', reply: 'Guten Tag' },
  { phrase: 'guten abend', reply: 'Guten Abend', timePeriod: 'evening', emoji: '🌆' },
  { phrase: 'gute nacht', reply: 'Gute Nacht', timePeriod: 'night', emoji: '🌙' },
  { phrase: 'gruss gott', reply: 'Grüß Gott' },
  { phrase: 'hallo', reply: 'Hallo' },
  { phrase: 'moin', reply: 'Moin' },
  { phrase: 'servus', reply: 'Servus' },
  { phrase: 'buongiorno', reply: 'Buongiorno', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'buonasera', reply: 'Buonasera', timePeriod: 'evening', emoji: '🌆' },
  { phrase: 'buonanotte', reply: 'Buonanotte', timePeriod: 'night', emoji: '🌙' },
  { phrase: 'salve', reply: 'Salve' },
  { phrase: 'ciao', reply: 'Ciao' },
  { phrase: 'bom dia', reply: 'Bom dia', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'boa tarde', reply: 'Boa tarde', timePeriod: 'afternoon', emoji: '🌤️' },
  { phrase: 'boa noite', reply: 'Boa noite', timePeriod: 'night', emoji: '🌙' },
  { phrase: 'tudo bem', reply: 'Olá' },
  { phrase: 'ola', reply: 'Olá' },
  { phrase: 'oi', reply: 'Oi' },
  { phrase: 'goedemorgen', reply: 'Goedemorgen', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'goedemiddag', reply: 'Goedemiddag', timePeriod: 'afternoon', emoji: '🌤️' },
  { phrase: 'goedenavond', reply: 'Goedenavond', timePeriod: 'evening', emoji: '🌆' },
  { phrase: 'hoi', reply: 'Hoi' },
  { phrase: 'zdravstvuyte', reply: 'Здравствуйте' },
  { phrase: 'dobroye utro', reply: 'Доброе утро', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'privet', reply: 'Привет' },
  { phrase: 'pryvit', reply: 'Привіт' },
  { phrase: 'czesc', reply: 'Cześć' },
  { phrase: 'ahoj', reply: 'Ahoj' },
  { phrase: 'geia sou', reply: 'Γεια σου' },
  { phrase: 'kalimera', reply: 'Καλημέρα', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'kalispera', reply: 'Καλησπέρα', timePeriod: 'evening', emoji: '🌆' },
  { phrase: 'yassas', reply: 'Γεια σας' },
  { phrase: 'geia', reply: 'Γεια' },
  { phrase: 'god morgon', reply: 'God morgon', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'hejsan', reply: 'Hejsan' },
  { phrase: 'halla', reply: 'Hallå' },
  { phrase: 'hej', reply: 'Hej' },
  { phrase: 'hei', reply: 'Hei' },
  { phrase: 'terve', reply: 'Terve' },
  { phrase: 'moi', reply: 'Moi' },

  // Asian, African & Pacific languages (romanized)
  { phrase: 'selamat pagi', reply: 'Selamat pagi', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'selamat siang', reply: 'Selamat siang', timePeriod: 'afternoon', emoji: '🌤️' },
  { phrase: 'selamat sore', reply: 'Selamat sore', timePeriod: 'afternoon', emoji: '🌤️' },
  { phrase: 'selamat malam', reply: 'Selamat malam', timePeriod: 'night', emoji: '🌙' },
  { phrase: 'apa kabar', reply: 'Halo' },
  { phrase: 'halo', reply: 'Halo' },
  { phrase: 'magandang umaga', reply: 'Magandang umaga', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'magandang hapon', reply: 'Magandang hapon', timePeriod: 'afternoon', emoji: '🌤️' },
  { phrase: 'magandang gabi', reply: 'Magandang gabi', timePeriod: 'night', emoji: '🌙' },
  { phrase: 'kumusta', reply: 'Kumusta' },
  { phrase: 'kamusta', reply: 'Kamusta' },
  { phrase: 'jambo', reply: 'Jambo' },
  { phrase: 'hujambo', reply: 'Hujambo' },
  { phrase: 'habari', reply: 'Habari' },
  { phrase: 'aloha', reply: 'Aloha' },
  { phrase: 'shalom', reply: 'Shalom' },
  { phrase: 'ni hao', reply: '你好 (Nǐ hǎo)' },
  { phrase: 'nihao', reply: '你好 (Nǐ hǎo)' },
  { phrase: 'nin hao', reply: '您好' },
  { phrase: 'ohayou gozaimasu', reply: 'おはようございます', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'konnichiwa', reply: 'こんにちは (Konnichiwa)' },
  { phrase: 'konbanwa', reply: 'こんばんは', timePeriod: 'evening', emoji: '🌆' },
  { phrase: 'moshi moshi', reply: 'もしもし' },
  { phrase: 'ohayou', reply: 'おはよう', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'ohayo', reply: 'おはよう', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'annyeonghaseyo', reply: '안녕하세요 (Annyeonghaseyo)' },
  { phrase: 'annyeong', reply: '안녕' },
  { phrase: 'xin chao', reply: 'Xin chào' },
  { phrase: 'chao ban', reply: 'Chào bạn' },
  { phrase: 'chao', reply: 'Chào' },
  { phrase: 'sawasdee krub', reply: 'สวัสดีครับ' },
  { phrase: 'sawasdee ka', reply: 'สวัสดีค่ะ' },
  { phrase: 'sawasdee', reply: 'สวัสดี (Sawasdee)' },
  { phrase: 'sawadee', reply: 'สวัสดี (Sawasdee)' }
];

const NON_LATIN_GREETINGS = [
  // Malayalam
  { phrase: 'നമസ്കാരം', reply: 'നമസ്കാരം' },
  { phrase: 'സുഖമാണോ', reply: 'സുഖമാണ്! നമസ്കാരം' },
  { phrase: 'ഹലോ', reply: 'ഹലോ' },
  { phrase: 'ഹായ്', reply: 'ഹായ്' },
  // Hindi / Sanskrit / Marathi
  { phrase: 'नमस्ते', reply: 'नमस्ते' },
  { phrase: 'नमस्कार', reply: 'नमस्कार' },
  { phrase: 'प्रणाम', reply: 'प्रणाम' },
  { phrase: 'कैसे हो', reply: 'नमस्ते' },
  { phrase: 'हेलो', reply: 'हेलो' },
  { phrase: 'हाय', reply: 'हाय' },
  // Tamil
  { phrase: 'வணக்கம்', reply: 'வணக்கம்' },
  { phrase: 'ஹலோ', reply: 'வணக்கம்' },
  // Telugu
  { phrase: 'నమస్కారం', reply: 'నమస్కారం' },
  { phrase: 'హలో', reply: 'నమస్కారం' },
  // Kannada
  { phrase: 'ನಮಸ್ಕಾರ', reply: 'ನಮಸ್ಕಾರ' },
  // Bengali
  { phrase: 'নমস্কার', reply: 'নমস্কার' },
  { phrase: 'হ্যালো', reply: 'নমস্কার' },
  // Gujarati
  { phrase: 'નમસ્તે', reply: 'નમસ્તે' },
  { phrase: 'કેમ છો', reply: 'નમસ્તે' },
  // Punjabi
  { phrase: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ', reply: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ' },
  // Arabic / Urdu
  { phrase: 'السلام عليكم', reply: 'وعليكم السلام' },
  { phrase: 'مرحبا', reply: 'مرحباً' },
  { phrase: 'أهلا', reply: 'أهلاً' },
  { phrase: 'اهلا', reply: 'أهلاً' },
  { phrase: 'سلام', reply: 'سلام' },
  // Cyrillic
  { phrase: 'здравствуйте', reply: 'Здравствуйте' },
  { phrase: 'доброе утро', reply: 'Доброе утро', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'привет', reply: 'Привет' },
  { phrase: 'привіт', reply: 'Привіт' },
  // Greek
  { phrase: 'γεια σας', reply: 'Γεια σας' },
  { phrase: 'γεια σου', reply: 'Γεια σου' },
  { phrase: 'καλημέρα', reply: 'Καλημέρα', timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'γεια', reply: 'Γεια' },
  // Hebrew
  { phrase: 'שלום', reply: 'שלום' },
  { phrase: 'היי', reply: 'היי' },
  // Chinese / Japanese / Korean / Thai (allow substring match since spaces are often omitted)
  { phrase: '你好', reply: '你好', substringMatch: true },
  { phrase: '您好', reply: '您好', substringMatch: true },
  { phrase: '哈喽', reply: '哈喽', substringMatch: true },
  { phrase: '嗨', reply: '嗨' },
  { phrase: 'おはようございます', reply: 'おはようございます', substringMatch: true, timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'こんにちは', reply: 'こんにちは', substringMatch: true },
  { phrase: 'こんばんは', reply: 'こんばんは', substringMatch: true, timePeriod: 'evening', emoji: '🌆' },
  { phrase: 'おはよう', reply: 'おはよう', substringMatch: true, timePeriod: 'morning', emoji: '☀️' },
  { phrase: 'もしもし', reply: 'もしもし', substringMatch: true },
  { phrase: 'ハロー', reply: 'ハロー', substringMatch: true },
  { phrase: '안녕하세요', reply: '안녕하세요', substringMatch: true },
  { phrase: '여보세요', reply: '여보세요', substringMatch: true },
  { phrase: '안녕', reply: '안녕', substringMatch: true },
  { phrase: 'สวัสดีครับ', reply: 'สวัสดีครับ', substringMatch: true },
  { phrase: 'สวัสดีค่ะ', reply: 'สวัสดีค่ะ', substringMatch: true },
  { phrase: 'สวัสดี', reply: 'สวัสดี', substringMatch: true }
];

const GREETING_FILLERS = new Set([
  'there', 'tinu', 'max', 'ai', 'bot', 'assistant', 'friend', 'buddy',
  'mate', 'bro', 'sis', 'sir', 'madam', 'maam', 'everyone', 'everybody',
  'all', 'guys', 'team', 'please', 'pls', 'plz', 'my', 'dear', 'here', 'again'
]);

/**
 * Detects English (including elongated forms like "hii", "heyyy") and multilingual greetings.
 * Returns { score, reply } or null when no greeting is present.
 */
function matchGreeting(normalized) {
  if (!normalized) return null;

  const rawTokens = normalized.split(' ').filter(Boolean);

  // 1. Check non-Latin script greetings first
  for (const entry of NON_LATIN_GREETINGS) {
    const phraseNorm = entry.phrase.toLowerCase();
    const matched = entry.substringMatch
      ? normalized.includes(phraseNorm)
      : normalized === phraseNorm ||
        normalized.startsWith(phraseNorm + ' ') ||
        normalized.endsWith(' ' + phraseNorm) ||
        normalized.includes(' ' + phraseNorm + ' ');

    if (matched) {
      const remaining = normalized
        .replace(phraseNorm, ' ')
        .trim()
        .split(/\s+/)
        .filter((t) => t && !GREETING_FILLERS.has(normalizeGreetingLatin(t)));
      return {
        score: remaining.length === 0 ? 95 : 60,
        reply: entry.reply,
        timePeriod: entry.timePeriod || null,
        emoji: entry.emoji || '👋'
      };
    }
  }

  // 2. Check Latin-script greetings (diacritic- and repeat-insensitive)
  const collapsedTokens = rawTokens.map((t) => normalizeGreetingLatin(t));
  const collapsedText = collapsedTokens.join(' ');

  for (const entry of LATIN_GREETINGS) {
    const target = normalizeGreetingLatin(entry.phrase);
    const targetTokens = target.split(' ');

    let matchIndex = -1;
    for (let i = 0; i <= collapsedTokens.length - targetTokens.length; i++) {
      let allMatch = true;
      for (let j = 0; j < targetTokens.length; j++) {
        if (collapsedTokens[i + j] !== targetTokens[j]) {
          allMatch = false;
          break;
        }
      }
      if (allMatch) {
        matchIndex = i;
        break;
      }
    }

    if (matchIndex !== -1) {
      const remainingTokens = [
        ...collapsedTokens.slice(0, matchIndex),
        ...collapsedTokens.slice(matchIndex + targetTokens.length)
      ].filter((t) => t && !GREETING_FILLERS.has(t));

      const isPureGreeting = remainingTokens.length === 0;
      const isAtStart = matchIndex === 0;
      return {
        score: isPureGreeting ? 95 : isAtStart ? 60 : 55,
        reply: entry.reply,
        timePeriod: entry.timePeriod || null,
        emoji: entry.emoji || '👋',
        matchedPhrase: collapsedText
      };
    }
  }

  return null;
}

/**
 * Classifies a Date object into a local time-of-day bucket.
 */
function getTimeOfDayInfo(now = new Date()) {
  const hour = now.getHours();
  const formattedTime = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });

  if (hour >= 5 && hour < 12) {
    return { period: 'morning', label: 'morning', isLateNight: false, formattedTime };
  }
  if (hour >= 12 && hour < 17) {
    return { period: 'afternoon', label: 'afternoon', isLateNight: false, formattedTime };
  }
  if (hour >= 17 && hour < 21) {
    return { period: 'evening', label: 'evening', isLateNight: false, formattedTime };
  }
  return {
    period: 'night',
    label: hour < 5 ? 'late night' : 'night',
    isLateNight: hour < 5,
    formattedTime
  };
}

/**
 * Builds a warm greeting response that checks the actual local time
 * for time-based greetings and adds a short joke when mismatched.
 */
function buildTimeAwareGreetingText(greetingMatch, now = new Date()) {
  const salutation = greetingMatch?.reply || 'Hello';
  const emoji = greetingMatch?.emoji || '👋';
  const greetedPeriod = greetingMatch?.timePeriod;

  if (greetedPeriod) {
    const actual = getTimeOfDayInfo(now);

    if (greetedPeriod !== actual.period) {
      const { label, isLateNight, formattedTime } = actual;
      const jokes = {
        morning: {
          afternoon: `Though at ${formattedTime}, the morning coffee shift has already clocked out! ☕😄 It's actually **afternoon** right now.`,
          evening: `Though at ${formattedTime}, your internal clock might still be chasing yesterday's sunrise! 🕰️😄 It's actually **evening** right now.`,
          night: isLateNight
            ? `Though at ${formattedTime}, even the sun is still hitting the snooze button! 😂 It's actually **late night** right now — sleep well or keep coding!`
            : `Though at ${formattedTime}, the sun already clocked out for the day! 😄 It's actually **night** right now.`
        },
        afternoon: {
          morning: `Though at ${formattedTime}, we haven't even made it to noon yet — skipping straight to lunch already? 😄 It's actually **morning** right now.`,
          evening: `Though at ${formattedTime}, the afternoon just handed the shift over to the evening breeze! 🌆😄 It's actually **evening** right now.`,
          night: `Though at ${formattedTime}, the only thing "afternoon" right now is our sleep schedule! 🌙😄 It's actually **${label}** right now.`
        },
        evening: {
          morning: `Though at ${formattedTime}, the day just booted up — no rushing to the finish line yet! ☀️😄 It's actually **morning** right now.`,
          afternoon: `Though at ${formattedTime}, the sun is still wide awake — eager for the workday to wrap up? 🌤️😄 It's actually **afternoon** right now.`,
          night: `Though at ${formattedTime}, the evening already packed up and called it a night! 🌙😄 It's actually **${label}** right now.`
        },
        night: {
          morning: `Though at ${formattedTime}, calling it night already sounds like a very tempting nap plan! 😴☀️ It's actually **morning** right now.`,
          afternoon: `Though at ${formattedTime}, the sun is high in the sky — trying to fast-forward past the workday? 🌤️😄 It's actually **afternoon** right now.`,
          evening: `Though at ${formattedTime}, the night shift hasn't quite clocked in yet! 🌆😄 It's actually **evening** right now.`
        }
      };

      const jokeLine = jokes[greetedPeriod]?.[actual.period];
      if (jokeLine) {
        return `${salutation}! ${emoji} ${jokeLine}\n\nI'm **MAX** — feel free to ask about Tinu's **MERN projects**, **technical skills**, **work experience**, or **contact info**!`;
      }
    }
  }

  return `${salutation}! ${emoji} I'm **MAX**, Tinu Sunny's standalone portfolio assistant.\n\nI can help you explore his **MERN stack projects**, **technical skills**, **work experience**, **tech journal**, or **contact info**.\n\nWhat would you like to discover first?`;
}

const LANGUAGE_INTROS = {
  ml: 'തീർച്ചയായും! ഇതാ വിവരങ്ങൾ:',
  hi: 'बिल्कुल! यहाँ जानकारी है:',
  ta: 'நிச்சயமாக! விவரங்கள் இதோ:',
  ar: 'بكل سرور! إليك التفاصيل:',
  es: '¡Claro! Aquí tienes los detalles:',
  fr: 'Bien sûr ! Voici les détails :',
  de: 'Gerne! Hier sind die Details:',
  pt: 'Claro! Aqui estão os detalhes:',
  zh: '当然！以下是详细信息：',
  ja: 'もちろん！詳細はこちらです：',
  ko: '물론이죠! 자세한 내용은 다음과 같습니다:'
};

const MULTILINGUAL_INTENT_RULES = [
  {
    intent: 'about',
    byLang: {
      ml: ['ടിനുവിനെക്കുറിച്ച്', 'ആരാണ് ടിനു', 'ടിനു ഇപ്പോൾ എന്താണ് ചെയ്യുന്നത്', 'tinuvine kurichu', 'tinu ine kurichu', 'tinu aaranu', 'tinu aranu', 'tinu ippol enthanu cheyyunnath', 'parichayappedu'],
      hi: ['टिनू कौन है', 'टिनू के बारे में', 'टिनू अभी क्या कर रहा है', 'tinu kaun hai', 'tinu ke bare mein', 'tinu ke baare me', 'tinu abhi kya kar raha hai', 'apne baare mein', 'parichay'],
      ta: ['டினு யார்', 'டினுவை பற்றி', 'tinu yaar'],
      ar: ['من هو تينو', 'عن تينو', 'ماذا يفعل تينو', 'عرفني بنفسك'],
      es: ['quien es tinu', 'sobre tinu', 'acerca de tinu', 'que esta haciendo tinu', 'que hace tinu', 'presentate'],
      fr: ['qui est tinu', 'a propos de tinu', 'que fait tinu', 'presente toi'],
      de: ['wer ist tinu', 'uber tinu', 'was macht tinu'],
      pt: ['quem e tinu', 'sobre o tinu', 'o que tinu faz'],
      zh: ['谁是tinu', '关于tinu', 'tinu现在做什么', '介绍一下'],
      ja: ['tinuについて', 'tinuとは', 'tinuは何をしていますか'],
      ko: ['티누 소개', '티누가 누구', '티누는 지금 무엇을 하나요']
    }
  },
  {
    intent: 'capabilities',
    byLang: {
      ml: ['എന്തൊക്കെ ചെയ്യാൻ കഴിയും', 'enthellam cheyyan kazhiyum', 'website undakkan kazhiyumo', 'app undakkan kazhiyumo'],
      hi: ['क्या बना सकते हैं', 'kya bana sakta hai', 'website bana sakta hai'],
      ar: ['ماذا يستطيع أن يبني', 'هل يستطيع بناء موقع'],
      es: ['que puede construir', 'puede hacer una web', 'que sabe hacer'],
      fr: ['que peut il construire', 'peut il creer un site'],
      de: ['was kann er bauen'],
      pt: ['o que ele pode construir']
    }
  },
  {
    intent: 'skills_frontend',
    byLang: {
      ml: ['ഫ്രണ്ട്എൻഡ്'],
      hi: ['फ्रंटएंड'],
      ar: ['الواجهة الأمامية'],
      es: ['desarrollo frontend']
    }
  },
  {
    intent: 'skills_backend',
    byLang: {
      ml: ['ബാക്ക്എൻഡ്'],
      hi: ['बैकएंड'],
      ar: ['الخلفية'],
      es: ['desarrollo backend']
    }
  },
  {
    intent: 'skills_database',
    byLang: {
      ml: ['ഡാറ്റാബേസ്'],
      hi: ['डेटाबेस'],
      ar: ['قواعد البيانات'],
      es: ['bases de datos', 'base de datos'],
      fr: ['base de donnees', 'bases de donnees'],
      de: ['datenbank', 'datenbanken'],
      pt: ['banco de dados'],
      zh: ['数据库'],
      ja: ['データベース'],
      ko: ['데이터베이스']
    }
  },
  {
    intent: 'skills_tools',
    byLang: {
      ml: ['ടൂളുകൾ'],
      hi: ['टूल्स'],
      ar: ['أدوات'],
      es: ['herramientas'],
      fr: ['outils'],
      de: ['werkzeuge'],
      pt: ['ferramentas']
    }
  },
  {
    intent: 'skills_overview',
    byLang: {
      ml: ['സാങ്കേതികവിദ്യകൾ', 'സ്കിൽസ്', 'കഴിവുകൾ', 'kazhivukal', 'technologies enthellam', 'enthellam ariyam'],
      hi: ['कौशल', 'स्किल्स', 'तकनीक', 'kaunsi technology', 'kya aata hai'],
      ta: ['திறன்கள்', 'தொழில்நுட்பம்'],
      ar: ['مهارات', 'المهارات', 'التقنيات'],
      es: ['habilidades', 'tecnologias', 'lenguajes'],
      fr: ['competences', 'quelles technologies', 'technologie'],
      de: ['fahigkeiten', 'kenntnisse', 'technologien'],
      pt: ['habilidades', 'tecnologias'],
      zh: ['技能', '技术栈'],
      ja: ['スキル', '技術'],
      ko: ['기술', '스택']
    }
  },
  {
    intent: 'projects_overview',
    byLang: {
      ml: ['പ്രോജക്ടുകൾ', 'പ്രൊജക്ടുകൾ', 'projectukal', 'projectugal', 'enthellam project'],
      hi: ['प्रोजेक्ट्स', 'प्रोजेक्ट', 'परियोजनाएं', 'kya banaya hai'],
      ta: ['திட்டங்கள்'],
      ar: ['مشاريع', 'المشاريع', 'أعماله'],
      es: ['proyectos', 'portafolio'],
      fr: ['projets'],
      de: ['projekte'],
      pt: ['projetos'],
      zh: ['项目', '作品集'],
      ja: ['プロジェクト'],
      ko: ['프로젝트']
    }
  },
  {
    intent: 'experience',
    byLang: {
      ml: ['ജോലി', 'അനുഭവം', 'ഇന്റേൺഷിപ്പ്', 'joliyum anubhavavum', 'anubhavam', 'evide work'],
      hi: ['अनुभव', 'काम', 'इंटर्नशिप', 'नौकरी', 'anubhav', 'kahan kaam kiya'],
      ta: ['அனுபவம்', 'வேலை'],
      ar: ['الخبرة', 'خبرة العمل', 'التدريب'],
      es: ['experiencia', 'experiencia laboral', 'practicas', 'donde ha trabajado'],
      fr: ['expérience', 'experience professionnelle', 'son experience', 'parcours', 'son stage', 'ses stages'],
      de: ['berufserfahrung', 'erfahrung', 'praktikum'],
      pt: ['experiência', 'experiencia profissional', 'estagio'],
      zh: ['工作经验', '经历'],
      ja: ['職歴', '経験'],
      ko: ['경력', '인턴']
    }
  },
  {
    intent: 'education',
    byLang: {
      ml: ['വിദ്യാഭ്യാസം', 'പഠനം', 'ഡിഗ്രി', 'padanam', 'vidyabhyasam', 'evide padichu'],
      hi: ['शिक्षा', 'डिग्री', 'पढ़ाई', 'padhai', 'kahan se padha'],
      ta: ['கல்வி', 'பட்டம்'],
      ar: ['التعليم', 'الدراسة'],
      es: ['educacion', 'estudios', 'universidad', 'donde estudio'],
      fr: ['sa formation', 'etudes', 'diplome'],
      de: ['ausbildung', 'studium', 'abschluss'],
      pt: ['educacao', 'formacao'],
      zh: ['学历', '教育'],
      ja: ['学歴'],
      ko: ['학력']
    }
  },
  {
    intent: 'certifications',
    byLang: {
      ml: ['സർട്ടിഫിക്കറ്റുകൾ'],
      hi: ['प्रमाणपत्र', 'सर्टिफिकेट'],
      ta: ['சான்றிதழ்கள்'],
      ar: ['الشهادات'],
      es: ['certificaciones', 'certificados'],
      fr: ['certificats'],
      de: ['zertifikate'],
      pt: ['certificacoes'],
      zh: ['证书'],
      ja: ['資格'],
      ko: ['자격증']
    }
  },
  {
    intent: 'learning_lab',
    byLang: {
      ml: ['ലേണിംഗ് ലാബ്'],
      hi: ['लर्निंग लैब'],
      ar: ['مختبر التعلم'],
      es: ['laboratorio de aprendizaje']
    }
  },
  {
    intent: 'blog',
    byLang: {
      ml: ['ബ്ലോഗ്', 'ലേഖനങ്ങൾ'],
      hi: ['ब्लॉग', 'लेख'],
      ar: ['المدونة', 'مقالات'],
      es: ['articulos'],
      fr: ['ses articles'],
      de: ['artikel'],
      pt: ['artigos'],
      zh: ['博客'],
      ja: ['記事'],
      ko: ['블로그']
    }
  },
  {
    intent: 'resume',
    byLang: {
      ml: ['റെസ്യൂമെ', 'ബയോഡാറ്റ', 'biodata'],
      hi: ['रिज्यूमे', 'बायोडाटा'],
      ta: ['ரெஸ்யூம்'],
      ar: ['السيرة الذاتية'],
      es: ['su curriculum', 'ver curriculum', 'hoja de vida'],
      de: ['lebenslauf'],
      pt: ['curriculo'],
      zh: ['简历'],
      ja: ['履歴書'],
      ko: ['이력서']
    }
  },
  {
    intent: 'contact',
    byLang: {
      ml: ['ബന്ധപ്പെടാൻ', 'ഇമെയിൽ', 'ഫോൺ', 'bandhappadan', 'vilikkan', 'contact cheyyan'],
      hi: ['संपर्क', 'ईमेल', 'फोन', 'sampark', 'contact kaise kare'],
      ta: ['தொடர்பு', 'மின்னஞ்சல்'],
      ar: ['تواصل', 'التواصل', 'البريد الإلكتروني'],
      es: ['contacto', 'contactar', 'correo'],
      fr: ['contacter', 'coordonnees', 'courriel'],
      de: ['kontakt', 'kontaktieren'],
      pt: ['contato', 'entrar em contato'],
      zh: ['联系', '联系方式'],
      ja: ['連絡先', 'お問い合わせ'],
      ko: ['연락처']
    }
  },
  {
    intent: 'availability',
    byLang: {
      ml: ['ജോലിക്ക് ലഭ്യമാണോ', 'hire cheyyan pattuo', 'available aano'],
      hi: ['काम के लिए उपलब्ध', 'hire kar sakte hai'],
      ta: ['வேலைக்கு தயாரா'],
      ar: ['متاح للعمل', 'توظيف'],
      es: ['disponible', 'contratar'],
      fr: ['disponible', 'embaucher'],
      de: ['verfugbar', 'einstellen'],
      pt: ['disponivel', 'contratar'],
      zh: ['求职', '可以雇用'],
      ja: ['採用'],
      ko: ['채용']
    }
  },
  {
    intent: 'help',
    byLang: {
      ml: ['സഹായം', 'sahayam'],
      hi: ['मदद', 'सहायता', 'madad'],
      ta: ['உதவி'],
      ar: ['مساعدة'],
      es: ['ayuda'],
      fr: ['aide'],
      de: ['hilfe'],
      pt: ['ajuda'],
      zh: ['帮助'],
      ja: ['ヘルプ'],
      ko: ['도움말']
    }
  }
];

/**
 * Detects script language from non-Latin Unicode ranges when present.
 */
function detectScriptLanguage(text) {
  if (/[\u0D00-\u0D7F]/.test(text)) return 'ml';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';
  if (/[\u0600-\u06FF]/.test(text)) return 'ar';
  if (/[\u3040-\u30FF]/.test(text)) return 'ja';
  if (/[\uAC00-\uD7AF]/.test(text)) return 'ko';
  if (/[\u4E00-\u9FFF]/.test(text)) return 'zh';
  return null;
}

/**
 * Checks whether a Latin or non-Latin term matches normalized query text.
 */
function matchesMultilingualTerm(asciiNorm, rawNorm, term) {
  const isAscii = /^[\x20-\x7F]+$/.test(term);
  if (isAscii) {
    return hasWord(asciiNorm, term) || new RegExp(`(^|\\s)${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s|$)`).test(asciiNorm);
  }
  return rawNorm.includes(term.toLowerCase());
}

/**
 * Scores multilingual portfolio queries and returns the detected language code if any.
 */
function scoreMultilingualIntents(normalized, addScore) {
  const asciiNorm = stripDiacritics(normalized);
  let detectedLang = detectScriptLanguage(normalized);

  for (const rule of MULTILINGUAL_INTENT_RULES) {
    for (const [lang, terms] of Object.entries(rule.byLang)) {
      for (const term of terms) {
        if (matchesMultilingualTerm(asciiNorm, normalized, term)) {
          addScore(rule.intent, 88);
          if (!detectedLang) {
            detectedLang = lang;
          }
          break;
        }
      }
    }
  }

  return detectedLang;
}

/**
 * Prepends a concise localized intro line when a non-English language was detected.
 */
function withLanguageIntro(response, lang) {
  if (!lang || !LANGUAGE_INTROS[lang] || !response?.text) {
    return response;
  }
  return {
    ...response,
    text: `${LANGUAGE_INTROS[lang]}\n\n${response.text}`
  };
}

/**
 * Minimum confidence score required to trigger an intent.
 */
const CONFIDENCE_THRESHOLD = 35;

/**
 * Computes confidence scores for each intent candidate.
 */
function scoreIntents(normalized) {
  const scores = {};

  const addScore = (intent, points) => {
    scores[intent] = (scores[intent] || 0) + points;
  };

  // 0. MULTILINGUAL PORTFOLIO QUERIES
  const detectedLang = scoreMultilingualIntents(normalized, addScore);

  // 1. GREETING (supports elongated spellings & multilingual greetings)
  const greetingMatch = matchGreeting(normalized);
  if (greetingMatch) {
    addScore('greeting', greetingMatch.score);
  }

  // 2. CAPABILITIES & SUITABILITY / WHAT CAN TINU BUILD
  const capabilityPhrases = [
    'what kind of applications can tinu build',
    'what can he build',
    'what can tinu build',
    'what kind of apps can he make',
    'what can he help my company develop',
    'what can he help develop',
    'what can he do',
    'what are his capabilities',
    'what is he capable of building',
    'is tinu good at building web applications',
    'is he good at building web applications',
    'is tinu good at web development',
    'is he good at web development',
    'can tinu build a fullstack application',
    'can tinu build a full stack application',
    'can he build a fullstack application',
    'can he build a full stack application',
    'can tinu build fullstack applications',
    'can tinu build full stack applications',
    'is he capable of developing websites',
    'is tinu capable of developing websites',
    'is he capable of developing web apps',
    'is tinu capable of developing web apps',
    'would tinu be suitable for a web development project',
    'would he be suitable for a web development project',
    'would tinu be suitable for',
    'would he be suitable for',
    'is tinu suitable for a web development project',
    'is he suitable for a web development project',
    'is tinu suitable for',
    'is he suitable for',
    'can he build frontend and backend systems',
    'can tinu build frontend and backend systems',
    'can he build frontend and backend',
    'can tinu build frontend and backend',
    'can he handle frontend and backend',
    'can tinu handle frontend and backend',
    'looking for a developer what can he do',
    'i am looking for a developer what can he do',
    'can he build an ecommerce',
    'can he build e-commerce',
    'can he build website',
    'can he build web app',
    'can he build a fullstack web app',
    'can he build a full stack web app'
  ];
  for (const phrase of capabilityPhrases) {
    if (hasPhrase(normalized, phrase)) addScore('capabilities', 95);
  }

  // Dynamic suitability & capability pattern matches
  if (
    (hasPhrase(normalized, 'is tinu') || hasPhrase(normalized, 'is he') || hasPhrase(normalized, 'would tinu') || hasPhrase(normalized, 'would he')) &&
    (hasPhrase(normalized, 'good at') || hasPhrase(normalized, 'capable of') || hasPhrase(normalized, 'suitable for') || hasPhrase(normalized, 'a good fit')) &&
    (hasWord(normalized, 'web') || hasWord(normalized, 'websites') || hasWord(normalized, 'development') || hasWord(normalized, 'applications') || hasWord(normalized, 'project') || hasWord(normalized, 'software') || hasWord(normalized, 'apps'))
  ) {
    addScore('capabilities', 95);
  }

  if (
    (hasPhrase(normalized, 'can tinu') || hasPhrase(normalized, 'can he')) &&
    (hasWord(normalized, 'build') || hasWord(normalized, 'develop') || hasWord(normalized, 'create') || hasWord(normalized, 'handle')) &&
    (hasWord(normalized, 'fullstack') || hasPhrase(normalized, 'full stack') || hasPhrase(normalized, 'frontend and backend') || hasWord(normalized, 'website') || hasWord(normalized, 'websites') || hasWord(normalized, 'web') || hasWord(normalized, 'applications') || hasWord(normalized, 'systems'))
  ) {
    addScore('capabilities', 95);
  }

  if (hasWord(normalized, 'build') && (hasWord(normalized, 'what') || hasWord(normalized, 'can')) && (hasWord(normalized, 'he') || hasWord(normalized, 'tinu'))) {
    addScore('capabilities', 75);
  }

  // 3. ABOUT / BIO / CURRENT STATUS / PROFESSIONAL BACKGROUND
  // MUST NOT match bare "about" inside other sentences (e.g. "tell me about his databases")
  const aboutExact = [
    'who is tinu',
    'who is tinu sunny',
    'tell me about tinu',
    'tell me about yourself',
    'introduce yourself',
    'who are you',
    'background of tinu',
    'who is this developer',
    'give me an overview of tinu',
    'tell me about his background',
    'professional background',
    'professional status',
    'current employment',
    'what is tinu doing',
    'what is he doing',
    'what does tinu do',
    'what does he do',
    'what is his current status',
    'what is his current job',
    'what is tinus current job',
    'what is tinu s current job',
    'what is his job',
    'what is his profession',
    'current status',
    'career status',
    'tell me about his career',
    'is tinu working',
    'is he working',
    'is tinu currently working',
    'is he currently working',
    'is he employed'
  ];
  if (normalized === 'about' || normalized === 'about me' || normalized === 'about tinu' || normalized === 'career' || normalized === 'status') {
    addScore('about', 95);
  } else {
    for (const phrase of aboutExact) {
      if (hasPhrase(normalized, phrase)) addScore('about', 95);
    }
  }

  // 4. FRONTEND SKILLS
  const frontendKeywords = ['react', 'tailwind', 'framer motion', 'material ui', 'css', 'html', 'frontend', 'ui', 'interface engineering'];
  let frontendMatched = false;
  for (const kw of frontendKeywords) {
    if (hasWord(normalized, kw)) {
      addScore('skills_frontend', 80);
      frontendMatched = true;
    }
  }
  if (hasPhrase(normalized, 'frontend skills') || hasPhrase(normalized, 'frontend engineering') || hasPhrase(normalized, 'react skills')) {
    addScore('skills_frontend', 95);
    frontendMatched = true;
  }

  // 5. BACKEND SKILLS
  const backendKeywords = ['node', 'express', 'rest api', 'jwt', 'authentication', 'backend', 'server', 'endpoints', 'middleware', 'server side'];
  let backendMatched = false;
  for (const kw of backendKeywords) {
    if (hasWord(normalized, kw) || hasPhrase(normalized, kw)) {
      addScore('skills_backend', 85);
      backendMatched = true;
    }
  }
  if (hasPhrase(normalized, 'backend skills') || hasPhrase(normalized, 'backend architecture') || hasPhrase(normalized, 'api design')) {
    addScore('skills_backend', 95);
    backendMatched = true;
  }

  // 6. DATABASE SKILLS
  const dbKeywords = ['database', 'databases', 'mongodb', 'mongoose', 'sql', 'postgresql', 'mysql', 'nosql', 'schemas', 'aggregation'];
  let dbMatched = false;
  for (const kw of dbKeywords) {
    if (hasWord(normalized, kw)) {
      addScore('skills_database', 85);
      dbMatched = true;
    }
  }
  if (hasPhrase(normalized, 'database management') || hasPhrase(normalized, 'database skills') || hasPhrase(normalized, 'what database does he know') || hasPhrase(normalized, 'his databases')) {
    addScore('skills_database', 95);
    dbMatched = true;
  }

  // 7. TOOLS & DEVELOPMENT
  const toolKeywords = ['git', 'github', 'vite', 'postman', 'vscode', 'vs code', 'npm', 'bundler', 'tools', 'workflow'];
  let toolsMatched = false;
  for (const kw of toolKeywords) {
    if (hasWord(normalized, kw)) {
      addScore('skills_tools', 75);
      toolsMatched = true;
    }
  }
  if (hasPhrase(normalized, 'development tools') || hasPhrase(normalized, 'tools he use') || hasPhrase(normalized, 'tool stack') || hasPhrase(normalized, 'tools and workflow')) {
    addScore('skills_tools', 95);
    toolsMatched = true;
  }

  // 8. GENERAL SKILLS / TECH STACK
  // Only score high if no specific sub-domain (frontend, backend, database, tools) was targeted
  const isSpecificSkill = frontendMatched || backendMatched || dbMatched || toolsMatched;
  if (!isSpecificSkill) {
    const stackPhrases = ['technologies', 'tech stack', 'what technologies', 'what stack', 'skills', 'languages', 'mern stack', 'technical skills', 'programming languages'];
    for (const phrase of stackPhrases) {
      if (hasPhrase(normalized, phrase)) addScore('skills_overview', 75);
    }
    if (hasWord(normalized, 'skills')) {
      addScore('skills_overview', 65);
    }
  }

  // 9. GENERAL PROJECTS OVERVIEW
  const projectPhrases = ['projects', 'portfolio work', 'showcase', 'applications', 'what has he built', 'what have you built', 'list projects', 'explore his projects', 'tell me about the projects', 'projects he has worked on'];
  for (const phrase of projectPhrases) {
    if (hasPhrase(normalized, phrase)) addScore('projects_overview', 80);
  }
  if (hasWord(normalized, 'projects') || hasWord(normalized, 'portfolio') || (hasWord(normalized, 'applications') && !hasWord(normalized, 'build'))) {
    addScore('projects_overview', 60);
  }

  // 10. WORK EXPERIENCE & INTERNSHIP
  // Avoid capturing "experience with React/Node" as career experience
  const hasTechExperienceInquiry = hasWord(normalized, 'react') || hasWord(normalized, 'node') || hasWord(normalized, 'express') || hasWord(normalized, 'mongodb');
  if (!hasTechExperienceInquiry) {
    const experiencePhrases = [
      'work experience',
      'internship',
      'intern',
      'skyniche',
      'skyniche technologies',
      'luminar',
      'luminar technologies',
      'luminar technolab',
      'lumina',
      'be practical',
      'be practical tech solutions',
      'employment',
      'career history',
      'where has he worked',
      'where is he working',
      'where is tinu working',
      'current role',
      'current job',
      'industry experience',
      'past roles'
    ];
    for (const phrase of experiencePhrases) {
      if (hasPhrase(normalized, phrase)) addScore('experience', 85);
    }
    if ((hasWord(normalized, 'experience') || hasWord(normalized, 'internship') || hasWord(normalized, 'skyniche') || hasWord(normalized, 'luminar') || hasWord(normalized, 'lumina')) && !hasWord(normalized, 'available')) {
      addScore('experience', 70);
    }
  }

  // 11. EDUCATION & ACADEMICS
  const educationPhrases = ['education', 'degree', 'college', 'university', 'university of kerala', 'bsc', 'graduation', 'academic background', 'where did he study', 'where did he graduate'];
  for (const phrase of educationPhrases) {
    if (hasPhrase(normalized, phrase)) addScore('education', 85);
  }
  if (hasWord(normalized, 'degree') || hasWord(normalized, 'college') || hasWord(normalized, 'university') || hasWord(normalized, 'graduated')) {
    addScore('education', 70);
  }

  // 12. CERTIFICATIONS & ACHIEVEMENTS
  const certPhrases = ['certifications', 'certificates', 'achievements', 'credentials', 'hackathons', 'coursera', 'meta certificate'];
  for (const phrase of certPhrases) {
    if (hasPhrase(normalized, phrase)) addScore('certifications', 85);
  }
  if (hasWord(normalized, 'certifications') || hasWord(normalized, 'certificates') || hasWord(normalized, 'credentials')) {
    addScore('certifications', 70);
  }

  // 13. LEARNING LAB & RESEARCH
  const labPhrases = ['learning lab', 'what is he learning', 'active experiments', 'research and development', 'r&d', 'future goals', 'next goal', 'experiments'];
  for (const phrase of labPhrases) {
    if (hasPhrase(normalized, phrase)) addScore('learning_lab', 85);
  }
  if (hasWord(normalized, 'lab') || hasPhrase(normalized, 'learning lab')) {
    addScore('learning_lab', 75);
  }

  // 14. RESUME / CV
  const resumePhrases = ['resume', 'cv', 'curriculum vitae', 'download resume', 'show resume', 'see resume', 'get cv', 'his cv'];
  for (const phrase of resumePhrases) {
    if (hasPhrase(normalized, phrase)) addScore('resume', 90);
  }
  if (hasWord(normalized, 'resume') || hasWord(normalized, 'cv')) {
    addScore('resume', 75);
  }

  // 15. CONTACT & SOCIALS
  const contactPhrases = ['contact', 'email', 'phone', 'get in touch', 'reach out', 'how to reach', 'socials', 'linkedin', 'github profile', 'send message', 'send him a message', 'send a message'];
  for (const phrase of contactPhrases) {
    if (hasPhrase(normalized, phrase)) addScore('contact', 85);
  }
  if (hasWord(normalized, 'contact') || hasWord(normalized, 'email') || (hasWord(normalized, 'message') && !hasWord(normalized, 'build'))) {
    addScore('contact', 70);
  }

  // 16. AVAILABILITY & COLLABORATION
  const hirePhrases = [
    'hire',
    'hiring',
    'available for work',
    'availability',
    'open to work',
    'can i hire him',
    'freelance work',
    'full time role',
    'full time work',
    'open to full time',
    'available for employment',
    'hire him',
    'available',
    'collaborate',
    'collaboration'
  ];
  for (const phrase of hirePhrases) {
    if (hasPhrase(normalized, phrase)) addScore('availability', 85);
  }
  if (hasWord(normalized, 'hire') || hasWord(normalized, 'available') || hasWord(normalized, 'availability') || hasWord(normalized, 'collaborate') || hasWord(normalized, 'collaboration')) {
    addScore('availability', 75);
  }

  // 16B. DIPLOMATIC CAREER / JOB-CHANGE INQUIRIES
  const careerChangePhrases = [
    'switch companies',
    'switch company',
    'switch jobs',
    'switch job',
    'switch roles',
    'change companies',
    'change company',
    'change jobs',
    'change job',
    'leave his job',
    'leave his current job',
    'leave his role',
    'leave his current role',
    'leave skyniche',
    'leaving skyniche',
    'quit his job',
    'quitting',
    'resign',
    'looking for a new job',
    'looking to switch',
    'looking to change',
    'planning to leave',
    'planning to switch',
    'planning to change',
    'job change'
  ];
  for (const phrase of careerChangePhrases) {
    if (hasPhrase(normalized, phrase)) addScore('career_change', 200);
  }
  if (
    (hasWord(normalized, 'leave') ||
      hasWord(normalized, 'leaving') ||
      hasWord(normalized, 'switch') ||
      hasWord(normalized, 'change') ||
      hasWord(normalized, 'quit') ||
      hasWord(normalized, 'quitting')) &&
    (hasWord(normalized, 'company') ||
      hasWord(normalized, 'companies') ||
      hasWord(normalized, 'job') ||
      hasWord(normalized, 'jobs') ||
      hasWord(normalized, 'role') ||
      hasWord(normalized, 'skyniche'))
  ) {
    addScore('career_change', 200);
  }

  // 17. BLOG / TECH JOURNAL
  const blogPhrases = [
    'tech journal',
    'technologies journal',
    'blog',
    'articles',
    'posts',
    'what does he write',
    'writes about',
    'write about',
    'technical writing'
  ];
  for (const phrase of blogPhrases) {
    if (hasPhrase(normalized, phrase)) addScore('blog', 90);
  }
  if (
    hasWord(normalized, 'blog') ||
    hasWord(normalized, 'articles') ||
    hasWord(normalized, 'journal') ||
    ((hasWord(normalized, 'write') || hasWord(normalized, 'writes')) &&
      (hasWord(normalized, 'he') || hasWord(normalized, 'tinu') || hasWord(normalized, 'topics')))
  ) {
    addScore('blog', 80);
  }

  // 18. HELP & COMMANDS
  if (['help', 'commands', 'what can you do', 'options', 'how to use', 'help me'].some(w => normalized === w || hasPhrase(normalized, w))) {
    addScore('help', 85);
  }

  return { scores, detectedLang };
}

/**
 * Handles follow-up questions targeting the context's most recently discussed project.
 */
function handleProjectFollowup(normalized, project) {
  if (!project) return null;
  const asciiNorm = stripDiacritics(normalized);

  // Question about the project's database
  if (
    hasWord(asciiNorm, 'database') ||
    hasWord(asciiNorm, 'db') ||
    hasWord(asciiNorm, 'storage') ||
    hasWord(asciiNorm, 'mongodb') ||
    hasPhrase(asciiNorm, 'base de datos') ||
    hasPhrase(asciiNorm, 'base de donnees') ||
    hasPhrase(asciiNorm, 'banco de dados') ||
    hasWord(asciiNorm, 'datenbank') ||
    /(डेटाबेस|ഡാറ്റാബേസ്|قواعد البيانات|数据库|データベース|데이터베이스)/.test(normalized)
  ) {
    const dbTechs = project.technologies.filter(t => /mongo|sql|db|store/i.test(t));
    const dbName = dbTechs.length > 0 ? dbTechs.join(', ') : 'MongoDB';
    return {
      text: `### ${project.title} — Database Architecture\n\n**${project.title}** uses **${dbName}**.\n\n${
        project.id === 'smart-salary-tracker'
          ? 'MongoDB was leveraged with optimized aggregation pipelines for categorizing recurring transactions and calculating monthly savings analytics.'
          : project.id === 'snaphunt'
          ? 'MongoDB securely stores indexed facial embeddings, photo metadata, and user access records with high-speed query indexing.'
          : `${project.title} uses ${dbName} for schema validation and scalable persistence.`
      }`,
      actions: [
        { type: 'view_project', label: `Open "${project.title}" Details`, projectId: project.id },
        { type: 'navigate', label: 'View Database Skills', target: 'skills' }
      ],
      followUps: [
        `What other technologies did he use for ${project.title}?`,
        `What was Tinu's contribution on it?`,
        "What other projects has he built?"
      ]
    };
  }

  // Question about technologies or stack of that project
  if (
    hasWord(asciiNorm, 'technologies') ||
    hasWord(asciiNorm, 'tech') ||
    hasWord(asciiNorm, 'stack') ||
    hasWord(asciiNorm, 'tools') ||
    hasWord(asciiNorm, 'tecnologias') ||
    hasWord(asciiNorm, 'technologien') ||
    /(तकनीक|സാങ്കേതികവിദ്യകൾ|التقنيات|技术|技術|기술)/.test(normalized)
  ) {
    return {
      text: `### ${project.title} — Technology Stack\n\n**${project.title}** was built with:\n\n${project.technologies.map(t => `• **${t}**`).join('\n')}\n\n**Category:** ${project.category} • **Key Metric:** ${project.metrics}`,
      actions: [
        { type: 'view_project', label: `View "${project.title}" Modal`, projectId: project.id },
        { type: 'navigate', label: 'View All Projects', target: 'projects' }
      ],
      followUps: [
        `What problem does ${project.title} solve?`,
        `Who worked on it?`,
        "Tell me about his other projects"
      ]
    };
  }

  // Question about who worked on it / Tinu's role / contribution
  if (hasWord(normalized, 'who') || hasWord(normalized, 'role') || hasWord(normalized, 'contribution') || hasWord(normalized, 'contribute') || hasWord(normalized, 'worked')) {
    return {
      text: `### Tinu's Contributions to ${project.title}\n\nAs the full-stack developer on **${project.title}**, Tinu's key engineering deliverables included:\n\n${project.contribution.map(c => `• ${c}`).join('\n')}`,
      actions: [
        { type: 'view_project', label: `Open "${project.title}" Specifications`, projectId: project.id }
      ],
      followUps: [
        `What technologies did he use for ${project.title}?`,
        `What database does it use?`,
        "Explore his other projects"
      ]
    };
  }

  // Question about "what else can it do" / "tell me more" / problem & solution
  if (
    hasPhrase(asciiNorm, 'tell me more') ||
    hasPhrase(asciiNorm, 'what else') ||
    hasWord(asciiNorm, 'problem') ||
    hasWord(asciiNorm, 'solution') ||
    hasWord(asciiNorm, 'metrics') ||
    hasPhrase(asciiNorm, 'mas detalles') ||
    hasPhrase(asciiNorm, 'plus de details') ||
    /(अधिक जानकारी|കൂടുതൽ വിവരങ്ങൾ|مزيد من التفاصيل|更多详情|詳細|자세히)/.test(normalized)
  ) {
    return {
      text: `### Deep Dive: ${project.title}\n\n**The Problem:**\n${project.problem}\n\n**The Solution:**\n${project.solution}\n\n**Demonstrated Impact:**\n${project.metrics}\n\n**Stack:** ${project.technologies.join(', ')}`,
      actions: [
        { type: 'view_project', label: `Inspect Full "${project.title}" Modal`, projectId: project.id },
        { type: 'navigate', label: 'Scroll to Projects Gallery', target: 'projects' }
      ],
      followUps: [
        `What database does it use?`,
        `What was Tinu's role on it?`,
        "Show me his other projects"
      ]
    };
  }

  // "What other projects has he done" / "other work"
  if (
    hasWord(asciiNorm, 'other') ||
    hasWord(asciiNorm, 'another') ||
    hasWord(asciiNorm, 'else') ||
    hasWord(asciiNorm, 'otros') ||
    hasWord(asciiNorm, 'autres') ||
    hasWord(asciiNorm, 'andere') ||
    hasWord(asciiNorm, 'outros') ||
    /(अन्य प्रोजेक्ट|മറ്റ് പ്രോജക്ടുകൾ|مشاريع أخرى|其他项目|他のプロジェクト|다른 프로젝트)/.test(normalized)
  ) {
    const otherProjects = aiKnowledge.projects.filter(p => p.id !== project.id);
    return {
      text: `### Other Featured Projects by Tinu\n\nIn addition to **${project.title}**, Tinu has developed:\n\n${otherProjects.map(p => `• **${p.title}** (${p.category}) — *${p.tagline}*`).join('\n')}`,
      actions: [
        { type: 'navigate', label: 'View All Projects in Gallery', target: 'projects' }
      ],
      followUps: otherProjects.slice(0, 3).map(p => `Tell me about ${p.title}`)
    };
  }

  return null;
}

/**
 * Main evaluation function:
 * Accepts userQuery string and optional conversation context object.
 * Returns structured assistant response, updated context, and detected intent.
 */
export function generateAIResponse(userQuery, context = {}, now = new Date()) {
  const normalized = normalizeText(userQuery);

  // Initialize updated context
  const newContext = {
    lastIntent: context?.lastIntent || null,
    lastMatchedProjectId: context?.lastMatchedProjectId || null,
    lastTopic: context?.lastTopic || null,
    turnCount: (context?.turnCount || 0) + 1
  };

  // Handle empty input
  if (!normalized) {
    return {
      text: "Please enter a question or choose from the suggested prompts below to explore Tinu's portfolio.",
      actions: [],
      followUps: [
        "Tell me about Tinu",
        "Explore his projects",
        "What technologies does he use?",
        "How can I contact him?"
      ],
      context: newContext,
      intent: 'empty',
      confidence: 1.0
    };
  }

  const scriptLang = detectScriptLanguage(normalized);

  // 1. Direct Project Entity Matching (Highest Priority)
  const matchedProject = findMatchingProject(normalized);
  if (matchedProject) {
    newContext.lastMatchedProjectId = matchedProject.id;
    newContext.lastTopic = 'project';
    newContext.lastIntent = 'project_detail';

    return withLanguageIntro({
      text: `### ${matchedProject.title} (${matchedProject.category})\n\n**${matchedProject.tagline}**\n\n${matchedProject.overview}\n\n- **Problem:** ${matchedProject.problem}\n- **Solution:** ${matchedProject.solution}\n- **Tech Stack:** ${matchedProject.technologies.join(', ')}\n- **Key Metric:** ${matchedProject.metrics}\n\nWould you like to open the full project modal or inspect the repository?`,
      actions: [
        {
          type: 'view_project',
          label: `Open "${matchedProject.title}" Details`,
          projectId: matchedProject.id
        },
        {
          type: 'navigate',
          label: 'View All Projects Section',
          target: 'projects'
        }
      ],
      followUps: [
        `What database does it use?`,
        `Who worked on ${matchedProject.title}?`,
        "What other projects has he built?"
      ],
      context: newContext,
      intent: 'project_detail',
      confidence: 0.98
    }, scriptLang);
  }

  // 2. Contextual Follow-up with Pronouns targeting the last matched project
  if (newContext.lastMatchedProjectId && isProjectFollowupQuery(normalized)) {
    const contextualProject = aiKnowledge.projects.find(p => p.id === newContext.lastMatchedProjectId);
    if (contextualProject) {
      const followupResponse = handleProjectFollowup(normalized, contextualProject);
      if (followupResponse) {
        newContext.lastIntent = 'project_followup';
        return withLanguageIntro({
          ...followupResponse,
          context: newContext,
          intent: 'project_followup',
          confidence: 0.92
        }, scriptLang);
      }
    }
  }

  // 3. Multi-intent Confidence Scoring
  const { scores, detectedLang } = scoreIntents(normalized);
  const responseLang = detectedLang || scriptLang;
  const sortedIntents = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const [topIntent, topScore = 0] = sortedIntents[0] || [];
  const [secondIntent, secondScore = 0] = sortedIntents[1] || [];

  // Check if confidence is below threshold
  if (topScore < CONFIDENCE_THRESHOLD) {
    return withLanguageIntro({
      text: `I'm not completely certain about that specific inquiry. As Tinu's local portfolio assistant, I can provide verified details on his **MERN engineering skills**, **full-stack projects**, **internship experience**, **education**, or **contact coordinates**.\n\nTry one of the topics below:`,
      actions: [
        { type: 'navigate', label: 'Explore Projects Gallery', target: 'projects' },
        { type: 'navigate', label: 'View Skills Grid', target: 'skills' },
        { type: 'navigate', label: 'Contact Tinu', target: 'contact' }
      ],
      followUps: [
        "Tell me about Tinu",
        "Explore his projects",
        "What technologies does he use?",
        "Tell me about his experience",
        "How can I contact him?"
      ],
      context: newContext,
      intent: 'unknown',
      confidence: topScore / 100
    }, responseLang);
  }

  // Check for ambiguous near-ties between distinct categories (only if top score is moderate < 85)
  if (topScore < 85 && secondScore >= CONFIDENCE_THRESHOLD && Math.abs(topScore - secondScore) <= 5 && topIntent !== secondIntent) {
    newContext.lastIntent = 'ambiguous';
    return withLanguageIntro({
      text: `It sounds like you might be interested in either Tinu's **technical skills** or his **portfolio projects**.\n\nWhich area would you like to explore first?`,
      actions: [
        { type: 'navigate', label: 'Inspect Skills Section', target: 'skills' },
        { type: 'navigate', label: 'Explore Projects Gallery', target: 'projects' }
      ],
      followUps: [
        "What technologies does he use?",
        "Explore his projects",
        "Tell me about his experience"
      ],
      context: newContext,
      intent: 'ambiguous',
      confidence: topScore / 100
    }, responseLang);
  }

  // Register winning intent
  newContext.lastIntent = topIntent;
  newContext.lastTopic = topIntent.split('_')[0];

  const response = resolveIntentResponse({ topIntent, topScore, newContext, normalized, now });
  return response.intent === 'greeting' ? response : withLanguageIntro(response, responseLang);
}

/**
 * Resolves the winning intent into a structured assistant response.
 */
function resolveIntentResponse({ topIntent, topScore, newContext, normalized, now }) {

  // GREETING
  if (topIntent === 'greeting') {
    const greetingMatch = matchGreeting(normalized);
    return {
      text: buildTimeAwareGreetingText(greetingMatch, now),
      actions: [
        { type: 'navigate', label: 'Explore Projects', target: 'projects' },
        { type: 'navigate', label: 'View Skills', target: 'skills' }
      ],
      followUps: [
        "Tell me about Tinu",
        "Explore his projects",
        "What technologies does he use?",
        "Tell me about his experience",
        "How can I contact him?"
      ],
      context: newContext,
      intent: 'greeting',
      confidence: topScore / 100
    };
  }

  // CAPABILITIES & DEVELOPER SUITABILITY
  if (topIntent === 'capabilities') {
    const { currentRole } = aiKnowledge.profile;
    return {
      text: `### Tinu's Web Development Capabilities & Suitability\n\nTinu is well-suited for modern web development projects and full-stack engineering challenges. He is a **MERN Full-Stack Developer** with verified experience across frontend interfaces and scalable backend architectures:\n\n• **Full-Stack Application Development:** Building end-to-end web applications with **React.js**, **Node.js**, **Express.js**, **RESTful APIs**, **SQL**, and **MongoDB**.\n• **Frontend Engineering:** Proficient in **React.js**, modern **JavaScript (ES6+)**, **Tailwind CSS**, and **Framer Motion** for responsive, seamless user experiences.\n• **Backend & System Architecture:** Experienced in scalable backend systems, RESTful APIs, JWT authentication, role-based access control, and real-time Socket.IO features.\n• **Database Management:** Skilled in **MongoDB** (Mongoose, indexing, aggregation pipelines) and **SQL** relational database management.\n• **Featured Projects:** *Skillly*, *Life Drop*, *Book Store*, *Salem Mar Thoma Church Portal*, *Aura Handmade*, *Resume Builder*, and *Tic-Tac-Toe Game Zone*.\n\nTinu is currently working as a **${currentRole.title}** at **${currentRole.company}**. For technical discussions or potential collaborations, feel free to reach out through the contact form!`,
      actions: [
        { type: 'navigate', label: 'Explore Verified Projects', target: 'projects' },
        { type: 'navigate', label: 'Inspect Technical Skills', target: 'skills' },
        { type: 'navigate', label: 'Contact via Form', target: 'contact' },
        { type: 'open_resume', label: 'View Full Resume (CV)' }
      ],
      followUps: [
        "What technologies does he use?",
        "Tell me about Skillly Platform",
        "Tell me about his work experience",
        "How can I contact him?"
      ],
      context: newContext,
      intent: 'capabilities',
      confidence: topScore / 100
    };
  }

  // ABOUT / BIO / CURRENT STATUS / PROFESSIONAL BACKGROUND
  if (topIntent === 'about') {
    const { currentRole } = aiKnowledge.profile;
    const featuredTitles = aiKnowledge.projects.slice(0, 4).map((p) => p.title).join(', ');

    return {
      text: `Tinu is currently working as a **${currentRole.title}** at **${currentRole.company}**. He focuses on building modern web applications, developing scalable backend systems, and creating seamless frontend experiences.\n\nHe enjoys exploring new technologies, solving real-world engineering challenges, and collaborating on interesting projects — with verified expertise in **React.js**, **MERN development**, **RESTful APIs**, **SQL**, and **MongoDB** (including projects like ${featuredTitles}).\n\nFor professional inquiries, technical discussions, or potential collaborations, feel free to reach out through the contact form! 🚀`,
      actions: [
        { type: 'navigate', label: 'Read Full About Section', target: 'about' },
        { type: 'navigate', label: 'Explore Projects', target: 'projects' },
        { type: 'open_resume', label: 'View Resume (CV)' },
        { type: 'navigate', label: 'Contact via Form', target: 'contact' }
      ],
      followUps: [
        "What kind of applications can Tinu build?",
        "What technologies does he use?",
        "Explore his projects",
        "Tell me about his experience"
      ],
      context: newContext,
      intent: 'about',
      confidence: topScore / 100
    };
  }

  // FRONTEND SKILLS
  if (topIntent === 'skills_frontend') {
    const frontendCategory = aiKnowledge.skills.categories.find(c => c.id === 'frontend');
    const skillList = frontendCategory
      ? frontendCategory.skills.map(s => `• **${s.name}** (${s.level})`).join('\n')
      : '';

    return {
      text: `### Frontend Engineering Capabilities\n\nTinu builds responsive, high-performance interfaces with modern component architectures and micro-interactions:\n\n${skillList}\n\nHe focuses on modern design standards, glassmorphic interfaces, fluid animations with Framer Motion, and mobile responsiveness.`,
      actions: [
        { type: 'navigate', label: 'Inspect Skills Section', target: 'skills' },
        { type: 'navigate', label: 'See Frontend Projects', target: 'projects' }
      ],
      followUps: [
        "What backend technologies does he use?",
        "What databases does he work with?",
        "Explore his projects"
      ],
      context: newContext,
      intent: 'skills_frontend',
      confidence: topScore / 100
    };
  }

  // BACKEND SKILLS
  if (topIntent === 'skills_backend') {
    const backendCategory = aiKnowledge.skills.categories.find(c => c.id === 'backend');
    const skillList = backendCategory
      ? backendCategory.skills.map(s => `• **${s.name}** (${s.level})`).join('\n')
      : '';

    return {
      text: `### Backend & API Architecture\n\nTinu designs scalable server-side systems and RESTful APIs with Node.js and Express:\n\n${skillList}\n\nKey areas include JWT authentication, role-based middleware, robust error-handling pipelines, and endpoint testing with Postman.`,
      actions: [
        { type: 'navigate', label: 'Inspect Skills Section', target: 'skills' },
        { type: 'navigate', label: 'View Full Stack Projects', target: 'projects' }
      ],
      followUps: [
        "What databases does he work with?",
        "Tell me about his frontend skills",
        "Explore his projects"
      ],
      context: newContext,
      intent: 'skills_backend',
      confidence: topScore / 100
    };
  }

  // DATABASE SKILLS
  if (topIntent === 'skills_database') {
    const dbCategory = aiKnowledge.skills.categories.find(c => c.id === 'databases');
    const skillList = dbCategory
      ? dbCategory.skills.map(s => `• **${s.name}** (${s.level})`).join('\n')
      : '';

    return {
      text: `### Database Systems\n\nTinu works with document and relational databases:\n\n${skillList}\n\nProficient in Mongoose schema modeling, MongoDB aggregation pipelines, indexing strategies, and transactional queries.`,
      actions: [
        { type: 'navigate', label: 'Inspect Skills Section', target: 'skills' }
      ],
      followUps: [
        "What backend technologies does he use?",
        "Tell me about Life Drop",
        "Explore his projects"
      ],
      context: newContext,
      intent: 'skills_database',
      confidence: topScore / 100
    };
  }

  // TOOLS SKILLS
  if (topIntent === 'skills_tools') {
    const toolCategory = aiKnowledge.skills.categories.find(c => c.id === 'tools');
    const skillList = toolCategory
      ? toolCategory.skills.map(s => `• **${s.name}** (${s.level})`).join('\n')
      : '';

    return {
      text: `### Development Tools & Workflow\n\nTinu uses standard modern software tooling to ensure disciplined delivery:\n\n${skillList}\n\nExperienced with Git branching, pull request workflows, Postman API collections, and Vite modern bundler configurations.`,
      actions: [
        { type: 'navigate', label: 'Inspect Skills Section', target: 'skills' }
      ],
      followUps: [
        "What technologies does he use?",
        "Explore his projects",
        "Tell me about his experience"
      ],
      context: newContext,
      intent: 'skills_tools',
      confidence: topScore / 100
    };
  }

  // SKILLS OVERVIEW
  if (topIntent === 'skills_overview') {
    const mernList = aiKnowledge.skills.coreMern.map(m => `**${m.name}** (${m.role})`).join(' • ');
    return {
      text: `### Core Technology Stack\n\nTinu is a full-stack engineer specialized in the **MERN Stack**:\n\n${mernList}\n\n**Categories:**\n- **Frontend:** React.js, JavaScript (ES6+), Tailwind CSS, Material UI, Framer Motion\n- **Backend:** Node.js, Express.js, RESTful APIs, JWT Auth\n- **Databases:** MongoDB, Mongoose, SQL (PostgreSQL / MySQL)\n- **Dev Tools:** Git & GitHub, Vite, Postman, VS Code, npm`,
      actions: [
        { type: 'navigate', label: 'View Interactive Skills Grid', target: 'skills' },
        { type: 'navigate', label: 'Explore Projects Built with MERN', target: 'projects' }
      ],
      followUps: [
        "Tell me about his frontend skills",
        "What backend technologies does he use?",
        "Explore his projects",
        "Tell me about his experience"
      ],
      context: newContext,
      intent: 'skills_overview',
      confidence: topScore / 100
    };
  }

  // PROJECTS OVERVIEW
  if (topIntent === 'projects_overview') {
    const projectHighlights = aiKnowledge.projects
      .map(p => `• **${p.title}** (${p.category}) — *${p.tagline}* [Stack: ${p.technologies.slice(0, 3).join(', ')}]`)
      .join('\n');

    return {
      text: `### Featured Projects\n\nTinu has built production-grade full stack web applications:\n\n${projectHighlights}\n\nYou can ask me about any specific project (e.g., *"Tell me about Skillly"* or *"Life Drop"*), or click below to inspect them.`,
      actions: [
        { type: 'navigate', label: 'Scroll to Projects Gallery', target: 'projects' },
        {
          type: 'view_project',
          label: 'View "Skillly"',
          projectId: 'skillly-platform'
        }
      ],
      followUps: [
        "Tell me about Skillly Platform",
        "Tell me about Life Drop",
        "Tell me about Book Store",
        "Tell me about Salem Mar Thoma Church Portal"
      ],
      context: newContext,
      intent: 'projects_overview',
      confidence: topScore / 100
    };
  }

  // EXPERIENCE
  if (topIntent === 'experience') {
    const current = aiKnowledge.profile.currentRole;
    const pastRoles = (aiKnowledge.profile.experienceList || [])
      .filter((exp) => !exp.isCurrent)
      .map((exp) => `• **${exp.position}** at **${exp.company}** — ${exp.location}`)
      .join('\n');

    return {
      text: `### Career & Professional Background\n\nTinu is currently working as a **${current.title}** at **${current.company}**. He focuses on building modern web applications, developing scalable backend systems, and creating seamless frontend experiences.\n\n**Core Technical Expertise:**\n• **React.js** & **MERN Development** (MongoDB, Express.js, React.js, Node.js)\n• **RESTful APIs**, **SQL**, and **MongoDB** database architecture\n\n${pastRoles ? `**Prior Engineering Experience:**\n${pastRoles}\n\n` : ''}For professional inquiries, technical discussions, or potential collaborations, feel free to reach out through the contact form! 🚀`,
      actions: [
        { type: 'navigate', label: 'View Career Timeline', target: 'journey' },
        { type: 'navigate', label: 'Contact via Form', target: 'contact' },
        { type: 'open_resume', label: 'Open Full Resume (CV)' }
      ],
      followUps: [
        "Tell me about his education",
        "What technologies does he use?",
        "Explore his projects",
        "How can I contact him?"
      ],
      context: newContext,
      intent: 'experience',
      confidence: topScore / 100
    };
  }

  // EDUCATION
  if (topIntent === 'education') {
    const edu = aiKnowledge.profile.education;
    return {
      text: `### Academic Credentials\n\n🎓 **${edu.degree}** (${edu.graduationYear})\n**${edu.institution}**\n\n${edu.description}\n\nCurriculum emphasized software engineering, data structures, algorithm optimization, and database theory.`,
      actions: [
        { type: 'navigate', label: 'View Journey Section', target: 'journey' },
        { type: 'open_resume', label: 'Inspect Resume' }
      ],
      followUps: [
        "Tell me about his experience",
        "What certifications does he hold?",
        "What technologies does he use?"
      ],
      context: newContext,
      intent: 'education',
      confidence: topScore / 100
    };
  }

  // CERTIFICATIONS
  if (topIntent === 'certifications') {
    const certs = aiKnowledge.certifications
      .map(c => `• **${c.title}** (${c.issuer}, ${c.year}) — *${c.statusText || 'Completed'}*`)
      .join('\n');

    return {
      text: `### Certifications & Curriculum Tracks\n\n${certs}\n\n🏆 **Key Highlights:**\n• ${aiKnowledge.certifications.length} Structured Curriculum Tracks\n• Hands-on full-stack MERN & computer vision builds`,
      actions: [
        { type: 'navigate', label: 'Explore Learning Lab', target: 'lab' },
        { type: 'open_resume', label: 'View Resume' }
      ],
      followUps: [
        "What is the Learning Lab?",
        "Tell me about his experience",
        "Explore his projects"
      ],
      context: newContext,
      intent: 'certifications',
      confidence: topScore / 100
    };
  }

  // BLOG / TECH JOURNAL
  if (topIntent === 'blog') {
    const posts = aiKnowledge.blog
      .map(b => `• **${b.title}** [${b.tag} • ${b.readTime}] — ${b.snippet}`)
      .join('\n');

    return {
      text: `### Tech Journal & Articles\n\nTinu writes technical notes on full-stack development, data workflows, and web security:\n\n${posts}`,
      actions: [
        { type: 'navigate', label: 'Open Tech Journal Section', target: 'blog' },
        { type: 'navigate', label: 'Explore Learning Lab', target: 'lab' }
      ],
      followUps: [
        "What is in the learning lab?",
        "Explore his projects",
        "What technologies does he use?"
      ],
      context: newContext,
      intent: 'blog',
      confidence: topScore / 100
    };
  }

  // LEARNING LAB
  if (topIntent === 'learning_lab') {
    const experiments = aiKnowledge.learningLab.activeExperiments
      .map(e => `• **${e.title}** [${e.category}] — *${e.subtitle}* (Status: ${e.status})`)
      .join('\n');
    const nextGoal = aiKnowledge.learningLab.nextGoal;

    return {
      text: `### Learning Lab & Active Research\n\nTinu maintains an active R&D sandbox for emerging technologies:\n\n${experiments}\n\n🚀 **Next Frontier:**\n**${nextGoal.title}**\n${nextGoal.description} (${nextGoal.progress}% progress)`,
      actions: [
        { type: 'navigate', label: 'Open Learning Lab Section', target: 'lab' }
      ],
      followUps: [
        "What technologies does he use?",
        "Explore his projects",
        "Tell me about his experience"
      ],
      context: newContext,
      intent: 'learning_lab',
      confidence: topScore / 100
    };
  }

  // RESUME
  if (topIntent === 'resume') {
    const institution = aiKnowledge.profile.education.institution;
    return {
      text: `### Curriculum Vitae\n\nTinu's complete curriculum vitae includes his full technical history, project summaries, education at ${institution}, and industry experience.\n\nYou can inspect or download the interactive resume right here on the portfolio.`,
      actions: [
        { type: 'open_resume', label: 'Open Interactive Resume Modal' },
        { type: 'navigate', label: 'Scroll to Contact Section', target: 'contact' }
      ],
      followUps: [
        "Tell me about his experience",
        "What technologies does he use?",
        "How can I contact him?"
      ],
      context: newContext,
      intent: 'resume',
      confidence: topScore / 100
    };
  }

  // CONTACT
  if (topIntent === 'contact') {
    const { email, location, socials } = aiKnowledge.profile;

    return {
      text: `### Direct Communication Coordinates\n\n• **Email:** [${email}](mailto:${email})\n• **Location:** ${location}\n• **GitHub:** [${socials.github}](${socials.github})\n• **LinkedIn:** [${socials.linkedin}](${socials.linkedin})\n• **Twitter/X:** [${socials.twitter}](${socials.twitter})\n\nYou can also transmit a direct message using the interactive contact form on this portfolio!`,
      actions: [
        { type: 'navigate', label: 'Jump to Contact Form', target: 'contact' },
        { type: 'open_resume', label: 'View Resume (CV)' }
      ],
      followUps: [
        "How can we collaborate?",
        "Can I download his resume?",
        "Tell me about his experience"
      ],
      context: newContext,
      intent: 'contact',
      confidence: topScore / 100
    };
  }

  // DIPLOMATIC CAREER / JOB-CHANGE INQUIRIES
  if (topIntent === 'career_change') {
    const { currentRole } = aiKnowledge.profile;
    return {
      text: `Tinu is currently working as a **${currentRole.title}** at **${currentRole.company}**, where he focuses on building modern web applications, developing scalable backend systems, and creating seamless frontend experiences.\n\nI don't speculate on his personal career plans, though he is always glad to connect around **React.js**, **MERN development**, **RESTful APIs**, **SQL**, **MongoDB**, and interesting technical collaborations. Feel free to reach out through the contact form! 🚀`,
      actions: [
        { type: 'navigate', label: 'Contact via Form', target: 'contact' },
        { type: 'navigate', label: 'Explore Projects', target: 'projects' }
      ],
      followUps: [
        "What technologies does he use?",
        "Explore his projects",
        "How can I contact him?"
      ],
      context: newContext,
      intent: 'career_change',
      confidence: topScore / 100
    };
  }

  // AVAILABILITY & COLLABORATION
  if (topIntent === 'availability') {
    const { currentRole } = aiKnowledge.profile;
    return {
      text: `Tinu is currently working as a **${currentRole.title}** at **${currentRole.company}**. He focuses on building modern web applications, developing scalable backend systems, and creating seamless frontend experiences.\n\nHe enjoys exploring new technologies, solving real-world engineering challenges, and collaborating on interesting projects using **React.js**, **MERN development**, **RESTful APIs**, **SQL**, and **MongoDB**. For professional inquiries, technical discussions, or potential collaborations, feel free to reach out through the contact form! 🚀`,
      actions: [
        { type: 'navigate', label: 'Contact via Form', target: 'contact' },
        { type: 'open_resume', label: 'Open Resume' }
      ],
      followUps: [
        "What kind of applications can Tinu build?",
        "How can I contact him?",
        "Explore his projects"
      ],
      context: newContext,
      intent: 'availability',
      confidence: topScore / 100
    };
  }

  // HELP
  return {
    text: `### MAX Assistant Capabilities\n\nI am a **local, deterministic intelligence engine** running completely inside your browser with zero external API calls.\n\nYou can ask me about:\n1. **Background & Current Role** (*"Tell me about Tinu"*)\n2. **What He Can Build** (*"What kind of applications can Tinu build?"*)\n3. **Projects** (*"Tell me about SnapHunt"* or *"What has he built?"*)\n4. **Tech Stack & Skills** (*"What technologies does he use?"* or *"Tell me about his backend skills"*)\n5. **Experience & Background** (*"Where has he worked?"*)\n6. **Education & Certifications** (*"Where did he study?"*)\n7. **Tech Journal & Learning Lab** (*"Tell me about his blog articles"*)\n8. **Contact & Resume** (*"How can I get in touch?"* or *"Show resume"*)\n9. **Collaborations** (*"How can we collaborate?"*)`,
    actions: [
      { type: 'navigate', label: 'Explore Projects', target: 'projects' },
      { type: 'navigate', label: 'View Skills', target: 'skills' }
    ],
    followUps: [
      "Tell me about Tinu",
      "Explore his projects",
      "What technologies does he use?",
      "Tell me about his experience",
      "How can I contact him?"
    ],
    context: newContext,
    intent: 'help',
    confidence: topScore / 100
  };
}
