// ==========================================
// 12. Open Conversational Cybersecurity & Website AI Engine
// ==========================================
const portalAiChatLog = document.getElementById('portalAiChatLog');
const portalAiForm = document.getElementById('portalAiForm');
const portalAiInput = document.getElementById('portalAiInput');
const clearAiChatBtn = document.getElementById('clearAiChatBtn');
const floatingAiBtn = document.getElementById('floatingAiBtn');
const floatingAiPopup = document.getElementById('floatingAiPopup');
const closeFloatingAiBtn = document.getElementById('closeFloatingAiBtn');
const floatingAiBody = document.getElementById('floatingAiBody');
const floatingAiForm = document.getElementById('floatingAiForm');
const floatingAiInput = document.getElementById('floatingAiInput');

let portalAiHistory = [];

function getInitialAiGreeting() {
  return currentActiveLang === 'ar'
    ? 'مرحباً بك! 🤖 أنا المساعد الذكي للأمن السيبراني والموقع. اسألني بحرية تامة وبأسلوبك عن أي شيء: كيف أساعدك في الأمن السيبراني، كيف تنشئ كلمات مرور قوية، كيف تحمي حساباتك من التصيد، أو كيف تتواصل مع شخص آخر عن طريق اليوزر نيم (@username)!'
    : 'Hello! 🤖 I am the Smart Cybersecurity & Site AI Assistant. Ask me freely in your own words about anything: how I can help you with cybersecurity, how to build strong passwords, how to protect accounts from phishing, or how to chat with another user via @username!';
}

function computeInlinePasswordAnalysis(candidatePwd, isAr) {
  let pool = 0;
  if (/[a-z]/.test(candidatePwd)) pool += 26;
  if (/[A-Z]/.test(candidatePwd)) pool += 26;
  if (/[0-9]/.test(candidatePwd)) pool += 10;
  if (/[^A-Za-z0-9]/.test(candidatePwd)) pool += 33;
  const entropy = pool > 0 ? Math.round(candidatePwd.length * (Math.log(pool) / Math.log(2))) : 0;
  const ratingAr = entropy >= 70 ? 'قوية جداً وممتازة' : (entropy >= 50 ? 'جيدة ولكن يمكن تقويتها' : 'ضعيفة ويسهل تخمينها');
  const ratingEn = entropy >= 70 ? 'Very Strong & Excellent' : (entropy >= 50 ? 'Good, but can be stronger' : 'Weak and easy to guess');
  return isAr
    ? `<br>• **تحليل مباشر للكلمة (${candidatePwd}):** الطول = ${candidatePwd.length} خانات، الإنتروبيا = **${entropy} Bit**، التقييم = **${ratingAr}**.`
    : `<br>• **Live Analysis for (${candidatePwd}):** Length = ${candidatePwd.length} chars, Entropy = **${entropy} Bits**, Rating = **${ratingEn}**.`;
}

function generateOpenAiResponse(userText) {
  const raw = (userText || '').trim();
  const q = raw.toLowerCase();
  const isAr = currentActiveLang === 'ar';

  const matchedBlocks = [];

  if (/مرحبا|اهلا|أهلا|السلام عليكم|هلا|كيف حالك|كيف تساعد|شو بتساعد|بشو بتساعد|ساعدني|مساعدة|أمن سيبراني|امن سيبراني|الامن السيبراني|الأمن السيبراني|cybersecurity|help|hello|hi|what can you do|how do you work/.test(q)) {
    matchedBlocks.push(isAr
      ? '🛡️ **كيف أساعدك في الأمن السيبراني وداخل الموقع:**<br>1. **حماية وتقوية كلمات المرور:** شرح طريقة بناء كلمات سر لا يمكن كسرها، أو حساب الإنتروبيا لأي كلمة سر تكتبها لي.<br>2. **التواصل بين الحسابات (@username):** إرشادك لكيفية التواصل من شخص لشخص عن طريق اليوزر نيم المحفوظ في الداتابيز.<br>3. **كشف التصيد وتأمين الحسابات:** خطوات تفعيل التحقق بخطوتين (2FA) وكشف الروابط المزيفة.<br>4. **استخدام صفحات الموقع:** شرح صفحات القوائم الثلاث، الشروحات، والاختبار.'
      : '🛡️ **How I Can Help You with Cybersecurity & This Site:**<br>1. **Password Security & Entropy:** Explaining how to build strong passphrases or analyzing any sample password.<br>2. **Account-to-Account Chat (@username):** Guiding you on how to message another person by @username via the database.<br>3. **Phishing & 2FA Protection:** Identifying fake links and securing your accounts.<br>4. **Using Portal Pages:** Navigating the paginated checklists, tutorials, and quiz.');
  }

  if (/كلمة سر|كلمه سر|كلمات المرور|كلمة المرور|باسورد|باصورد|إنتروبيا|انتروبيا|تخمين|قوية|ضعيفة|password|passphrase|entropy|brute|strong/.test(q)) {
    let pwdBlock = isAr
      ? '🔑 **دليل كلمات المرور القوية وحساب الإنتروبيا:**<br>• **كيف تنشئ كلمة مرور قوية؟** استخدم عبارة مرور (Passphrase) من 12 إلى 16 خانة تجمع بين حروف كبيرة (`A-Z`)، وصغيرة (`a-z`)، وأرقام (`0-9`)، ورموز خاصة (`!@#$%^&*`).<br>• **كيف يحسب الموقع قوتها؟** يعتمد الموقع على معادلة الإنتروبيا الرياضية `E = L × log2(R)` حيث `L` عدد الخانات و`R` حجم حوض الأحرف المستخدمة. كلما زادت قيمة الـ Bits عن 70 بت، أصبحت الكلمة مقاومة تماماً لهجمات التخمين.'
      : '🔑 **Strong Passwords & Entropy Guide:**<br>• **How to build a strong password:** Use a passphrase of 12–16+ characters combining uppercase (`A-Z`), lowercase (`a-z`), numbers (`0-9`), and symbols (`!@#$%^&*`).<br>• **How the site calculates strength:** Our Password Page uses the mathematical entropy formula `E = L × log2(R)`.';

    const tokens = raw.split(/\s+/);
    const sampleToken = tokens.find(t => /^[A-Za-z0-9!@#$%^&*()_+\-=\[\]{};':"\|,.<>\/?]{6,}$/.test(t) && !/^(password|entropy|strong|cybersecurity|website)$/i.test(t));
    if (sampleToken) {
      pwdBlock += computeInlinePasswordAnalysis(sampleToken, isAr);
    }
    matchedBlocks.push(pwdBlock);
  }

  if (/يوزر|تواصل|دردشة|اشخاص|أشخاص|شخص|حساب|تسجيل|قاعدة بيانات|داتابيز|رسائل|username|chat|message|person|database|login|register/.test(q)) {
    matchedBlocks.push(isAr
      ? '💬 **التواصل عبر الداتابيز باليوزر نيم (@username):**<br>• **حفظ الحسابات في الداتابيز:** عند التسجيل، يُحفظ اسمك ورقمك وإيميلك والـ (@username) الخاص بك في قاعدة البيانات بحيث يعمل من أي جهاز.<br>• **التواصل من شخص إلى شخص:** في صفحة التواصل، اكتب الـ (@username) الخاص بالشخص الآخر لتفتح بينكما محادثة مباشرة محفوظة في الداتابيز.'
      : '💬 **Database-Backed @username Communication:**<br>• **Central Database:** Accounts and @usernames are stored in the SQLite/IndexedDB database so users can communicate across devices.<br>• **Direct P2P Chat:** Enter any registered user (@username) to open a direct conversation.');
  }

  if (/تهكر|مهكر|اختراق|اخترق|رمز تحقق|تحقق بخطوتين|تصيد|احتيال|رابط|واي فاي|شبكة|hack|2fa|otp|phishing|scam|wifi|network/.test(q)) {
    matchedBlocks.push(isAr
      ? '🚨 **الحماية من الاختراق والتصيد وشبكات الواي فاي:**<br>1. **تفعيل التحقق بخطوتين (2FA):** يضمن عدم دخول أي مخترق لحسابك حتى لو تسربت كلمة المرور.<br>2. **عدم مشاركة كود التحقق (OTP):** أي رسالة تطلب منك كود SMS بحجة مسابقة أو تحديث بيانات هي محاولة اختراق.<br>3. **فحص الروابط والشبكات:** تحقق دائماً من النطاق الرسمي للموقع قبل إدخال بياناتك، وتجنب فتح الحسابات الحساسة عبر شبكات الواي فاي العامة المفتوحة.'
      : '🚨 **Protection Against Hacking, Phishing & Unsafe Wi-Fi:**<br>1. **Enable 2FA:** Prevents unauthorized access even if a password is leaked.<br>2. **Never Share OTP Codes:** Any request for an SMS verification code is a social engineering attack.<br>3. **Verify Domains & Networks:** Always inspect URLs before signing in and avoid sensitive logins on open public Wi-Fi.');
  }

  if (matchedBlocks.length === 0) {
    matchedBlocks.push(isAr
      ? `💡 **إجابة المساعد الذكي حول ("${raw}"):**<br>في الأمن السيبراني وداخل هذه البوابة، ننصح دائماً باتباع الخطوات العملية التالية:<br>1. **بناء كلمة مرور عالية الإنتروبيا:** استخدم كلمة مرور تتجاوز 70 بت في فاحص كلمات المرور بالموقع مع تفعيل التحقق بخطوتين (2FA).<br>2. **مراجعة القوائم الأمنية:** أكمل صفحات قوائم التحقق الثلاث في الموقع لتأمين حساباتك وهاتفك.<br>3. **التواصل عبر @username:** يمكنك التواصل مع أي شخص مسجل في الموقع عن طريق كتابة الـ (@username) الخاص به في صفحة التواصل.<br><br>اسألني بأي صيغة تريدها عن أي تفصيل إضافي وسأجيبك فوراً!`
      : `💡 **Smart AI Response regarding ("${raw}"):**<br>For strong cybersecurity and using this portal effectively:<br>1. **High-Entropy Passwords:** Create a passphrase scoring 70+ bits on our Password Page and enable 2FA.<br>2. **Security Checklists:** Complete all 3 paginated checklists to protect your accounts and devices.<br>3. **Direct @username Chat:** Connect with any registered user by their (@username) on the Direct Chat page.<br><br>Feel free to ask any follow-up question in your own words!`);
  }

  return matchedBlocks.join('<br><br>');
}

function renderPortalAiChat() {
  if (portalAiHistory.length === 0) {
    portalAiHistory.push({ role: 'bot', text: getInitialAiGreeting() });
  }
  const htmlContent = portalAiHistory.map(item => `
    <div class="ai-bubble ${item.role}">
      ${item.text}
    </div>
  `).join('');

  if (portalAiChatLog) {
    portalAiChatLog.innerHTML = htmlContent;
    portalAiChatLog.scrollTop = portalAiChatLog.scrollHeight;
  }
  if (floatingAiBody) {
    floatingAiBody.innerHTML = htmlContent;
    floatingAiBody.scrollTop = floatingAiBody.scrollHeight;
  }
}

function handleAiQuerySubmission(userQ) {
  if (!userQ) return;
  portalAiHistory.push({ role: 'user', text: userQ });
  const botReply = generateOpenAiResponse(userQ);
  portalAiHistory.push({ role: 'bot', text: botReply });
  renderPortalAiChat();
}

if (portalAiForm) {
  portalAiForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const userQ = (portalAiInput ? portalAiInput.value : '').trim();
    if (!userQ) return;
    if (portalAiInput) portalAiInput.value = '';
    handleAiQuerySubmission(userQ);
  });
}

if (floatingAiForm) {
  floatingAiForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const userQ = (floatingAiInput ? floatingAiInput.value : '').trim();
    if (!userQ) return;
    if (floatingAiInput) floatingAiInput.value = '';
    handleAiQuerySubmission(userQ);
  });
}

if (clearAiChatBtn) {
  clearAiChatBtn.addEventListener('click', function () {
    portalAiHistory = [];
    renderPortalAiChat();
  });
}

if (floatingAiBtn) {
  floatingAiBtn.addEventListener('click', function () {
    if (floatingAiPopup) {
      floatingAiPopup.classList.toggle('hidden');
      renderPortalAiChat();
      if (!floatingAiPopup.classList.contains('hidden') && floatingAiInput) {
        floatingAiInput.focus();
      }
    }
  });
}

if (closeFloatingAiBtn) {
  closeFloatingAiBtn.addEventListener('click', function () {
    if (floatingAiPopup) {
      floatingAiPopup.classList.add('hidden');
    }
  });
}
