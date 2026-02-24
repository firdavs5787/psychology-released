/**
 * AETHER AI CHAT CLIENT
 * ---------------------
 * Function: Real-Time AI Interaction
 * Logic: Streamed responses, typing indicators, quick actions
 */

async function sendMessage(event) {
    if (event) event.preventDefault();

    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    if (!message) return;

    // 1. User Message
    addMessageToChat('user', message);
    input.value = '';

    // 2. Typing Indicator
    const typingId = showTypingIndicator();

    // 3. Client-Side AI Logic (No Backend)
    setTimeout(async () => {
        try {
            const aiResponse = await generateAIResponse(message);

            // 4. Remove Typing & Add AI Response
            removeMessage(typingId);
            addMessageToChat('ai', aiResponse);
        } catch (error) {
            console.error('AI Error:', error);
            removeMessage(typingId);
            addMessageToChat('ai', 'Kechirasiz, tizimda xatolik yuz berdi.');
        }
    }, 1500 + Math.random() * 1000); // Simulate "thinking" delay
}

const KNOWLEDGE_BASE = {
    uz: {
        mission: "Bu platforma O'zbekiston maktablari o'quvchilari uchun maxsus yaratilgan bo'lib, ularning shaxsiyatini, qiziqishlarini va qobiliyatlarini aniqlashga xizmat qiladi. Bizning maqsadimiz — har bir o'quvchiga o'zining kuchli tomonlarini kashf etishga yordam berish.",
        features: "Platformada 60-80 ta savoldan iborat professional psixologik testlar, real vaqtda natijalar va shaxsiy rivojlanish tavsiyalari mavjud.",
        how_to: "Test topshirish juda oson: 1. Ro'yxatdan o'ting. 2. 'Mavjud testlar' bo'limidan birini tanlang. 3. Savollarga samimiy javob bering va darhol natijani oling.",
        about_us: "Biz — tajribali psixologlar, pedagoglar va dasturchilardan iborat jamoamiz. Platformamiz ilmiy asoslangan tahlil tizimiga ega.",
        results: "Natijalarni 'Natijalarim' bo'limida ko'rishingiz mumkin. U yerda har bir test bo'yicha batafsil grafiklar va tavsiyalar mavjud.",
        contact: "Biz bilan bog'lanish uchun 'Bog'lanish' sahifasiga o'ting yoki email orqali yozing: admin@itma.uz"
    },
    en: {
        mission: "This platform is specially designed for students in Uzbekistan schools to identify their personality, interests, and abilities. Our goal is to help every student discover their strengths.",
        features: "The platform features professional psychological tests consisting of 60-80 questions, real-time results, and personal development recommendations.",
        how_to: "Taking a test is easy: 1. Register. 2. Choose a test from 'Available Tests'. 3. Answer questions honestly and get results immediately.",
        about_us: "We are a team of experienced psychologists, educators, and developers. Our platform uses a scientifically-based analysis system.",
        results: "You can view your results in the 'My Results' section. There you will find detailed charts and recommendations for each test.",
        contact: "To contact us, please go to the 'Contact' page or write to us via email: admin@itma.uz"
    },
    ru: {
        mission: "Эта платформа специально разработана для учащихся школ Узбекистана для определения их личности, интересов и способностей. Наша цель — помочь каждому ученику раскрыть свои сильные стороны.",
        features: "На платформе представлены профессиональные психологические тесты из 60-80 вопросов, результаты в реальном времени и рекомендации по личному развитию.",
        how_to: "Пройти тест очень просто: 1. Зарегистрируйтесь. 2. Выберите один из разделов 'Доступные тесты'. 3. Искренне отвечайте на вопросы и сразу получайте результат.",
        about_us: "Мы — команда опытных психологов, педагогов и разработчиков. Наша платформа имеет научно обоснованную систему анализа.",
        results: "Вы можете просмотреть свои результаты в разделе 'Мои результаты'. Там представлены подробные графики и рекомендации по каждому тесту.",
        contact: "Чтобы связаться с нами, перейдите на страницу 'Контакты' или напишите нам по электронной почте: admin@itma.uz"
    }
};

async function generateAIResponse(text) {
    const msg = text.toLowerCase();
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const lang = localStorage.getItem('language') || 'uz';
    const kb = KNOWLEDGE_BASE[lang] || KNOWLEDGE_BASE['uz'];

    // 1. GREETINGS
    const greetings = {
        uz: [/salom/, /qalaysiz/, /assalom/, /ishlar/, /hey/],
        ru: [/привет/, /здравствуйте/, /как дела/, /хай/],
        en: [/hello/, /hi/, /how are you/, /hey/]
    };

    if (greetings[lang].some(r => r.test(msg))) {
        const name = currentUser.firstName || currentUser.name || (lang === 'uz' ? 'do\'stim' : (lang === 'ru' ? 'друг' : 'friend'));
        if (lang === 'uz') return `Assalomu alaykum, ${name}! Men sizning AI yordamchingizman. Platforma, testlar yoki natijalar haqida so'rashingiz mumkin.`;
        if (lang === 'ru') return `Здравствуйте, ${name}! Я ваш AI-помощник. Вы можете спросить о платформе, тестах или результатах.`;
        return `Hello, ${name}! I am your AI assistant. You can ask about the platform, tests, or results.`;
    }

    // 2. WHO AM I (Current User Status)
    if (msg.match(/kimman|profilim|haqimda|who am i|kto ya/)) {
        if (!currentUser.username) return lang === 'uz' ? "Siz mehmon rejidasiz. Iltimos, tizimga kiring." : "You are a guest. Please log in.";
        let info = lang === 'uz' ? `Sizning ismingiz: ${currentUser.firstName} ${currentUser.lastName || ''}. ` :
            lang === 'ru' ? `Ваше имя: ${currentUser.firstName} ${currentUser.lastName || ''}. ` :
                `Your name is: ${currentUser.firstName} ${currentUser.lastName || ''}. `;
        const results = JSON.parse(localStorage.getItem('testResults') || '[]');
        info += (lang === 'uz' ? `Siz ${results.length} ta test topshirdingiz.` :
            lang === 'ru' ? `Вы прошли ${results.length} тестов.` :
                `You have completed ${results.length} tests.`);
        return info;
    }

    // 3. KNOWLEDGE BASE MATCHING
    // Platform info
    if (msg.match(/nima|haqida|maqsad|about|what is|purpose|что это|цель/)) {
        return kb.mission;
    }
    // Features
    if (msg.match(/imkoniyat|nima bor|xususiyat|features|capabilities|возможности/)) {
        return kb.features;
    }
    // How to use
    if (msg.match(/qanday|yordam|ishlatish|how to|help|step|как|помощь/)) {
        return kb.how_to;
    }
    // Results
    if (msg.match(/natija|grafik|baholash|result|score|chart|результат|оценка/)) {
        if (msg.match(/qayerda|ko'rish|where|view|где|посмотреть/)) {
            setTimeout(() => showView('results'), 1500);
        }
        return kb.results;
    }
    // About Team
    if (msg.match(/kim yaratgan|kimlar|jamoa|team|who created|кто создал|команда/)) {
        return kb.about_us;
    }
    // Contact
    if (msg.match(/aloqa|bog'lanish|email|contact|support|связь|поддержка/)) {
        return kb.contact;
    }

    // 4. DYNAMIC TEST INFO
    if (msg.match(/test|savol|imtihon|exam|quest|тест|вопрос/)) {
        let tests = [];
        if (window.db && window.db.getTests) tests = await window.db.getTests();
        else tests = JSON.parse(localStorage.getItem('tests') || '[]');

        if (tests.length > 0) {
            // Check if user is asking about a specific test
            for (const test of tests) {
                if (msg.includes(test.title.toLowerCase())) {
                    return `**${test.title}**: ${test.description}\n` +
                        (lang === 'uz' ? `${test.questionCount} ta savol, ${test.duration} daqiqa.` :
                            lang === 'ru' ? `${test.questionCount} вопросов, ${test.duration} минут.` :
                                `${test.questionCount} questions, ${test.duration} minutes.`);
                }
            }
            const testNames = tests.map(t => `"${t.title}"`).join(', ');
            if (lang === 'uz') return `Hozirda mavjud testlar: ${testNames}. Qaysi biri haqida bilmoqchisiz?`;
            if (lang === 'ru') return `Доступные тесты: ${testNames}. О каком вы хотите узнать?`;
            return `Available tests: ${testNames}. Which one do you want to know about?`;
        }
    }

    // 5. NAVIGATIONAL SHORTCUTS
    if (msg.includes('sozlama') || msg.includes('nastroyk') || msg.includes('setting')) {
        setTimeout(() => showView('settings'), 1000);
        return lang === 'uz' ? "Sozlamalarni ochyapman..." : "Opening settings...";
    }

    // 6. GENERAL FALLBACK (Tries to be helpful)
    if (lang === 'uz') return "Kechirasiz, savolingizni tushunmadim. Men platformaning maqsadi, testlar, natijalarni ko'rish va ro'yxatdan o'tish haqida gaplasha olaman.";
    if (lang === 'ru') return "Извините, я не понял ваш вопрос. Я могу рассказать о целях платформы, тестах, просмотре результатов и регистрации.";
    return "Sorry, I didn't understand. I can talk about the platform's purpose, tests, viewing results, and registration.";
}

function sendQuickQuestion(text) {
    document.getElementById('chatInput').value = text;
    sendMessage();
}

// UI Helpers
function addMessageToChat(sender, text) {
    const container = document.getElementById('chatMessages');
    const div = document.createElement('div');
    div.className = `message ${sender}-message`; // Removed reveal-item class

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    div.innerHTML = `
        <div class="message-avatar">
            ${sender === 'ai' ?
            '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"></path></svg>' :
            '<span style="font-size:12px;font-weight:bold;">Siz</span>'}
        </div>
        <div class="message-content">
            <div class="message-text"></div>
            <div class="message-time">${time}</div>
        </div>
    `;

    div.querySelector('.message-text').textContent = text;


    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

function showTypingIndicator() {
    const lang = localStorage.getItem('language') || 'uz';
    const typingLabel = lang === 'uz' ? 'Yozmoqda...' : (lang === 'ru' ? 'Пишет...' : 'Typing...');

    const id = 'typing-' + Date.now();
    const container = document.getElementById('chatMessages');
    const div = document.createElement('div');
    div.id = id;
    div.className = 'message ai-message typing';
    div.innerHTML = `
        <div class="message-avatar">...</div>
        <div class="message-content">
            <div class="message-text" style="font-size: 11px; color: var(--text-muted); margin-bottom: 4px;">${typingLabel}</div>
            <div class="typing-dots">
                <span></span><span></span><span></span>
            </div>
        </div>
    `;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return id;
}

function removeMessage(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

function toggleAIChat() {
    const modal = document.getElementById('aiChatModal');
    const lang = localStorage.getItem('language') || 'uz';

    modal.classList.toggle('hidden');

    if (!modal.classList.contains('hidden')) {
        // Refresh quick questions on open based on language
        refreshQuickQuestions(lang);
        document.getElementById('chatInput').focus();
    }
}

function refreshQuickQuestions(lang) {
    const container = document.querySelector('.quick-questions');
    if (!container) return;

    const questions = {
        uz: ['Test qanday topshiriladi?', 'Natijalarni qachon ko\'raman?', 'Platforma maqsadi nima?'],
        ru: ['Как пройти тест?', 'Когда я увижу результаты?', 'Какая цель платформы?'],
        en: ['How to take a test?', 'When will I see results?', 'What is the platform goal?']
    };

    const qList = questions[lang] || questions['uz'];
    container.innerHTML = qList.map(q => `
        <button class="quick-q-btn" onclick="sendQuickQuestion('${q}')">${q}</button>
    `).join('');
}

// Handle quick question buttons
function sendQuickQuestion(question) {
    const input = document.getElementById('chatInput');
    input.value = question;
    sendMessage();
}
