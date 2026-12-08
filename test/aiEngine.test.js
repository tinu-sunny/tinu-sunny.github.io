/* global process */
import { generateAIResponse, normalizeText } from '../src/utils/aiEngine.js';
import { aiKnowledge } from '../src/data/aiKnowledge.js';

let passed = 0;
let failed = 0;
const failures = [];

function assert(condition, message, details = {}) {
  if (condition) {
    passed++;
  } else {
    failed++;
    failures.push({ message, details });
    console.error(`❌ FAIL: ${message}`, details);
  }
}

console.log('====================================================');
console.log('🚀 Running Tinu AI Natural Language Regression Suite');
console.log('====================================================\n');

// 1. Text Normalization Tests
assert(normalizeText('Hello, World!?!') === 'hello world', 'normalizeText strips punctuation');
assert(normalizeText('  What’s   his   techs?  ') === 'what is his technologies', 'normalizeText normalizes contractions and typos');

// 2. Greetings & Variations (Elongated + Multilingual)
const greetings = [
  'hello',
  'hey there',
  'hi!',
  'hii',
  'hiiiii',
  'heyyyy tinu',
  'helloooo max',
  'yoooo',
  'suppp',
  'good morning',
  'goooood mooorninggg',
  'good evening',
  'what\'s up',
  'how are you?',
  'howdy',
  'sup',
  'hii 👋',
  'namaste',
  'namasteee',
  'नमस्ते!',
  'namaskaram',
  'sughamano',
  'നമസ്കാരം',
  'സുഖമാണോ?',
  'vanakkam',
  'வணக்கம்',
  'assalamualaikum',
  'السلام عليكم',
  'marhaba',
  'مرحبا',
  'hola',
  '¡Hola!',
  'buenos días',
  '¿qué tal?',
  'bonjour',
  'salut',
  'guten tag',
  'hallo',
  'ciao',
  'olá',
  'bom dia',
  'privet',
  'привет',
  'merhaba',
  'nihao',
  '你好！',
  'konnichiwa',
  'こんにちは',
  'annyeonghaseyo',
  '안녕하세요',
  'sawasdee',
  'สวัสดีครับ',
  'shalom',
  'שלום',
  'selamat pagi',
  'jambo',
  'aloha'
];
greetings.forEach((query) => {
  const res = generateAIResponse(query);
  assert(res.intent === 'greeting', `Greeting matched for "${query}"`, { intent: res.intent });
});

// Greeting + actual question should route to the question intent
const greetingPlusQuestion = generateAIResponse('hii what technologies does he use?');
assert(
  greetingPlusQuestion.intent === 'skills_overview',
  `Greeting followed by question prioritizes skills_overview`,
  { intent: greetingPlusQuestion.intent }
);

// Time-aware greeting checks
const atLateNight = new Date(2026, 11, 6, 0, 42); // 12:42 AM
const morningAtMidnight = generateAIResponse('Good morning!', {}, atLateNight);
assert(
  morningAtMidnight.intent === 'greeting' &&
  morningAtMidnight.text.startsWith('Good morning! ☀️') &&
  morningAtMidnight.text.includes('12:42 AM') &&
  morningAtMidnight.text.toLowerCase().includes('late night'),
  'Good morning at 12:42 AM greets back, jokes, and mentions late night',
  { text: morningAtMidnight.text }
);

const atMorning = new Date(2026, 11, 6, 9, 15); // 9:15 AM
const morningOnTime = generateAIResponse('Good morning!', {}, atMorning);
assert(
  morningOnTime.intent === 'greeting' &&
  morningOnTime.text.startsWith('Good morning! ☀️') &&
  !morningOnTime.text.includes("It's actually"),
  'Good morning at 9:15 AM greets warmly without mismatch correction',
  { text: morningOnTime.text }
);

const atEvening = new Date(2026, 11, 6, 19, 30); // 7:30 PM
const afternoonAtEvening = generateAIResponse('Good afternoon', {}, atEvening);
assert(
  afternoonAtEvening.intent === 'greeting' &&
  afternoonAtEvening.text.startsWith('Good afternoon! 🌤️') &&
  afternoonAtEvening.text.toLowerCase().includes('evening'),
  'Good afternoon at 7:30 PM greets back, jokes, and mentions evening',
  { text: afternoonAtEvening.text }
);

const eveningAtMorning = generateAIResponse('Good evening', {}, atMorning);
assert(
  eveningAtMorning.intent === 'greeting' &&
  eveningAtMorning.text.startsWith('Good evening! 🌆') &&
  eveningAtMorning.text.toLowerCase().includes('morning'),
  'Good evening at 9:15 AM greets back, jokes, and mentions morning',
  { text: eveningAtMorning.text }
);

const atAfternoon = new Date(2026, 11, 6, 14, 30); // 2:30 PM
const nightAtAfternoon = generateAIResponse('Good night', {}, atAfternoon);
assert(
  nightAtAfternoon.intent === 'greeting' &&
  nightAtAfternoon.text.startsWith('Good night! 🌙') &&
  nightAtAfternoon.text.toLowerCase().includes('afternoon'),
  'Good night at 2:30 PM greets back, jokes, and mentions afternoon',
  { text: nightAtAfternoon.text }
);

const atNight = new Date(2026, 11, 6, 22, 30); // 10:30 PM
const spanishMorningAtNight = generateAIResponse('¡Buenos días!', {}, atNight);
assert(
  spanishMorningAtNight.intent === 'greeting' &&
  spanishMorningAtNight.text.startsWith('Buenos días! ☀️') &&
  spanishMorningAtNight.text.toLowerCase().includes('night'),
  'Multilingual time greeting (Buenos días) at 10:30 PM greets back and mentions night',
  { text: spanishMorningAtNight.text }
);

// 3. Capabilities & Suitability / What Can Tinu Build
const capabilitiesQueries = [
  'What kind of applications can Tinu build?',
  'What can he help my company develop?',
  'I am looking for a developer. What can he do?',
  'What is he capable of building?',
  'Can he build a full stack web app?',
  'Is Tinu good at building web applications?',
  'Can Tinu build a full-stack application?',
  'Is he capable of developing websites?',
  'Would Tinu be suitable for a web development project?',
  'Can he build frontend and backend systems?',
  'Is he good at web development?',
  'Can Tinu build full-stack web applications?',
  'Would he be suitable for our engineering project?',
  'Can Tinu handle frontend and backend?',
  'Is Tinu capable of developing web apps?'
];
capabilitiesQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(res.intent === 'capabilities', `Capabilities matched for "${query}"`, { intent: res.intent });
  assert(res.text.includes('MERN Full-Stack Developer'), `Response includes MERN specialty for "${query}"`);
});

// 4. Profile & Bio (5+)
const aboutQueries = [
  'Tell me about Tinu',
  'Who is Tinu Sunny?',
  'Give me an overview of Tinu',
  'Who is this developer?',
  'Introduce yourself'
];
aboutQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(res.intent === 'about', `About matched for "${query}"`, { intent: res.intent });
});

// 5. Frontend Skills (5+)
const frontendQueries = [
  'What does he use for frontend?',
  'Tell me about his React skills',
  'Does he know Tailwind CSS?',
  'How are his UI interface engineering capabilities?',
  'Tell me about his frontend engineering'
];
frontendQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(res.intent === 'skills_frontend', `Frontend skills matched for "${query}"`, { intent: res.intent });
});

// 6. Backend Skills (5+)
const backendQueries = [
  'What backend technologies does he use?',
  'Does he have experience with Node.js and Express?',
  'Tell me about his REST API design',
  'How does he handle JWT authentication on the backend?',
  'What are his server side development skills?'
];
backendQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(res.intent === 'skills_backend', `Backend skills matched for "${query}"`, { intent: res.intent });
});

// 7. Database Skills (5+)
const databaseQueries = [
  'What databases does he work with?',
  'Tell me about his database skills',
  'Does he know MongoDB and Mongoose?',
  'What database does he know?',
  'Tell me about his databases'
];
databaseQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(res.intent === 'skills_database', `Database skills matched for "${query}"`, { intent: res.intent });
});

// 8. Development Tools (5+)
const toolQueries = [
  'What development tools does he use?',
  'Does he know Git and GitHub?',
  'What is his tool stack?',
  'Does he use Postman for API testing?',
  'Tell me about his tools and workflow'
];
toolQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(res.intent === 'skills_tools', `Tools matched for "${query}"`, { intent: res.intent });
});

// 9. General Projects Overview (5+)
const projectQueries = [
  'Could you tell me about the projects he has worked on?',
  'Explore his projects',
  'Show me his portfolio creations',
  'What applications has he designed?',
  'List his portfolio projects'
];
projectQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(res.intent === 'projects_overview', `Projects overview matched for "${query}"`, { intent: res.intent });
});

// 10. Specific Project Matching
const specificProjects = [
  { q: 'Tell me about Skillly Platform', id: 'skillly-platform' },
  { q: 'What is the Salem Mar Thoma Church Portal?', id: 'salem-marthoma-church' },
  { q: 'Tell me about the blood donor app', id: 'life-drop' },
  { q: 'Tell me about the bookstore project', id: 'book-store' }
];
specificProjects.forEach(({ q, id }) => {
  const res = generateAIResponse(q);
  assert(res.intent === 'project_detail', `Project detail matched for "${q}"`, { intent: res.intent });
  assert(res.context.lastMatchedProjectId === id, `Context recorded project ID ${id} for "${q}"`, { contextId: res.context.lastMatchedProjectId });
});

// 11. Work Experience & Internship (5+)
const experienceQueries = [
  'What is his work experience?',
  'Tell me about his internship at Luminar Technolab',
  'Tell me about Be Practical Tech Solutions',
  'Where has he worked before?',
  'What is his career history?',
  'Does he have industry experience?'
];
experienceQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(res.intent === 'experience', `Experience matched for "${query}"`, { intent: res.intent });
});

// 12. Education & Degree (5+)
const educationQueries = [
  'Where did he study?',
  'What university degree does he hold?',
  'Where did he graduate from college?',
  'Tell me about his BSc degree at University of Kerala',
  'What is his academic background?'
];
educationQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(res.intent === 'education', `Education matched for "${query}"`, { intent: res.intent });
});

// 13. Certifications (5+)
const certificationQueries = [
  'What certifications does he hold?',
  'Does he have any credentials or certificates?',
  'Has he completed any Coursera or Meta certifications?',
  'What achievements has he earned?',
  'Tell me about his verified certificates'
];
certificationQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(res.intent === 'certifications', `Certifications matched for "${query}"`, { intent: res.intent });
});

// 14. Learning Lab & Goals (5+)
const labQueries = [
  'What is in the learning lab?',
  'What is he learning right now?',
  'Tell me about his active experiments',
  'What are his future research and development goals?',
  'What is his next goal in the lab?'
];
labQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(res.intent === 'learning_lab', `Learning lab matched for "${query}"`, { intent: res.intent });
});

// 15. Resume (5+)
const resumeQueries = [
  'Show me his resume',
  'Can I download his CV?',
  'Where can I see his curriculum vitae?',
  'Show resume',
  'How do I view his CV?'
];
resumeQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(res.intent === 'resume', `Resume matched for "${query}"`, { intent: res.intent });
});

// 16. Contact & Socials (5+)
const contactQueries = [
  'How can I contact him?',
  'What is his email address?',
  'Where can I find him on GitHub or LinkedIn?',
  'How do I get in touch with Tinu?',
  'Send him a message'
];
contactQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(res.intent === 'contact', `Contact matched for "${query}"`, { intent: res.intent });
});

// 17. Availability & Hiring (5+)
const hireQueries = [
  'Is he available for hire?',
  'Is Tinu open to full-time work?',
  'Can I hire him for freelance work?',
  'What is his current availability status?',
  'Are you available for employment?'
];
hireQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(res.intent === 'availability', `Availability matched for "${query}"`, { intent: res.intent });
});

// 18. Context & Pronoun Follow-up Chain
console.log('Testing conversational context & pronoun resolution:');
let conversationContext = {};

// Turn 1: Inquire about Skillly
const turn1 = generateAIResponse('Tell me about Skillly Platform', conversationContext);
assert(turn1.intent === 'project_detail' && turn1.context.lastMatchedProjectId === 'skillly-platform', 'Turn 1: Project matched Skillly');
conversationContext = turn1.context;

// Turn 2: Follow up with pronoun "its database"
const turn2 = generateAIResponse('And what about its database?', conversationContext);
assert(turn2.intent === 'project_followup', 'Turn 2: Follow-up intent matched project_followup');
assert(turn2.text.includes('Skillly') && turn2.text.includes('MongoDB'), 'Turn 2: Follow-up correctly mentioned Skillly and MongoDB', { text: turn2.text.slice(0, 100) });
conversationContext = turn2.context;

// Turn 3: Follow up "Who worked on it?"
const turn3 = generateAIResponse('Who worked on it?', conversationContext);
assert(turn3.intent === 'project_followup', 'Turn 3: Follow-up intent matched project_followup');
assert(turn3.text.includes('Tinu') && turn3.text.includes('Skillly'), 'Turn 3: Follow-up explained Tinu contributions on Skillly');
conversationContext = turn3.context;

// Turn 4: Follow up "Tell me more"
const turn4 = generateAIResponse('Tell me more', conversationContext);
assert(turn4.intent === 'project_followup', 'Turn 4: Follow-up deep dive on Skillly');
assert(turn4.text.includes('The Problem') && turn4.text.includes('The Solution'), 'Turn 4: Included problem & solution');
conversationContext = turn4.context;

// Turn 5: "What other projects has he done?"
const turn5 = generateAIResponse('What other projects has he done?', conversationContext);
assert(turn5.text.includes('Other Featured Projects') && turn5.text.includes('Life Drop'), 'Turn 5: Listed other projects without repeating current as only one');

// 19. Context Reset Behavior
const resetContext = { lastIntent: null, lastMatchedProjectId: null, lastTopic: null, turnCount: 0 };
const turnAfterReset = generateAIResponse('And what about its database?', resetContext);
assert(turnAfterReset.intent !== 'project_followup', 'Resetting context prevents false pronoun binding to old project');

// 20. Overlapping Keyword False-Positive Guards
const falsePositiveChecks = [
  { q: 'What is his work experience?', expected: 'experience', notExpected: 'projects_overview' },
  { q: 'Tell me about his databases', expected: 'skills_database', notExpected: 'about' },
  { q: 'Can I hire him to build a web application?', expected: ['capabilities', 'availability'], notExpected: 'projects_overview' }
];
falsePositiveChecks.forEach(({ q, expected, notExpected }) => {
  const res = generateAIResponse(q);
  const isMatch = Array.isArray(expected) ? expected.includes(res.intent) : res.intent === expected;
  assert(isMatch, `False-positive guard passed for "${q}" (got ${res.intent})`, { intent: res.intent, notExpected });
});

// 21. Unknown / Off-Topic Queries (Must NOT produce an unrelated answer)
const unknownQueries = [
  'What is the weather on Mars today?',
  'Can you write a poem about chocolate chip cookies?',
  'Who won the 1998 football World Cup final?',
  'Explain the theory of general relativity in detail',
  'Is Paris good in the spring?',
  'Can a turtle build a nest on the beach?',
  'Would you like some ice cream?'
];
unknownQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(res.intent === 'unknown', `Off-topic query safely classified as unknown for "${query}"`, { intent: res.intent });
});

// 22. Empty input handling
const emptyRes1 = generateAIResponse('');
assert(emptyRes1.intent === 'empty', 'Empty string returns empty intent');
const emptyRes2 = generateAIResponse('   ');
assert(emptyRes2.intent === 'empty', 'Whitespace string returns empty intent');

// 23. Blog / Tech Journal & Certifications integrity
const blogQueries = [
  'Tell me about his blog articles',
  'Open tech journal',
  'What topics does he write about?'
];
blogQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(res.intent === 'blog', `Blog intent matched for "${query}"`, { intent: res.intent });
});

const certCheck = generateAIResponse('What certifications does he hold?');
assert(
  !certCheck.actions.some((a) => a.target === 'achievements'),
  'Certifications response does not target removed achievements section'
);

const resumeCheck = generateAIResponse('Show me his resume');
assert(
  resumeCheck.text.includes('University Institute of Technology'),
  'Resume response reflects actual institution from profile data'
);

// 24. Multilingual Portfolio Queries (Skills, Projects, Experience, Education, Contact, etc.)
const multilingualQueries = [
  { q: 'ടിനുവിനെക്കുറിച്ച് പറയൂ', expectedIntent: 'about', introSnippet: 'തീർച്ചയായും' },
  { q: 'tinu aaranu', expectedIntent: 'about', introSnippet: 'തീർച്ചയായും' },
  { q: 'അവന്റെ പ്രോജക്ടുകൾ എന്തൊക്കെയാണ്?', expectedIntent: 'projects_overview', introSnippet: 'തീർച്ചയായും' },
  { q: 'tinu projectukal enthellam', expectedIntent: 'projects_overview', introSnippet: 'തീർച്ചയായും' },
  { q: 'ബന്ധപ്പെടാൻ എന്താണ് വഴി?', expectedIntent: 'contact', introSnippet: 'തീർച്ചയായും' },
  { q: 'टिनू के बारे में बताओ', expectedIntent: 'about', introSnippet: 'बिल्कुल' },
  { q: 'उसके प्रोजेक्ट्स क्या हैं?', expectedIntent: 'projects_overview', introSnippet: 'बिल्कुल' },
  { q: 'उसका अनुभव क्या है?', expectedIntent: 'experience', introSnippet: 'बिल्कुल' },
  { q: 'डिग्री और शिक्षा क्या है?', expectedIntent: 'education', introSnippet: 'बिल्कुल' },
  { q: 'டினு யார்?', expectedIntent: 'about', introSnippet: 'நிச்சயமாக' },
  { q: 'திட்டங்கள் என்ன?', expectedIntent: 'projects_overview', introSnippet: 'நிச்சயமாக' },
  { q: 'ما هي مشاريعه؟', expectedIntent: 'projects_overview', introSnippet: 'بكل سرور' },
  { q: 'كيف أتواصل معه؟', expectedIntent: 'contact', introSnippet: 'بكل سرور' },
  { q: '¿Cuáles son sus proyectos?', expectedIntent: 'projects_overview', introSnippet: '¡Claro!' },
  { q: '¿Qué tecnologías y habilidades tiene?', expectedIntent: 'skills_overview', introSnippet: '¡Claro!' },
  { q: '¿Dónde estudió educación?', expectedIntent: 'education', introSnippet: '¡Claro!' },
  { q: '¿Cómo puedo contactar con él?', expectedIntent: 'contact', introSnippet: '¡Claro!' },
  { q: 'Quelles sont ses compétences ?', expectedIntent: 'skills_overview', introSnippet: 'Bien sûr' },
  { q: 'Parle-moi de ses projets', expectedIntent: 'projects_overview', introSnippet: 'Bien sûr' },
  { q: 'Welche Projekte hat er gebaut?', expectedIntent: 'projects_overview', introSnippet: 'Gerne!' },
  { q: 'Was ist seine Berufserfahrung?', expectedIntent: 'experience', introSnippet: 'Gerne!' },
  { q: 'Quais são os projetos dele?', expectedIntent: 'projects_overview', introSnippet: 'Claro!' },
  { q: '他有哪些项目？', expectedIntent: 'projects_overview', introSnippet: '当然' },
  { q: '他的联系方式是什么？', expectedIntent: 'contact', introSnippet: '当然' },
  { q: 'スキルは何ですか？', expectedIntent: 'skills_overview', introSnippet: 'もちろん' },
  { q: '프로젝트 알려주세요', expectedIntent: 'projects_overview', introSnippet: '물론이죠' }
];
multilingualQueries.forEach(({ q, expectedIntent, introSnippet }) => {
  const res = generateAIResponse(q);
  assert(
    res.intent === expectedIntent,
    `Multilingual query matched ${expectedIntent} for "${q}"`,
    { intent: res.intent }
  );
  assert(
    res.text.includes(introSnippet),
    `Multilingual response includes localized intro for "${q}"`,
    { text: res.text.slice(0, 80) }
  );
});

// Multilingual project follow-up test
const mlSkillly = generateAIResponse('Tell me about Skillly Platform');
const esFollowup = generateAIResponse('¿Qué base de datos usa?', mlSkillly.context);
assert(
  esFollowup.intent === 'project_followup' && esFollowup.text.includes('MongoDB'),
  'Multilingual project follow-up resolved Skillly database'
);

// 25. Current Status / Career Queries (Must reflect active employment accurately, without employment dates)
const EMPLOYMENT_DATE_PATTERN = /\b(2023|2024|2025|2026|march|july|february|november|may|april|june)\b/i;
const DISALLOWED_CAREER_CLAIMS = /(unemployed|fresher|seeking.*job|open to full-?time|looking for.*new job|planning to switch)/i;

const statusQueries = [
  'What is Tinu doing now?',
  'What is his current status?',
  'What is his current employment?',
  'What is his professional background?',
  'Is Tinu currently working?',
  'Tell me about his career',
  'What does Tinu do?',
  'Where is Tinu working?',
  'What is his current role?',
  'What is his work experience?',
  'How can we collaborate?',
  'Is he available for hire?'
];
statusQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(
    res.intent === 'about' || res.intent === 'experience' || res.intent === 'availability',
    `Current status/career query matched expected intent for "${query}"`,
    { intent: res.intent }
  );
  assert(
    res.text.includes('skyniche Technologies') &&
    res.text.includes('Junior Full Stack Developer') &&
    !EMPLOYMENT_DATE_PATTERN.test(res.text) &&
    !DISALLOWED_CAREER_CLAIMS.test(res.text),
    `Response states current role/company, omits employment dates, and avoids disallowed claims for "${query}"`,
    { text: res.text }
  );
  assert(
    res.text.includes('React.js') &&
    res.text.includes('MERN') &&
    res.text.includes('RESTful APIs') &&
    res.text.includes('SQL') &&
    res.text.includes('MongoDB') &&
    res.text.toLowerCase().includes('contact form'),
    `Response highlights verified stack and invites contact form outreach for "${query}"`,
    { text: res.text }
  );
});

// 26. Sensitive Job-Change / Leaving Company Queries (Diplomatic & non-speculative)
const jobChangeQueries = [
  'Is Tinu planning to switch companies?',
  'Will he leave skyniche Technologies?',
  'Is he looking to change his job?',
  'Does he plan to quit his job?',
  'Is he leaving his current role?'
];
jobChangeQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(
    res.intent === 'career_change',
    `Job-change query routed to diplomatic career_change handler for "${query}"`,
    { intent: res.intent }
  );
  assert(
    res.text.includes('skyniche Technologies') &&
    res.text.includes('Junior Full Stack Developer') &&
    !EMPLOYMENT_DATE_PATTERN.test(res.text) &&
    !DISALLOWED_CAREER_CLAIMS.test(res.text) &&
    res.text.toLowerCase().includes('contact form'),
    `Job-change response is diplomatic, undated, and directs to contact form for "${query}"`,
    { text: res.text }
  );
});

// 27. Phase 1: Automatic Typo Correction & Synonym Normalization
const typoQueries = [
  { q: 'What technolgies does he use?', expected: 'skills_overview' },
  { q: 'Tell me about his experince', expected: 'experience' },
  { q: 'What certifcations does he hold?', expected: 'certifications' },
  { q: 'Show me his resmue', expected: 'resume' },
  { q: 'Tell me about lifedrp', expected: 'project_detail', projectId: 'life-drop' },
  { q: 'Tell me about the Salem chruch', expected: 'project_detail', projectId: 'salem-marthoma-church' },
  { q: 'Does he know tailwindCss and mui?', expected: 'skills_frontend' },
  { q: 'Does he use nodeJs and expressJs?', expected: 'skills_backend' }
];
typoQueries.forEach(({ q, expected, projectId }) => {
  const res = generateAIResponse(q);
  assert(res.intent === expected, `Typo/synonym query matched ${expected} for "${q}"`, { intent: res.intent });
  if (projectId) {
    assert(res.context.lastMatchedProjectId === projectId, `Typo query matched project ${projectId} for "${q}"`);
  }
});

// 28. Phase 2: Complete 7 Projects & Journey Coverage
const allSevenProjects = [
  { q: 'Tell me about Skillly', id: 'skillly-platform' },
  { q: 'Tell me about Life Drop', id: 'life-drop' },
  { q: 'Tell me about Book Store', id: 'book-store' },
  { q: 'Tell me about Salem Mar Thoma Church Portal', id: 'salem-marthoma-church' },
  { q: 'Tell me about Aura Handmade', id: 'aura-handmade' },
  { q: 'Tell me about Resume Builder', id: 'resume-builder' },
  { q: 'Tell me about Tic-Tac-Toe Game Zone', id: 'tic-tac-toe-game' }
];
allSevenProjects.forEach(({ q, id }) => {
  const res = generateAIResponse(q);
  assert(
    res.intent === 'project_detail' && res.context.lastMatchedProjectId === id,
    `All-7-projects check matched ${id} for "${q}"`,
    { intent: res.intent, id: res.context.lastMatchedProjectId }
  );
});

const journeyRes = generateAIResponse('Show his career journey timeline');
assert(
  journeyRes.intent === 'journey' &&
  journeyRes.text.includes('skyniche Technologies') &&
  journeyRes.text.includes('Softzane Solutions') &&
  journeyRes.text.includes('GHSS Thevannoor'),
  'Journey timeline query returns chronological milestones',
  { intent: journeyRes.intent }
);

// 29. Phase 3: Project Comparisons, Live Demo Follow-up, Thanks, Goodbyes, Assistant Info
const compareRes = generateAIResponse('Compare Skillly and Life Drop');
assert(
  compareRes.intent === 'project_compare' &&
  compareRes.text.includes('Skillly') &&
  compareRes.text.includes('Life Drop'),
  'Direct two-project comparison works',
  { intent: compareRes.intent }
);

const vsRes = generateAIResponse('Aura Handmade vs Book Store');
assert(
  vsRes.intent === 'project_compare' &&
  vsRes.text.includes('Aura Handmade') &&
  vsRes.text.includes('Book Store'),
  'VS comparison syntax works',
  { intent: vsRes.intent }
);

const ctxStart = generateAIResponse('Tell me about Life Drop');
const ctxDemoFollowup = generateAIResponse('Does it have a live demo?', ctxStart.context);
assert(
  ctxDemoFollowup.intent === 'project_followup' &&
  ctxDemoFollowup.text.includes('blood-donor-details-sharing-app.vercel.app'),
  'Follow-up live demo query resolves active project URL',
  { intent: ctxDemoFollowup.intent }
);

const ctxCompareFollowup = generateAIResponse('Compare it with Book Store', ctxStart.context);
assert(
  ctxCompareFollowup.intent === 'project_compare' &&
  ctxCompareFollowup.text.includes('Life Drop') &&
  ctxCompareFollowup.text.includes('Book Store'),
  'Contextual project comparison resolves prior project',
  { intent: ctxCompareFollowup.intent }
);

['Thank you MAX!', 'Thanks a lot', 'धन्यवाद'].forEach((q) => {
  const res = generateAIResponse(q);
  assert(res.intent === 'thanks', `Thanks intent matched for "${q}"`, { intent: res.intent });
});

['Goodbye', 'Bye, see you later'].forEach((q) => {
  const res = generateAIResponse(q);
  assert(res.intent === 'goodbye', `Goodbye intent matched for "${q}"`, { intent: res.intent });
});

const maxInfo = generateAIResponse('Who is MAX?');
assert(maxInfo.intent === 'assistant_info', 'Assistant info intent matched for "Who is MAX?"', { intent: maxInfo.intent });

// 30. Phase 4: Tech-Based Project Filtering, Link Discovery, Multi-Intent Queries
const techFilterCases = [
  { q: 'Which projects use Socket.IO?', mustInclude: 'Skillly' },
  { q: 'Show me projects built with Material UI', mustInclude: 'Aura Handmade' },
  { q: 'Which projects use Tailwind CSS?', mustInclude: 'Salem Mar Thoma Church Portal' },
  { q: 'Projects built with jsPDF', mustInclude: 'Resume Builder' }
];
techFilterCases.forEach(({ q, mustInclude }) => {
  const res = generateAIResponse(q);
  assert(
    res.intent === 'projects_by_tech' && res.text.includes(mustInclude),
    `Tech filter query "${q}" matched projects_by_tech with ${mustInclude}`,
    { intent: res.intent }
  );
});

const allLinksRes = generateAIResponse('Show me all live demo links');
assert(
  allLinksRes.intent === 'project_links' &&
  allLinksRes.text.includes('hasthkala.vercel.app') &&
  allLinksRes.text.includes('blood-donor-details-sharing-app.vercel.app'),
  'Live demo link discovery lists deployed project URLs',
  { intent: allLinksRes.intent }
);

const singleLinkRes = generateAIResponse('Live link for Aura Handmade');
assert(
  singleLinkRes.intent === 'project_links' && singleLinkRes.text.includes('hasthkala.vercel.app'),
  'Named project live link query returns direct URL',
  { intent: singleLinkRes.intent }
);

const multiRes1 = generateAIResponse('What technologies does he use and how can I contact him?');
assert(
  multiRes1.intent === 'multi_intent' &&
  multiRes1.matchedIntents?.includes('skills_overview') &&
  multiRes1.matchedIntents?.includes('contact'),
  'Multi-intent query combines skills_overview and contact',
  { intent: multiRes1.intent, matched: multiRes1.matchedIntents }
);

const multiRes2 = generateAIResponse('Tell me about his education and work experience');
assert(
  multiRes2.intent === 'multi_intent' &&
  multiRes2.matchedIntents?.includes('education') &&
  multiRes2.matchedIntents?.includes('experience'),
  'Multi-intent query combines education and experience',
  { intent: multiRes2.intent, matched: multiRes2.matchedIntents }
);

// 31. Employment Status Knowledge & Availability Queries
assert(
  aiKnowledge.profile.employment?.company === 'skyniche Technologies' &&
  aiKnowledge.profile.employment?.role === 'Junior Full Stack Developer' &&
  aiKnowledge.profile.employment?.status === 'Currently Employed' &&
  aiKnowledge.profile.employment?.availableForWork === false &&
  aiKnowledge.profile.employment?.activelyWorking === true,
  'aiKnowledge.profile.employment reflects Currently Employed & not available for immediate employment'
);

const employmentOpportunityQueries = [
  'Is Tinu available?',
  'Is he available for work?',
  'Is he looking for a job?',
  'Can I hire him?',
  'Is he currently working?',
  'Where is he employed?',
  'Are you available for work?',
  'Are you open to work?',
  'Are you looking for a job?',
  'Are you currently employed?',
  'Where are you currently working?',
  'Can I hire you?'
];
employmentOpportunityQueries.forEach((query) => {
  const res = generateAIResponse(query);
  assert(
    ['availability', 'about', 'experience'].includes(res.intent),
    `Employment/availability query matched valid intent for "${query}"`,
    { intent: res.intent }
  );
  assert(
    res.text.includes('currently employed as a **Junior Full Stack Developer** at **skyniche Technologies**') &&
    res.text.includes('not currently available for immediate employment, as he is actively working at the company') &&
    !DISALLOWED_CAREER_CLAIMS.test(res.text) &&
    !EMPLOYMENT_DATE_PATTERN.test(res.text),
    `Response communicates active skyniche employment and non-availability for "${query}"`,
    { text: res.text }
  );
});

console.log('\n====================================================');
console.log(`📊 Test Summary: Total: ${passed + failed} | Passed: ${passed} | Failed: ${failed}`);
const passRate = ((passed / (passed + failed)) * 100).toFixed(1);
console.log(`🎯 Pass Rate: ${passRate}%`);
console.log('====================================================');

if (failed > 0) {
  process.exit(1);
}
