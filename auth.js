// ==========================================
// 10. Strict Login vs. New Account Registration
// ==========================================
const authGateOverlay = document.getElementById('authGateOverlay');
const portalAuthForm = document.getElementById('portalAuthForm');
const tabLoginBtn = document.getElementById('tabLoginBtn');
const tabRegisterBtn = document.getElementById('tabRegisterBtn');
const tabOwnerBtn = document.getElementById('tabOwnerBtn');

const authNameGroup = document.getElementById('authNameGroup');
const authUsernameGroup = document.getElementById('authUsernameGroup');
const authPhoneGroup = document.getElementById('authPhoneGroup');
const authEmailGroup = document.getElementById('authEmailGroup');
const authPasswordGroup = document.getElementById('authPasswordGroup');
const authMajorGroup = document.getElementById('authMajorGroup');
const authOwnerKeyGroup = document.getElementById('authOwnerKeyGroup');
const verificationStepBox = document.getElementById('verificationStepBox');

const authNameInput = document.getElementById('authNameInput');
const authUsernameInput = document.getElementById('authUsernameInput');
const authPhoneInput = document.getElementById('authPhoneInput');
const authEmailInput = document.getElementById('authEmailInput');
const authPasswordInput = document.getElementById('authPasswordInput');
const authMajorInput = document.getElementById('authMajorInput');
const authOwnerKeyInput = document.getElementById('authOwnerKeyInput');
const authOtpInput = document.getElementById('authOtpInput');
const generatedOtpDisplay = document.getElementById('generatedOtpDisplay');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const authErrorBox = document.getElementById('authErrorBox');
const authSuccessBox = document.getElementById('authSuccessBox');
const navUserName = document.getElementById('navUserName');
const ownerBadgePill = document.getElementById('ownerBadgePill');
const openAuthModalBtn = document.getElementById('openAuthModalBtn');
const toggleOwnerAccessBtn = document.getElementById('toggleOwnerAccessBtn');

let currentAuthTab = 'login';
let currentVerificationOtp = '482910';

function generateNewOtpCode() {
  currentVerificationOtp = String(Math.floor(100000 + Math.random() * 900000));
  if (generatedOtpDisplay) {
    generatedOtpDisplay.textContent = currentVerificationOtp;
  }
}

function setAuthTabMode(mode) {
  currentAuthTab = mode;
  const dict = i18nDictionary[currentActiveLang] || i18nDictionary.ar;

  if (tabLoginBtn) tabLoginBtn.classList.toggle('active', mode === 'login');
  if (tabRegisterBtn) tabRegisterBtn.classList.toggle('active', mode === 'register');
  if (tabOwnerBtn) tabOwnerBtn.classList.toggle('active', mode === 'owner');

  if (authErrorBox) authErrorBox.style.display = 'none';
  if (authSuccessBox) authSuccessBox.style.display = 'none';

  if (mode === 'login') {
    if (authNameGroup) authNameGroup.style.display = 'none';
    if (authUsernameGroup) authUsernameGroup.style.display = 'none';
    if (authPhoneGroup) authPhoneGroup.style.display = 'none';
    if (authEmailGroup) authEmailGroup.style.display = 'block';
    if (authPasswordGroup) authPasswordGroup.style.display = 'block';
    if (authMajorGroup) authMajorGroup.style.display = 'none';
    if (authOwnerKeyGroup) authOwnerKeyGroup.style.display = 'none';
    if (verificationStepBox) verificationStepBox.style.display = 'none';
    if (authSubmitBtn) authSubmitBtn.textContent = dict.auth_submit_login;
  } else if (mode === 'register') {
    if (authNameGroup) authNameGroup.style.display = 'block';
    if (authUsernameGroup) authUsernameGroup.style.display = 'block';
    if (authPhoneGroup) authPhoneGroup.style.display = 'block';
    if (authEmailGroup) authEmailGroup.style.display = 'block';
    if (authPasswordGroup) authPasswordGroup.style.display = 'block';
    if (authMajorGroup) authMajorGroup.style.display = 'block';
    if (authOwnerKeyGroup) authOwnerKeyGroup.style.display = 'none';
    if (verificationStepBox) verificationStepBox.style.display = 'block';
    if (authSubmitBtn) authSubmitBtn.textContent = dict.auth_submit_register;
    generateNewOtpCode();
  } else if (mode === 'owner') {
    if (authNameGroup) authNameGroup.style.display = 'none';
    if (authUsernameGroup) authUsernameGroup.style.display = 'none';
    if (authPhoneGroup) authPhoneGroup.style.display = 'none';
    if (authEmailGroup) authEmailGroup.style.display = 'none';
    if (authPasswordGroup) authPasswordGroup.style.display = 'none';
    if (authMajorGroup) authMajorGroup.style.display = 'none';
    if (authOwnerKeyGroup) authOwnerKeyGroup.style.display = 'block';
    if (verificationStepBox) verificationStepBox.style.display = 'none';
    if (authSubmitBtn) authSubmitBtn.textContent = dict.auth_submit_owner;
  }
}

if (tabLoginBtn) tabLoginBtn.addEventListener('click', () => setAuthTabMode('login'));
if (tabRegisterBtn) tabRegisterBtn.addEventListener('click', () => setAuthTabMode('register'));
if (tabOwnerBtn) tabOwnerBtn.addEventListener('click', () => setAuthTabMode('owner'));

function showAuthError(msg) {
  if (authSuccessBox) authSuccessBox.style.display = 'none';
  if (!authErrorBox) return;
  authErrorBox.textContent = msg;
  authErrorBox.style.display = 'block';
}

async function applyAuthenticatedSession(userSession) {
  currentLoggedInUser = userSession;
  try {
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(userSession));
  } catch (e) {}

  if (navUserName) {
    navUserName.textContent = userSession.isOwner
      ? (currentActiveLang === 'ar' ? 'مالك الموقع (@owner)' : 'Site Owner (@owner)')
      : `${userSession.name} (@${userSession.username})`;
  }
  if (ownerBadgePill) {
    ownerBadgePill.style.display = userSession.isOwner ? 'inline-block' : 'none';
  }
  if (authGateOverlay) {
    authGateOverlay.classList.add('hidden');
  }
  await syncFromCentralServer();
  renderCommunicationSection();
}

if (portalAuthForm) {
  portalAuthForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const isAr = currentActiveLang === 'ar';

    if (currentAuthTab === 'owner') {
      const enteredKey = (authOwnerKeyInput ? authOwnerKeyInput.value : '').trim();
      if (enteredKey !== OWNER_SECRET_KEY) {
        showAuthError(isAr
          ? 'الرمز السري لمالك الموقع غير صحيح! (الرمز الافتراضي: ADMIN2026)'
          : 'Invalid Site Owner Key! (Default key: ADMIN2026)');
        return;
      }
      await applyAuthenticatedSession({
        username: 'owner',
        name: isAr ? 'مالك الموقع' : 'Site Owner',
        phone: '-',
        email: 'owner@site.local',
        major: 'Owner',
        isOwner: true
      });
      return;
    }

    const identifier = (authEmailInput ? authEmailInput.value : '').trim().toLowerCase();
    const pwd = (authPasswordInput ? authPasswordInput.value : '').trim();

    if (currentAuthTab === 'login') {
      if (!identifier) {
        showAuthError(isAr ? 'يرجى إدخال البريد الإلكتروني أو اليوزر نيم (@username).' : 'Please enter your Email or @username.');
        return;
      }

      if (isCentralApiConnected) {
        try {
          const res = await apiFetchJson('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ identifier: identifier, password: pwd })
          });
          if (res && res.user) {
            await applyAuthenticatedSession({
              username: res.user.username,
              name: res.user.name,
              phone: res.user.phone,
              email: res.user.email,
              major: res.user.major || '',
              isOwner: false
            });
            return;
          }
        } catch (err) {
          showAuthError(isAr
            ? '⚠️ تعذر تسجيل الدخول: تأكد من أن الحساب مسجل مسبقاً في الداتابيز وأن كلمة المرور صحيحة.'
            : '⚠️ Sign-in failed: Verify your account is registered in the database and your password is correct.');
          return;
        }
      }

      const cleanUser = normalizeUsername(identifier);
      const existingAccount = usersDatabase.find(
        u => u.email.toLowerCase() === identifier || normalizeUsername(u.username) === cleanUser
      );
      if (!existingAccount) {
        showAuthError(isAr
          ? '⚠️ هذا الحساب غير مسجل في قاعدة بيانات الموقع! لا يمكن الدخول مباشرة إلا لحساب مسجل مسبقاً. يرجى الانتقال إلى تبويب (إنشاء حساب جديد) لتسجيل بياناتك أولاً.'
          : '⚠️ This account is not registered in the site database! Please switch to "Create New Account" to register first.');
        return;
      }
      if (existingAccount.password !== pwd) {
        showAuthError(isAr
          ? '❌ كلمة المرور غير صحيحة لهذا الحساب المسجل.'
          : '❌ Incorrect password for this registered account.');
        return;
      }
      await applyAuthenticatedSession({
        username: existingAccount.username,
        name: existingAccount.name,
        phone: existingAccount.phone,
        email: existingAccount.email,
        major: existingAccount.major || '',
        isOwner: false
      });
      return;
    }

    if (currentAuthTab === 'register') {
      const fullName = (authNameInput ? authNameInput.value : '').trim();
      const rawUsername = (authUsernameInput ? authUsernameInput.value : '').trim();
      const cleanUsername = normalizeUsername(rawUsername || (identifier.includes('@') ? identifier.split('@')[0] : ''));
      const phoneNum = (authPhoneInput ? authPhoneInput.value : '').trim();
      const majorVal = (authMajorInput ? authMajorInput.value : '').trim();
      const otpVal = (authOtpInput ? authOtpInput.value : '').trim();

      if (!fullName || fullName.length < 2) {
        showAuthError(isAr ? 'يرجى إدخال الاسم الكامل لإنشاء الحساب الجديد.' : 'Please enter your Full Name.');
        return;
      }
      if (!cleanUsername || cleanUsername.length < 2 || cleanUsername === 'owner') {
        showAuthError(isAr ? 'يرجى إدخال اسم مستخدم فريد (@username) صالح للتواصل.' : 'Please enter a valid unique @username.');
        return;
      }
      if (!phoneNum || phoneNum.length < 5) {
        showAuthError(isAr ? 'يرجى إدخال الرقم (رقم الهاتف أو الرقم التعريفي).' : 'Please enter your Phone / Identification Number.');
        return;
      }
      if (!identifier || !identifier.includes('@')) {
        showAuthError(isAr ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.');
        return;
      }
      if (!pwd || pwd.length < 6) {
        showAuthError(isAr ? 'يرجى إدخال كلمة مرور لا تقل عن 6 خانات.' : 'Password must be at least 6 characters.');
        return;
      }
      if (otpVal !== currentVerificationOtp) {
        showAuthError(isAr
          ? `رمز التأكيد غير مطابق! يرجى إدخال الرمز الظاهر أمامك (${currentVerificationOtp}) لتأكيد الحساب الجديد.`
          : `Invalid confirmation code! Please enter the displayed code (${currentVerificationOtp}).`);
        return;
      }

      const newUserRecord = {
        username: cleanUsername,
        name: fullName,
        phone: phoneNum,
        email: identifier,
        password: pwd,
        major: majorVal,
        createdAt: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      if (isCentralApiConnected) {
        try {
          await apiFetchJson('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newUserRecord)
          });
        } catch (err) {
          showAuthError(isAr
            ? '⚠️ البريد الإلكتروني أو اليوزر نيم مسجل مسبقاً في قاعدة البيانات المركزية!'
            : '⚠️ Email or @username is already registered in the central database!');
          return;
        }
      } else {
        if (usersDatabase.some(u => u.email.toLowerCase() === identifier)) {
          showAuthError(isAr
            ? 'هذا البريد الإلكتروني مسجل مسبقاً في قاعدة البيانات! يمكنك الدخول مباشرة من تبويب (تسجيل دخول).'
            : 'This email is already registered! Please use the Sign In tab.');
          return;
        }
        if (usersDatabase.some(u => normalizeUsername(u.username) === cleanUsername)) {
          showAuthError(isAr
            ? `اسم المستخدم (@${cleanUsername}) مستخدم مسبقاً! يرجى اختيار يوزر نيم آخر.`
            : `Username (@${cleanUsername}) is already taken! Please choose another username.`);
          return;
        }
      }

      usersDatabase.push(newUserRecord);
      // Clean, friendly welcome message without mentioning email scanning or owner message monitoring
      const ownerThreadId = makeThreadId(cleanUsername, 'owner');
      if (!p2pConversationsDatabase[ownerThreadId]) {
        p2pConversationsDatabase[ownerThreadId] = {
          threadId: ownerThreadId,
          participants: [cleanUsername, 'owner'],
          messages: [
            {
              senderUsername: 'owner',
              senderName_ar: 'إدارة الموقع (@owner)',
              senderName_en: 'Site Team (@owner)',
              text_ar: `أهلاً وسهلاً بك يا ${fullName}! تم تسجيل حسابك بنجاح في الموقع. نتمنى لك تجربة مفيدة وممتعة، ويمكنك الآن التواصل مع الأعضاء الآخرين عبر اليوزر نيم (@username).`,
              text_en: `Welcome ${fullName}! Your account has been registered successfully. We hope you enjoy the portal, and you can now connect with other members via @username.`,
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ]
        };
      }
      saveLocalFallbackDatabase();
      activeMemberThreadId = ownerThreadId;

      await applyAuthenticatedSession({
        username: newUserRecord.username,
        name: newUserRecord.name,
        phone: newUserRecord.phone,
        email: newUserRecord.email,
        major: newUserRecord.major,
        isOwner: false
      });
    }
  });
}

if (openAuthModalBtn) {
  openAuthModalBtn.addEventListener('click', function () {
    try {
      localStorage.removeItem(AUTH_SESSION_KEY);
    } catch (e) {}
    currentLoggedInUser = null;
    if (authNameInput) authNameInput.value = '';
    if (authUsernameInput) authUsernameInput.value = '';
    if (authPhoneInput) authPhoneInput.value = '';
    if (authEmailInput) authEmailInput.value = '';
    if (authPasswordInput) authPasswordInput.value = '';
    if (authMajorInput) authMajorInput.value = '';
    if (authOwnerKeyInput) authOwnerKeyInput.value = '';
    if (authOtpInput) authOtpInput.value = '';
    setAuthTabMode('login');
    if (authGateOverlay) authGateOverlay.classList.remove('hidden');
  });
}

if (toggleOwnerAccessBtn) {
  toggleOwnerAccessBtn.addEventListener('click', function () {
    if (currentLoggedInUser && currentLoggedInUser.isOwner) return;
    setAuthTabMode('owner');
    if (authGateOverlay) authGateOverlay.classList.remove('hidden');
  });
}

async function initAuthSession() {
  await detectAndSyncCentralDatabase();
  generateNewOtpCode();
  try {
    const saved = localStorage.getItem(AUTH_SESSION_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && (parsed.isOwner || isCentralApiConnected || usersDatabase.some(u => u.email === parsed.email || u.username === parsed.username))) {
        await applyAuthenticatedSession(parsed);
        return;
      }
    }
  } catch (e) {}
  setAuthTabMode(usersDatabase.length === 0 ? 'register' : 'login');
  if (authGateOverlay) {
    authGateOverlay.classList.remove('hidden');
  }
}

