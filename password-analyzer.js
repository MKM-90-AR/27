// ==========================================
// 3. Password Strength & Entropy Analyzer
// ==========================================
const passwordInput = document.getElementById('passwordInput');
const meterFill = document.getElementById('meterFill');
const strengthLabel = document.getElementById('strengthLabel');
const entropyValue = document.getElementById('entropyValue');
const passwordTips = document.getElementById('passwordTips');
const togglePasswordBtn = document.getElementById('togglePasswordBtn');

if (togglePasswordBtn && passwordInput) {
  togglePasswordBtn.addEventListener('click', function () {
    const dict = i18nDictionary[currentActiveLang];
    const isPassword = passwordInput.getAttribute('type') === 'password';
    passwordInput.setAttribute('type', isPassword ? 'text' : 'password');
    togglePasswordBtn.textContent = isPassword ? dict.pwd_hide : dict.pwd_show;
  });
}

if (passwordInput) {
  passwordInput.addEventListener('input', function () {
    evaluatePassword(passwordInput.value);
  });
}

function evaluatePassword(pwd) {
  const dict = i18nDictionary[currentActiveLang];

  if (!pwd || pwd.length === 0) {
    meterFill.style.width = '0%';
    strengthLabel.textContent = dict.pwd_start_label;
    strengthLabel.style.color = 'var(--text-muted)';
    entropyValue.textContent = `0 ${dict.pwd_unit_bit}`;
    passwordTips.innerHTML = `<li>${dict.pwd_default_tip}</li>`;
    return;
  }

  const hasLower = /[a-z]/.test(pwd);
  const hasUpper = /[A-Z]/.test(pwd);
  const hasNumber = /[0-9]/.test(pwd);
  const hasSpecial = /[^A-Za-z0-9]/.test(pwd);

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasNumber) poolSize += 10;
  if (hasSpecial) poolSize += 33;

  if (/[\u0600-\u06FF]/.test(pwd)) {
    poolSize += 36;
  }

  const length = pwd.length;
  let entropy = 0;
  if (poolSize > 0) {
    entropy = Math.round(length * (Math.log(poolSize) / Math.log(2)));
  }

  entropyValue.textContent = `${entropy} ${dict.pwd_unit_bit}`;

  const tips = [];
  if (length < 8) {
    tips.push(dict.pwd_tip_short8);
  } else if (length < 12) {
    tips.push(dict.pwd_tip_short12);
  }

  if (!hasUpper) tips.push(dict.pwd_tip_upper);
  if (!hasLower) tips.push(dict.pwd_tip_lower);
  if (!hasNumber) tips.push(dict.pwd_tip_num);
  if (!hasSpecial) tips.push(dict.pwd_tip_spec);

  let width = 0;
  let label = '';
  let color = '#ef4444';

  if (entropy < 30 || length < 6) {
    width = 20;
    label = dict.pwd_str_vweak;
    color = '#ef4444';
  } else if (entropy < 50 || length < 8) {
    width = 45;
    label = dict.pwd_str_weak;
    color = '#f59e0b';
  } else if (entropy < 70) {
    width = 75;
    label = dict.pwd_str_good;
    color = '#3b82f6';
  } else {
    width = 100;
    label = dict.pwd_str_strong;
    color = '#10b981';
  }

  meterFill.style.width = `${width}%`;
  meterFill.style.backgroundColor = color;
  strengthLabel.textContent = label;
  strengthLabel.style.color = color;

  if (tips.length > 0) {
    passwordTips.innerHTML = tips.map(t => `<li>${t}</li>`).join('');
  } else {
    passwordTips.innerHTML = `<li style="color: #10b981; font-weight: bold;">${dict.pwd_all_good}</li>`;
  }
}

